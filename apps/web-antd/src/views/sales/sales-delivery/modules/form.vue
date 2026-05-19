<script lang="ts" setup>
import type { SalesSalesDeliveryApi } from '#/api/sales/sales-delivery';

import { computed, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { Button, message, Tag } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createSalesDelivery,
  getSalesDelivery,
  getSalesDeliveryAdjacent,
  getSourceSalesOrder,
  updateSalesDelivery,
  updateSalesDeliveryPaymentStatus,
} from '#/api/sales/sales-delivery';
import { $t } from '#/locales';

import {
  getCurrentOrderDate,
  initOrderNumber,
  SALES_ORDER_TYPE,
} from '../../composables/useOrderNumber';
import { useFormSchema } from '../data';
import AttachmentFileModal from './attachment-file-modal.vue';
import DeliveryNotePreviewModal from './delivery-note-preview-modal.vue';
import SalesDeliveryItemForm from './item-form.vue';
import SourceSalesOrderPicker from './source-sales-order-picker.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesSalesDeliveryApi.SalesDelivery>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof SalesDeliveryItemForm>>();
const sourcePickerOpen = ref(false);
const attachmentModalOpen = ref(false);
const deliveryNotePreviewOpen = ref(false);
const searchValues = ref<Record<string, any>>({});
const adjacent = ref<{ nextId?: number; previousId?: number }>({});
const sourceSalesOrderSummary = ref<SalesSalesDeliveryApi.SourceSalesOrder[]>(
  [],
);

const router = useRouter();
const canPreviewDeliveryNote = computed(
  () =>
    formData.value?.status === 1 ||
    (formData.value?.orderType === 2 && formData.value?.status === 2),
);

function toCurrentUnitFloor(baseQuantity: number, unitConversion: number) {
  if (unitConversion <= 0) {
    return Math.floor(baseQuantity);
  }
  return Math.floor(baseQuantity / unitConversion);
}

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['销货单'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['销货单'])
      : '销货单详情',
);

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: { class: 'w-full' },
    labelWidth: 100,
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-3',
  layout: 'vertical',
  schema: useFormSchema(),
  showDefaultActions: false,
  handleValuesChange: async (values, changedFields) => {
    if (
      changedFields.includes('orderDate') &&
      formType.value === 'create' &&
      values.orderDate
    ) {
      await regenerateOrderNo(values.orderDate);
    }
  },
});

async function handleMissingPrefix() {
  await modalApi.close();
  try {
    await router.push('/company/order-prefix');
  } catch {
    message.warning('未配置订单前缀，请先完成前缀配置');
  }
}
async function regenerateOrderNo(orderDate: string) {
  await initOrderNumber({
    orderType: SALES_ORDER_TYPE.SALE_DELIVERY_ORDER,
    orderDate,
    setOrderNo: (no) => formApi.setValues({ orderNo: no }),
    onMissingPrefix: handleMissingPrefix,
    missingPrefixMessage: '未配置销货单前缀',
    generationFailedMessage: '销货单编号生成失败，请稍后重试',
  });
}

const handleUpdateLines = (
  lines: SalesSalesDeliveryApi.SalesDeliveryLine[],
) => {
  if (formData.value) {
    formData.value.lines = lines;
  } else {
    formData.value = { lines } as SalesSalesDeliveryApi.SalesDelivery;
  }
  const totalAmount = lines.reduce(
    (s, l) => s + (l.outQty || 0) * (l.unitPrice || 0),
    0,
  );
  formApi.setValues({ lines, totalAmount });
};

function calculateTotalAmount(
  lines: SalesSalesDeliveryApi.SalesDeliveryLine[],
) {
  return lines.reduce(
    (sum, line) =>
      sum +
      Number(line.unitQuantity ?? line.outQty ?? 0) *
        Number(line.unitPrice ?? 0),
    0,
  );
}

function buildSourceLines(
  orders: SalesSalesDeliveryApi.SourceSalesOrder[],
): SalesSalesDeliveryApi.SalesDeliveryLine[] {
  const rows: SalesSalesDeliveryApi.SalesDeliveryLine[] = [];
  for (const order of orders) {
    for (const line of order.lines ?? []) {
      const unitConversion = Number(line.unitConversion ?? 1);
      const baseQuantity = Number(line.remainingQuantity ?? 0);
      const unitQuantity = toCurrentUnitFloor(baseQuantity, unitConversion);
      rows.push({
        seq: rows.length + 1,
        sourceSalesOrderId: order.id,
        sourceSalesOrderLineId: line.id,
        sourceLineId: line.id,
        sourceSalesOrderNumber: order.orderNumber ?? line.orderNumber,
        sourceRemainingQuantity: baseQuantity,
        availableQuantity: baseQuantity,
        productId: line.productId,
        productName: line.productName,
        modelId: line.modelId,
        modelName: line.modelName,
        modelCode: line.modelCode,
        batchNo: '',
        batchNumber: '',
        unitId: line.unitId,
        unitName: line.unitName,
        unit: line.unitName,
        unitConversion,
        unitQuantity,
        outQty: unitQuantity,
        baseQuantity,
        quantity: baseQuantity,
        unitPrice: Number(line.unitPrice ?? 0),
      } as SalesSalesDeliveryApi.SalesDeliveryLine);
    }
  }
  return rows;
}

async function handleSourceSalesOrderConfirm(
  orders: SalesSalesDeliveryApi.SourceSalesOrder[],
) {
  const firstOrder = orders[0];
  if (!firstOrder) {
    return;
  }
  const mixedCustomerOrder = orders.find(
    (order) => order.customerId !== firstOrder.customerId,
  );
  if (mixedCustomerOrder) {
    message.warning('销货单只能选择同一客户的销售订单');
    return;
  }
  const sourceSalesOrderIds = orders.map((order) => order.id);
  const sourceLines = buildSourceLines(orders);
  sourceSalesOrderSummary.value = orders;
  formData.value = {
    ...(formData.value ?? ({} as SalesSalesDeliveryApi.SalesDelivery)),
    customerId: firstOrder.customerId,
    customerName: firstOrder.customerName,
    salesOrderId: firstOrder.id,
    sourceSalesOrderIds,
    lines: sourceLines,
  };
  await formApi.setValues({
    customerId: firstOrder.customerId,
    salesOrderId: firstOrder.id,
    sourceSalesOrderIds,
    lines: sourceLines,
    totalAmount: calculateTotalAmount(sourceLines),
  });
  await nextTick();
  const itemFormInstance = Array.isArray(itemFormRef.value)
    ? itemFormRef.value[0]
    : itemFormRef.value;
  const importedLines = await itemFormInstance?.importSourceLines(orders);
  if (importedLines) {
    handleUpdateLines(importedLines);
  }
}

function openSourceSalesOrderPicker() {
  sourcePickerOpen.value = true;
}

async function clearSourceSalesOrder() {
  sourceSalesOrderSummary.value = [];
  formData.value = {
    ...(formData.value ?? ({} as SalesSalesDeliveryApi.SalesDelivery)),
    customerId: undefined as any,
    customerName: undefined,
    salesOrderId: undefined,
    sourceSalesOrderIds: [],
    lines: [],
  };
  await formApi.setValues({
    customerId: undefined,
    salesOrderId: undefined,
    sourceSalesOrderIds: [],
    lines: [],
    totalAmount: 0,
  });
}

async function loadDetail(id: number) {
  formData.value = await getSalesDelivery(id);
  const sourceIds =
    formData.value.sourceSalesOrderIds &&
    formData.value.sourceSalesOrderIds.length > 0
      ? formData.value.sourceSalesOrderIds
      : formData.value.salesOrderId
        ? [formData.value.salesOrderId]
        : [];
  if (sourceIds.length > 0) {
    try {
      sourceSalesOrderSummary.value = await Promise.all(
        sourceIds.map((sourceId) => getSourceSalesOrder(sourceId)),
      );
    } catch {
      sourceSalesOrderSummary.value = [
        {
          id: sourceIds[0]!,
          orderDate: '',
          orderNumber: String(sourceIds[0]),
          customerId: formData.value.customerId,
          customerName: formData.value.customerName,
          salesmanId: undefined,
          status: formData.value.status,
          totalAmount: formData.value.totalAmount,
          lines: [],
        },
      ];
    }
  } else {
    sourceSalesOrderSummary.value = [];
  }
  await formApi.setValues(formData.value);
  if (formType.value === 'detail') {
    adjacent.value = await getSalesDeliveryAdjacent(
      id,
      searchValues.value as any,
    );
  }
}

async function navigateDetail(id?: number) {
  if (!id) return;
  modalApi.lock();
  try {
    await loadDetail(id);
  } finally {
    modalApi.unlock();
  }
}

async function togglePaymentStatus() {
  if (!formData.value?.id) return;
  const nextStatus = formData.value.paymentStatus === 1 ? 0 : 1;
  await updateSalesDeliveryPaymentStatus(formData.value.id, nextStatus);
  message.success('付款状态已更新');
  await loadDetail(formData.value.id);
  emit('success');
}

function handlePreviewed() {
  if (formData.value) {
    formData.value.deliveryNotePreviewed = true;
  }
  emit('success');
}

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    if (
      !formData.value?.salesOrderId ||
      sourceSalesOrderSummary.value.length === 0
    ) {
      message.warning('请选择来源销售订单');
      return;
    }
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const itemFormInstance = Array.isArray(itemFormRef.value)
      ? itemFormRef.value[0]
      : itemFormRef.value;
    try {
      itemFormInstance?.validate();
    } catch (error: any) {
      message.error(error.message || '明细验证失败');
      return;
    }
    modalApi.lock();
    const data =
      (await formApi.getValues()) as SalesSalesDeliveryApi.SalesDelivery;
    data.lines = formData.value?.lines ?? [];
    data.sourceSalesOrderIds = formData.value?.sourceSalesOrderIds ?? [
      ...new Set(
        (data.lines ?? [])
          .map((line) => line.sourceSalesOrderId)
          .filter(Boolean),
      ),
    ];
    data.salesOrderId =
      data.salesOrderId ??
      data.sourceSalesOrderIds?.[0] ??
      data.lines?.[0]?.sourceSalesOrderId;
    try {
      await (formType.value === 'create'
        ? createSalesDelivery(data)
        : updateSalesDelivery(data));
      await modalApi.close();
      emit('success');
      message.success($t('ui.actionMessage.operationSuccess'));
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formData.value = undefined;
      sourcePickerOpen.value = false;
      attachmentModalOpen.value = false;
      deliveryNotePreviewOpen.value = false;
      sourceSalesOrderSummary.value = [];
      adjacent.value = {};
      searchValues.value = {};
      return;
    }
    const data = modalApi.getData<{
      id?: number;
      searchValues?: Record<string, any>;
      type: string;
    }>();
    formType.value = data.type;
    searchValues.value = data.searchValues ?? {};
    formApi.setDisabled(formType.value === 'detail');
    if (!data.id) {
      const today = getCurrentOrderDate();
      await formApi.setValues({
        orderDate: today,
        customerId: undefined,
        salesOrderId: undefined,
        sourceSalesOrderIds: [],
      });
      await regenerateOrderNo(today);
      return;
    }
    modalApi.lock();
    try {
      await loadDetail(data.id);
    } finally {
      modalApi.unlock();
    }
  },
});
</script>

<template>
  <Modal
    :title="getTitle"
    class="w-full"
    :show-confirm-button="formType !== 'detail'"
  >
    <div class="mx-3 mb-3 rounded border border-slate-200 bg-slate-50 p-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-sm font-medium text-slate-800">来源销售订单</div>
          <div
            v-if="sourceSalesOrderSummary.length > 0"
            class="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600"
          >
            <span>
              {{
                sourceSalesOrderSummary
                  .map((order) => order.orderNumber || order.id)
                  .join('、')
              }}
            </span>
            <span class="text-slate-300">|</span>
            <span>{{ sourceSalesOrderSummary[0]?.customerName || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>
              {{ sourceSalesOrderSummary[0]?.orderDate || '日期待加载' }}
            </span>
            <span class="text-slate-300">|</span>
            <span>已选 {{ formData?.lines?.length ?? 0 }} 行</span>
          </div>
          <div v-else class="mt-1 text-sm text-slate-400">
            未选择来源销售订单
          </div>
        </div>
        <div v-if="formType === 'create'" class="flex shrink-0 flex-wrap gap-2">
          <Button type="primary" @click="openSourceSalesOrderPicker">
            选择销售订单
          </Button>
          <Button
            v-if="sourceSalesOrderSummary.length > 0"
            danger
            @click="clearSourceSalesOrder"
          >
            清空销售订单
          </Button>
        </div>
      </div>
    </div>
    <Form class="mx-3">
      <template #lines>
        <SalesDeliveryItemForm
          ref="itemFormRef"
          :lines="formData?.lines ?? []"
          :disabled="formType === 'detail'"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
    <SourceSalesOrderPicker
      v-model:open="sourcePickerOpen"
      @confirm="handleSourceSalesOrderConfirm"
    />
    <AttachmentFileModal
      v-model:open="attachmentModalOpen"
      :delivery-id="formData?.id"
    />
    <DeliveryNotePreviewModal
      v-model:open="deliveryNotePreviewOpen"
      :delivery-id="formData?.id"
      @previewed="handlePreviewed"
    />
    <template v-if="formType === 'detail'" #footer>
      <div class="flex w-full flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <Button
            :disabled="!adjacent.previousId"
            @click="navigateDetail(adjacent.previousId)"
          >
            上一条
          </Button>
          <Button
            :disabled="!adjacent.nextId"
            @click="navigateDetail(adjacent.nextId)"
          >
            下一条
          </Button>
          <Tag :color="formData?.paymentStatus === 1 ? 'green' : 'orange'">
            {{ formData?.paymentStatus === 1 ? '已付款' : '未付款' }}
          </Tag>
          <Tag :color="formData?.invoiceStatus === 1 ? 'green' : 'default'">
            {{ formData?.invoiceStatus === 1 ? '已开票' : '未开票' }}
          </Tag>
          <Tag :color="formData?.deliveryNotePreviewed ? 'blue' : 'default'">
            {{
              formData?.deliveryNotePreviewed ? '随货单已预览' : '随货单未预览'
            }}
          </Tag>
        </div>
        <div v-if="canPreviewDeliveryNote" class="flex flex-wrap gap-2">
          <Button v-if="formData?.status === 1" @click="togglePaymentStatus">
            {{ formData?.paymentStatus === 1 ? '标记未付款' : '标记已付款' }}
          </Button>
          <Button
            v-if="formData?.status === 1"
            @click="attachmentModalOpen = true"
          >
            打印随货文件
          </Button>
          <Button type="primary" @click="deliveryNotePreviewOpen = true">
            随货单预览
          </Button>
        </div>
      </div>
    </template>
  </Modal>
</template>

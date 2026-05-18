<script lang="ts" setup>
import type { SalesSalesInvoiceApi } from '#/api/sales/sales-invoice';

import { computed, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createSalesInvoice,
  getSalesInvoice,
  getSalesInvoiceAdjacent,
  getSalesInvoicePrintPreview,
  updateSalesInvoice,
} from '#/api/sales/sales-invoice';
import { $t } from '#/locales';

import {
  getCurrentOrderDate,
  initOrderNumber,
  SALES_ORDER_TYPE,
} from '../../composables/useOrderNumber';
import DeliveryNotePreviewModal from '../../sales-delivery/modules/delivery-note-preview-modal.vue';
import { useFormSchema } from '../data';
import SalesInvoiceItemForm from './item-form.vue';
import SourceDeliveryPicker from './source-delivery-picker.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesSalesInvoiceApi.SalesInvoice>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof SalesInvoiceItemForm>>();
const sourcePickerOpen = ref(false);
const printPreviewOpen = ref(false);
const searchValues = ref<Record<string, any>>({});
const adjacent = ref<{ nextId?: number; previousId?: number }>({});
const sourceDeliverySummary = ref<
  SalesSalesInvoiceApi.AvailableDeliveryOrder[]
>([]);

const router = useRouter();

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['销售发票'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['销售发票'])
      : '销售发票详情',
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

/** 重新生成发票编号 */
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
    orderType: SALES_ORDER_TYPE.SALE_INVOICE_ORDER,
    orderDate,
    setOrderNo: (no) => formApi.setValues({ orderNo: no }),
    onMissingPrefix: handleMissingPrefix,
    missingPrefixMessage: '未配置销售发票前缀',
    generationFailedMessage: '销售发票编号生成失败，请稍后重试',
  });
}

/** 更新开票明细 */
const handleUpdateLines = (lines: SalesSalesInvoiceApi.SalesInvoiceLine[]) => {
  if (formData.value) {
    formData.value.lines = lines;
  } else {
    formData.value = { lines } as SalesSalesInvoiceApi.SalesInvoice;
  }
  const totalAmount = lines.reduce((s, l) => s + (l.totalPrice || 0), 0);
  formApi.setValues({ lines, totalAmount });
};

function buildSourceLines(lines: SalesSalesInvoiceApi.AvailableDeliveryLine[]) {
  return (lines ?? []).map((line, index) => ({
    seq: index + 1,
    sourceLineId: line.deliveryLineId,
    deliveryLineId: line.deliveryLineId,
    deliveryId: line.deliveryId,
    deliveryOrderNumber: line.deliveryOrderNumber,
    deliveryOrderDate: line.deliveryOrderDate,
    productId: line.productId,
    productName: line.productName ?? '',
    modelId: line.modelId,
    modelName: line.modelName,
    quantity: Number(line.availableQuantity ?? line.quantity ?? 0),
    invoiceQuantity: Number(line.availableQuantity ?? line.quantity ?? 0),
    availableQuantity: Number(line.availableQuantity ?? line.quantity ?? 0),
    unitId: line.unitId,
    unitName: line.unitName,
    unit: line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity: Number(line.availableQuantity ?? line.quantity ?? 0),
    baseQuantity: Number(line.availableQuantity ?? line.quantity ?? 0),
    unitPrice: Number(line.unitPrice ?? 0),
    totalPrice:
      Number(line.availableQuantity ?? line.quantity ?? 0) *
      Number(line.unitPrice ?? 0),
    registrationId: line.registrationId,
    regNumber: line.regNumber,
  })) as SalesSalesInvoiceApi.SalesInvoiceLine[];
}

async function handleSourceDeliveryConfirm(
  orders: SalesSalesInvoiceApi.AvailableDeliveryOrder[],
  lines: SalesSalesInvoiceApi.AvailableDeliveryLine[],
) {
  const firstOrder = orders[0];
  if (!firstOrder) return;
  const mixedCustomer = orders.find(
    (order) => order.customerId !== firstOrder.customerId,
  );
  if (mixedCustomer) {
    message.warning('销售发票只能选择同一客户的销货单');
    return;
  }
  const sourceLines = buildSourceLines(lines);
  const sourceSalesDeliveryIds = orders.map((order) => order.deliveryId);
  sourceDeliverySummary.value = orders;
  formData.value = {
    ...(formData.value ?? ({} as SalesSalesInvoiceApi.SalesInvoice)),
    customerId: firstOrder.customerId as number,
    customerName: firstOrder.customerName,
    sourceSalesDeliveryIds,
    lines: sourceLines,
  };
  await formApi.setValues({
    customerId: firstOrder.customerId,
    customerName: firstOrder.customerName,
    sourceSalesDeliveryIds,
    lines: sourceLines,
    totalAmount: sourceLines.reduce((s, l) => s + (l.totalPrice || 0), 0),
  });
  await nextTick();
  handleUpdateLines(sourceLines);
}

function openSourcePicker() {
  if (formType.value !== 'create') {
    return;
  }
  sourcePickerOpen.value = true;
}

function buildSourceDeliverySummaryFromLines(
  invoice?: SalesSalesInvoiceApi.SalesInvoice,
) {
  const map = new Map<number, SalesSalesInvoiceApi.AvailableDeliveryOrder>();
  for (const line of invoice?.lines ?? []) {
    const deliveryId = line.deliveryId ?? line.deliveryOrderId;
    if (!deliveryId || map.has(deliveryId)) {
      continue;
    }
    map.set(deliveryId, {
      deliveryId,
      deliveryOrderNumber: line.deliveryOrderNumber,
      deliveryOrderDate: line.deliveryOrderDate,
      customerId: invoice?.customerId,
      customerName: invoice?.customerName,
      lines: [],
    });
  }
  return [...map.values()];
}

function formatSourceDeliveryNumber(
  order: SalesSalesInvoiceApi.AvailableDeliveryOrder,
) {
  return order.deliveryOrderNumber || `销货单#${order.deliveryId}`;
}

async function clearSourceDelivery() {
  if (formType.value !== 'create') {
    return;
  }
  sourceDeliverySummary.value = [];
  formData.value = {
    ...(formData.value ?? ({} as SalesSalesInvoiceApi.SalesInvoice)),
    customerId: undefined as any,
    customerName: undefined,
    sourceSalesDeliveryIds: [],
    lines: [],
  };
  await formApi.setValues({
    customerId: undefined,
    customerName: undefined,
    sourceSalesDeliveryIds: [],
    lines: [],
    totalAmount: 0,
  });
}

async function loadDetail(id: number) {
  formData.value = await getSalesInvoice(id);
  sourceDeliverySummary.value = buildSourceDeliverySummaryFromLines(
    formData.value,
  );
  await formApi.setValues(formData.value);
  if (formType.value === 'detail') {
    adjacent.value = await getSalesInvoiceAdjacent(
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

/** 创建或更新销售发票 */
const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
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
      (await formApi.getValues()) as SalesSalesInvoiceApi.SalesInvoice;
    data.lines = formData.value?.lines ?? [];
    data.sourceSalesDeliveryIds = formData.value?.sourceSalesDeliveryIds ?? [
      ...new Set(
        (data.lines ?? [])
          .map((line) => line.deliveryId ?? line.deliveryOrderId)
          .filter(Boolean) as number[],
      ),
    ];
    try {
      await (formType.value === 'create'
        ? createSalesInvoice(data)
        : updateSalesInvoice(data));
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
      printPreviewOpen.value = false;
      sourceDeliverySummary.value = [];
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
        customerName: undefined,
        sourceSalesDeliveryIds: [],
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
          <div class="text-sm font-medium text-slate-800">来源销货单</div>
          <div
            v-if="sourceDeliverySummary.length > 0"
            class="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600"
          >
            <span>
              {{
                sourceDeliverySummary
                  .map((order) => formatSourceDeliveryNumber(order))
                  .join('、')
              }}
            </span>
            <span class="text-slate-300">|</span>
            <span>{{
              sourceDeliverySummary[0]?.customerName ||
              formData?.customerName ||
              '-'
            }}</span>
            <span class="text-slate-300">|</span>
            <span>已选 {{ formData?.lines?.length ?? 0 }} 行</span>
          </div>
          <div v-else class="mt-1 text-sm text-slate-400">未选择来源销货单</div>
        </div>
        <div v-if="formType === 'create'" class="flex shrink-0 flex-wrap gap-2">
          <Button type="primary" @click="openSourcePicker">
            {{
              sourceDeliverySummary.length > 0 ? '重新选择销货单' : '选择销货单'
            }}
          </Button>
          <Button
            v-if="sourceDeliverySummary.length > 0"
            danger
            @click="clearSourceDelivery"
          >
            清空销货单
          </Button>
        </div>
      </div>
    </div>
    <Form class="mx-3">
      <template #lines>
        <SalesInvoiceItemForm
          ref="itemFormRef"
          :lines="formData?.lines ?? []"
          :disabled="formType === 'detail'"
          :invoice-status="formData?.status"
          @line-voided="formData?.id && loadDetail(formData.id)"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
    <SourceDeliveryPicker
      v-model:open="sourcePickerOpen"
      :current-invoice-id="formData?.id"
      @confirm="handleSourceDeliveryConfirm"
    />
    <DeliveryNotePreviewModal
      v-model:open="printPreviewOpen"
      :delivery-id="formData?.id"
      :load-preview-api="getSalesInvoicePrintPreview"
      :mark-previewed="false"
      title="发票单预览"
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
        </div>
        <div v-if="formData?.status === 1" class="flex flex-wrap gap-2">
          <Button type="primary" @click="printPreviewOpen = true">
            打印发票单
          </Button>
        </div>
      </div>
    </template>
  </Modal>
</template>

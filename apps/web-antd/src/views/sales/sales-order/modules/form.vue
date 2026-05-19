<script lang="ts" setup>
import type { SalesSalesOrderApi } from '#/api/sales/sales-order';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createSalesOrder,
  getSalesOrder,
  getSalesOrderAdjacent,
  getSourcePurchaseOrder,
  updateSalesOrder,
} from '#/api/sales/sales-order';
import { $t } from '#/locales';

import {
  getCurrentOrderDate,
  initOrderNumber,
  SALES_ORDER_TYPE,
} from '../../composables/useOrderNumber';
import { useFormSchema } from '../data';
import SalesOrderItemForm from './item-form.vue';
import SourcePurchaseOrderPicker from './source-purchase-order-picker.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesSalesOrderApi.SalesOrder>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof SalesOrderItemForm>>();
const currentCustomerId = ref<number>();
const importedSourcePurchaseOrderId = ref<number>();
const sourcePurchaseOrderSummary =
  ref<SalesSalesOrderApi.SourcePurchaseOrder>();
const sourcePickerOpen = ref(false);
const searchValues = ref<Record<string, any>>({});
const adjacent = ref<{ nextId?: number; previousId?: number }>({});

const router = useRouter();

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['销售订单'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['销售订单'])
      : '销售订单详情',
);

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: { class: 'w-full' },
    labelWidth: 100,
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-3',
  layout: 'vertical',
  schema: useFormSchema(formType.value),
  showDefaultActions: false,
  handleValuesChange: async (values, changedFields) => {
    if (
      changedFields.includes('orderDate') &&
      formType.value === 'create' &&
      values.orderDate
    ) {
      await regenerateOrderNo(values.orderDate);
    }
    if (changedFields.includes('customerId')) {
      currentCustomerId.value = values.customerId;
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
    orderType: SALES_ORDER_TYPE.SALE_ORDER,
    orderDate,
    setOrderNo: (no) => formApi.setValues({ orderNo: no }),
    onMissingPrefix: handleMissingPrefix,
    missingPrefixMessage: '未配置销售订单前缀',
    generationFailedMessage: '销售订单编号生成失败，请稍后重试',
  });
}

const handleUpdateLines = (lines: SalesSalesOrderApi.SalesOrderLine[]) => {
  if (formData.value) {
    formData.value.lines = lines;
  } else {
    formData.value = { lines } as SalesSalesOrderApi.SalesOrder;
  }
  const totalAmount = lines.reduce((s, l) => s + (l.totalPrice || 0), 0);
  const shouldClearSource = Boolean(
    formType.value === 'create' &&
      importedSourcePurchaseOrderId.value &&
      !hasImportedLines(lines),
  );
  if (shouldClearSource) {
    importedSourcePurchaseOrderId.value = undefined;
    sourcePurchaseOrderSummary.value = undefined;
    currentCustomerId.value = undefined;
    formData.value = {
      ...formData.value,
      customerId: undefined as any,
      sourcePurchaseOrderId: undefined,
      sourcePurchaseOrderIds: [],
    };
  }
  formApi.setValues({
    totalAmount,
    ...(shouldClearSource
      ? {
          customerId: undefined,
          sourcePurchaseOrderId: undefined,
        }
      : {}),
  });
};

function hasImportedLines(lines = formData.value?.lines ?? []) {
  return lines.some((line) => line.sourcePurchaseLineId ?? line.sourceLineId);
}

function handleSourcePurchaseOrderConfirm(
  sourceOrder: SalesSalesOrderApi.SourcePurchaseOrder,
) {
  if (!sourceOrder.id) {
    return;
  }
  importedSourcePurchaseOrderId.value = Number(sourceOrder.id);
  sourcePurchaseOrderSummary.value = sourceOrder;
  const importedLines = (sourceOrder.lines ?? []).map((line, index) => {
    const unitConversion = Number(line.unitConversion ?? 1);
    const baseQuantity = Number(
      line.remainingQuantity ??
        line.baseQuantity ??
        (line.unitQuantity ?? line.quantity ?? 1) * unitConversion,
    );
    const quantity =
      unitConversion > 0 ? baseQuantity / unitConversion : baseQuantity;
    return {
      productId: line.productId,
      productName: line.productName,
      modelId: line.modelId,
      modelName: line.modelName,
      modelCode: line.modelCode,
      quantity,
      unitId: line.unitId,
      unitName: line.unitName,
      unit: line.unitName,
      unitConversion,
      unitQuantity: quantity,
      baseQuantity,
      unitPrice: line.unitPrice,
      totalPrice: Number(quantity * Number(line.unitPrice ?? 0)),
      sourceLineId: line.id,
      sourcePurchaseLineId: line.id,
      seq: index + 1,
    } as SalesSalesOrderApi.SalesOrderLine;
  });
  const manualLines = (formData.value?.lines ?? []).filter(
    (line) => !(line.sourcePurchaseLineId ?? line.sourceLineId),
  );
  const nextLines = [...importedLines, ...manualLines];
  formData.value = {
    ...(formData.value ?? ({} as SalesSalesOrderApi.SalesOrder)),
    customerId: sourceOrder.companyId as number,
    customerName: sourceOrder.customerName,
    lines: nextLines,
    sourcePurchaseOrderId: Number(sourceOrder.id),
    sourcePurchaseOrderIds: [Number(sourceOrder.id)],
  };
  currentCustomerId.value = sourceOrder.companyId as number;
  formApi.setValues({
    customerId: sourceOrder.companyId,
    sourcePurchaseOrderId: Number(sourceOrder.id),
    totalAmount: nextLines.reduce((s, l) => s + (l.totalPrice || 0), 0),
  });
  formApi.updateSchema(useFormSchema(formType.value));
}

function clearSourcePurchaseOrder(updateForm = true) {
  const manualLines = (formData.value?.lines ?? []).filter(
    (line) => !(line.sourcePurchaseLineId ?? line.sourceLineId),
  );
  importedSourcePurchaseOrderId.value = undefined;
  sourcePurchaseOrderSummary.value = undefined;
  currentCustomerId.value = undefined;
  formData.value = {
    ...(formData.value ?? ({} as SalesSalesOrderApi.SalesOrder)),
    customerId: undefined as any,
    lines: manualLines,
    sourcePurchaseOrderId: undefined,
    sourcePurchaseOrderIds: [],
  };
  if (updateForm) {
    formApi.setValues({
      sourcePurchaseOrderId: undefined,
      customerId: undefined,
      totalAmount: manualLines.reduce((s, l) => s + (l.totalPrice || 0), 0),
    });
    formApi.updateSchema(useFormSchema(formType.value));
  }
}

function normalizeSourceBeforeSubmit(data: SalesSalesOrderApi.SalesOrder) {
  if (!hasImportedLines(data.lines ?? [])) {
    data.sourcePurchaseOrderId = undefined;
    data.sourcePurchaseOrderIds = [];
    return;
  }
  const sourcePurchaseOrderId =
    data.sourcePurchaseOrderId ?? importedSourcePurchaseOrderId.value;
  data.sourcePurchaseOrderId = sourcePurchaseOrderId;
  data.sourcePurchaseOrderIds = sourcePurchaseOrderId
    ? [sourcePurchaseOrderId]
    : [];
}

function normalizeFormOrderDate(value: any) {
  if (!value) {
    return undefined;
  }
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  if (typeof value === 'number') {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return undefined;
    }
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }
  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day] = value.map(Number);
    if ([year, month, day].some((item) => Number.isNaN(item))) {
      return undefined;
    }
    return `${year}-${`${month}`.padStart(2, '0')}-${`${day}`.padStart(2, '0')}`;
  }
  if (typeof value === 'object') {
    const year = Number(value.year);
    const month = Number(value.monthValue ?? value.month);
    const day = Number(value.dayOfMonth ?? value.day);
    if ([year, month, day].some((item) => Number.isNaN(item))) {
      return undefined;
    }
    return `${year}-${`${month}`.padStart(2, '0')}-${`${day}`.padStart(2, '0')}`;
  }
  return undefined;
}

async function loadDetail(id: number) {
  formData.value = await getSalesOrder(id);
  currentCustomerId.value = formData.value.customerId;
  importedSourcePurchaseOrderId.value = formData.value.sourcePurchaseOrderId;
  sourcePurchaseOrderSummary.value = undefined;
  if (formData.value.sourcePurchaseOrderId) {
    sourcePurchaseOrderSummary.value =
      (await getSourcePurchaseOrder(formData.value.sourcePurchaseOrderId)) ??
      ({
        id: formData.value.sourcePurchaseOrderId,
        orderDate: '',
        orderNumber: String(formData.value.sourcePurchaseOrderId),
        supplierId: 0,
        customerName: formData.value.customerName,
        status: 1,
        totalAmount: 0,
      } as SalesSalesOrderApi.SourcePurchaseOrder);
  }
  const formValues = { ...formData.value } as Record<string, any>;
  delete formValues.lines;
  delete formValues.sourcePurchaseOrderIds;
  const normalizedOrderDate = normalizeFormOrderDate(formValues.orderDate);
  if (normalizedOrderDate) {
    formValues.orderDate = normalizedOrderDate;
  } else {
    delete formValues.orderDate;
  }
  await formApi.setValues(formValues);
  if (formType.value === 'detail') {
    adjacent.value = await getSalesOrderAdjacent(id, searchValues.value as any);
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
    const data = (await formApi.getValues()) as SalesSalesOrderApi.SalesOrder;
    data.lines = formData.value?.lines ?? [];
    normalizeSourceBeforeSubmit(data);
    try {
      await (formType.value === 'create'
        ? createSalesOrder(data)
        : updateSalesOrder(data));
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
      importedSourcePurchaseOrderId.value = undefined;
      sourcePurchaseOrderSummary.value = undefined;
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
    formApi.updateSchema(useFormSchema(formType.value));
    if (!data.id) {
      const today = getCurrentOrderDate();
      await formApi.setValues({
        orderDate: today,
        sourcePurchaseOrderId: undefined,
      });
      currentCustomerId.value = undefined;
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
          <div class="text-sm font-medium text-slate-800">来源采购订单</div>
          <div
            v-if="sourcePurchaseOrderSummary"
            class="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600"
          >
            <span>{{ sourcePurchaseOrderSummary.orderNumber || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>{{ sourcePurchaseOrderSummary.customerName || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>{{ sourcePurchaseOrderSummary.orderDate || '-' }}</span>
          </div>
          <div v-else class="mt-1 text-sm text-slate-400">
            未选择来源采购订单
          </div>
        </div>
        <div v-if="formType === 'create'" class="flex shrink-0 flex-wrap gap-2">
          <Button type="primary" @click="sourcePickerOpen = true">
            选择采购订单
          </Button>
          <Button
            v-if="importedSourcePurchaseOrderId"
            danger
            @click="clearSourcePurchaseOrder(true)"
          >
            清空采购订单
          </Button>
        </div>
      </div>
    </div>
    <Form class="mx-3">
      <template #linesSlot>
        <SalesOrderItemForm
          ref="itemFormRef"
          :lines="formData?.lines ?? []"
          :customer-id="currentCustomerId"
          :disabled="formType === 'detail'"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
    <SourcePurchaseOrderPicker
      v-model:open="sourcePickerOpen"
      @confirm="handleSourcePurchaseOrderConfirm"
    />
    <template v-if="formType === 'detail'" #footer>
      <div class="flex w-full flex-wrap items-center gap-2">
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
    </template>
  </Modal>
</template>

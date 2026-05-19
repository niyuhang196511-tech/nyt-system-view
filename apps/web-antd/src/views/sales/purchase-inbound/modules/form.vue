<script lang="ts" setup>
import type { SalesPurchaseInboundApi } from '#/api/sales/purchase-inbound';

import { computed, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPurchaseInbound,
  getPurchaseInbound,
  getPurchaseInboundAdjacent,
  updatePurchaseInbound,
} from '#/api/sales/purchase-inbound';
import { $t } from '#/locales';

import {
  getCurrentOrderDate,
  initOrderNumber,
  SALES_ORDER_TYPE,
} from '../../composables/useOrderNumber';
import { useFormSchema } from '../data';
import PurchaseInboundItemForm from './item-form.vue';
import SourceSalesDeliveryPicker from './source-sales-delivery-picker.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesPurchaseInboundApi.PurchaseInbound>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof PurchaseInboundItemForm>>();
const lineRows = ref<SalesPurchaseInboundApi.PurchaseInboundLine[]>([]);
const currentSupplierId = ref<number>();
const importedSourceSalesDeliveryId = ref<number>();
const sourceSalesDeliverySummary =
  ref<SalesPurchaseInboundApi.SourceSalesDelivery>();
const sourcePickerOpen = ref(false);
const initializingForm = ref(false);
const searchValues = ref<Record<string, any>>({});
const adjacent = ref<{ nextId?: number; previousId?: number }>({});

const router = useRouter();
const sourceType = ref(1);
const hasSourceSalesDelivery = computed(() =>
  Boolean(importedSourceSalesDeliveryId.value),
);

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['采购入库'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['采购入库'])
      : '采购入库详情',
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
    if (initializingForm.value) {
      return;
    }
    if (
      changedFields.includes('orderDate') &&
      formType.value === 'create' &&
      values.orderDate
    ) {
      await regenerateOrderNo(values.orderDate);
    }
    if (changedFields.includes('sourceType')) {
      sourceType.value = Number(values.sourceType || 1);
    }
    if (changedFields.includes('supplierId')) {
      const nextSupplierId = Number(values.supplierId);
      formData.value = {
        ...(formData.value ?? ({} as SalesPurchaseInboundApi.PurchaseInbound)),
        supplierId: Number.isFinite(nextSupplierId)
          ? nextSupplierId
          : undefined,
      } as SalesPurchaseInboundApi.PurchaseInbound;
      currentSupplierId.value = Number.isFinite(nextSupplierId)
        ? nextSupplierId
        : undefined;
      const sourceSupplierId = Number(
        sourceSalesDeliverySummary.value?.customerId,
      );
      if (
        importedSourceSalesDeliveryId.value &&
        Number.isFinite(nextSupplierId) &&
        Number.isFinite(sourceSupplierId) &&
        nextSupplierId !== sourceSupplierId
      ) {
        clearSourceSalesDelivery(true);
      }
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
    orderType: SALES_ORDER_TYPE.PURCHASE_STORAGE_ORDER,
    orderDate,
    setOrderNo: (no) => formApi.setValues({ orderNo: no }),
    onMissingPrefix: handleMissingPrefix,
    missingPrefixMessage: '未配置采购入库前缀',
    generationFailedMessage: '采购入库编号生成失败，请稍后重试',
  });
}

const handleUpdateLines = (
  lines: SalesPurchaseInboundApi.PurchaseInboundLine[],
) => {
  lineRows.value = [...lines];
  formData.value = formData.value
    ? {
        ...formData.value,
        lines: lineRows.value,
      }
    : ({
        lines: lineRows.value,
      } as SalesPurchaseInboundApi.PurchaseInbound);
  const totalAmount = lineRows.value.reduce(
    (s, l) => s + (l.quantity || 0) * (l.unitPrice || 0),
    0,
  );
  const shouldClearSource = Boolean(
    sourceType.value === 2 &&
      importedSourceSalesDeliveryId.value &&
      !hasImportedLines(lineRows.value),
  );
  if (shouldClearSource) {
    importedSourceSalesDeliveryId.value = undefined;
    sourceSalesDeliverySummary.value = undefined;
    sourceType.value = 1;
    formData.value = {
      ...formData.value,
      sourceType: 1,
      sourceSaleDeliveryId: undefined,
      saleDeliveryId: undefined,
    } as SalesPurchaseInboundApi.PurchaseInbound;
  }
  formApi.setValues({ lines: lineRows.value, totalAmount });
};

function hasImportedLines(lines = lineRows.value) {
  return lines.some((line) => line.sourceSaleDeliveryLineId);
}

async function waitItemFormReady() {
  for (let i = 0; i < 5; i++) {
    const itemFormInstance = Array.isArray(itemFormRef.value)
      ? itemFormRef.value[0]
      : itemFormRef.value;
    if (itemFormInstance) {
      return itemFormInstance;
    }
    await nextTick();
  }
  return undefined;
}

function toInboundLines(
  sourceLines: SalesPurchaseInboundApi.SourceSalesDeliveryLine[],
) {
  return (sourceLines ?? []).map((line, index) => ({
    seq: index + 1,
    sourceLineId: line.sourceSaleDeliveryLineId,
    sourceSaleDeliveryLineId: line.sourceSaleDeliveryLineId,
    sourceSaleDeliveryOrderNumber: line.sourceSaleDeliveryOrderNumber,
    sourceSaleDeliveryOrderDate: line.sourceSaleDeliveryOrderDate,
    productId: line.productId,
    productName: line.productName ?? '',
    modelId: line.modelId as number,
    modelName: line.modelName,
    batchNumber: line.batchNumber,
    batchNo: line.batchNumber,
    quantity: Number(line.availableQuantity ?? 0),
    unitId: line.unitId,
    unitName: line.unitName,
    unit: line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity: Number(line.availableQuantity ?? 0),
    baseQuantity: Number(line.availableQuantity ?? 0),
    unitPrice: Number(line.unitPrice ?? 0),
    productionDate: line.productionDate,
    expiryDate: line.expiryDate,
    registrationId: line.registrationId,
    registrationNo: line.regNumber,
    registrationExpiryDate: line.regExpiryDate,
    availableQuantity: line.availableQuantity,
    qtyMatch: line.qtyMatch ?? true,
    packagingMatch: line.packagingMatch ?? true,
    expiryMatch: line.expiryMatch ?? true,
    transportMatch: line.transportMatch ?? true,
    quantityMatchDesc: line.quantityMatchDesc,
    packageMatchDesc: line.packageMatchDesc,
    validityMatchDesc: line.validityMatchDesc,
    transportMatchDesc: line.transportMatchDesc,
    factoryInspectionReport: line.factoryInspectionReport,
    customsDeclaration: line.customsDeclaration,
    commodityInspectionReport: line.commodityInspectionReport,
    disinfectionCertificate: line.disinfectionCertificate,
  })) as SalesPurchaseInboundApi.PurchaseInboundLine[];
}

async function handleSourceSalesDeliveryConfirm(
  company: SalesPurchaseInboundApi.SourceSalesDeliveryCompany,
  order: SalesPurchaseInboundApi.SourceSalesDelivery,
  sourceLines: SalesPurchaseInboundApi.SourceSalesDeliveryLine[],
) {
  if (!company.companyId || !order.id) {
    return;
  }
  importedSourceSalesDeliveryId.value = Number(order.id);
  sourceSalesDeliverySummary.value = {
    ...order,
    customerId: company.companyId,
    customerName: company.companyName ?? order.customerName,
  };
  sourceType.value = 2;
  const lines = toInboundLines(sourceLines);
  formData.value = {
    ...(formData.value ?? ({} as SalesPurchaseInboundApi.PurchaseInbound)),
    sourceType: 2,
    supplierId: company.companyId,
    supplierName: company.companyName,
    sourceSaleDeliveryId: Number(order.id),
    saleDeliveryId: Number(order.id),
    lines,
  };
  currentSupplierId.value = company.companyId;
  lineRows.value = [...lines];
  initializingForm.value = true;
  try {
    await formApi.setValues({
      sourceType: 2,
      supplierId: company.companyId,
      sourceSaleDeliveryId: Number(order.id),
      saleDeliveryId: Number(order.id),
      lines,
      totalAmount: lines.reduce(
        (sum, line) =>
          sum + Number(line.quantity || 0) * Number(line.unitPrice || 0),
        0,
      ),
    });
  } finally {
    initializingForm.value = false;
  }
  await nextTick();
  const itemFormInstance = await waitItemFormReady();
  const importedLines = await itemFormInstance?.importSourceLines(lines);
  handleUpdateLines(importedLines ?? lines);
}

async function clearSourceSalesDelivery(updateForm = true) {
  importedSourceSalesDeliveryId.value = undefined;
  sourceSalesDeliverySummary.value = undefined;
  sourceType.value = 1;
  formData.value = {
    ...(formData.value ?? ({} as SalesPurchaseInboundApi.PurchaseInbound)),
    sourceType: 1,
    sourceSaleDeliveryId: undefined,
    saleDeliveryId: undefined,
    lines: [],
  };
  lineRows.value = [];
  if (updateForm) {
    handleUpdateLines([]);
    const itemFormInstance = await waitItemFormReady();
    await itemFormInstance?.importSourceLines([]);
    formApi.setValues({
      sourceType: 1,
      sourceSaleDeliveryId: undefined,
      saleDeliveryId: undefined,
      totalAmount: 0,
    });
  }
}

async function loadDetail(id: number) {
  formData.value = await getPurchaseInbound(id);
  lineRows.value = [...(formData.value?.lines ?? [])];
  currentSupplierId.value = formData.value?.supplierId;
  if (formData.value && !formData.value.sourceType) {
    formData.value.sourceType = 1;
  }
  sourceType.value = Number(formData.value?.sourceType || 1);
  importedSourceSalesDeliveryId.value =
    formData.value?.sourceSaleDeliveryId ?? formData.value?.saleDeliveryId;
  if (importedSourceSalesDeliveryId.value) {
    sourceSalesDeliverySummary.value = {
      id: importedSourceSalesDeliveryId.value,
      orderNumber:
        formData.value?.lines?.find(
          (line) => line.sourceSaleDeliveryOrderNumber,
        )?.sourceSaleDeliveryOrderNumber ??
        String(importedSourceSalesDeliveryId.value),
      orderDate: formData.value?.lines?.find(
        (line) => line.sourceSaleDeliveryOrderDate,
      )?.sourceSaleDeliveryOrderDate,
      customerId: formData.value?.supplierId,
      customerName: formData.value?.supplierName,
    };
  } else {
    sourceSalesDeliverySummary.value = undefined;
  }
  initializingForm.value = true;
  await formApi.setValues(formData.value);
  const itemFormInstance = await waitItemFormReady();
  await itemFormInstance?.importSourceLines(lineRows.value);
  initializingForm.value = false;
  if (formType.value === 'detail') {
    adjacent.value = await getPurchaseInboundAdjacent(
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
      (await formApi.getValues()) as SalesPurchaseInboundApi.PurchaseInbound;
    data.sourceType = importedSourceSalesDeliveryId.value ? 2 : 1;
    const lines = formData.value?.lines ?? [];
    if (data.sourceType === 2) {
      const sourceSaleDeliveryId =
        importedSourceSalesDeliveryId.value ??
        data.sourceSaleDeliveryId ??
        data.saleDeliveryId;
      if (!sourceSaleDeliveryId) {
        message.warning('请选择来源销货单');
        modalApi.unlock();
        return;
      }
      data.sourceSaleDeliveryId = sourceSaleDeliveryId;
      data.saleDeliveryId = sourceSaleDeliveryId;
      if (
        (formData.value?.lines ?? []).some(
          (line) => !line.sourceSaleDeliveryLineId,
        )
      ) {
        message.warning('合作单位销货单入库明细必须来自可入库销货行');
        modalApi.unlock();
        return;
      }
      if (lines.length === 0) {
        message.warning('请选择来源销货单明细行');
        modalApi.unlock();
        return;
      }
    } else {
      data.sourceSaleDeliveryId = undefined;
      data.saleDeliveryId = undefined;
    }
    data.lines = lines;
    try {
      await (formType.value === 'create'
        ? createPurchaseInbound(data)
        : updatePurchaseInbound(data));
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
      lineRows.value = [];
      currentSupplierId.value = undefined;
      importedSourceSalesDeliveryId.value = undefined;
      sourceSalesDeliverySummary.value = undefined;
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
      lineRows.value = [];
      currentSupplierId.value = undefined;
      initializingForm.value = true;
      await formApi.setValues({ orderDate: today, sourceType: 1 });
      initializingForm.value = false;
      sourceType.value = 1;
      await regenerateOrderNo(today);
      return;
    }
    modalApi.lock();
    try {
      await loadDetail(data.id);
    } finally {
      initializingForm.value = false;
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
            v-if="sourceSalesDeliverySummary"
            class="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600"
          >
            <span>{{ sourceSalesDeliverySummary.orderNumber || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>{{ sourceSalesDeliverySummary.customerName || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>{{ sourceSalesDeliverySummary.orderDate || '-' }}</span>
          </div>
          <div v-else class="mt-1 text-sm text-slate-400">未选择来源销货单</div>
        </div>
        <div v-if="formType !== 'detail'" class="flex shrink-0 flex-wrap gap-2">
          <Button type="primary" @click="sourcePickerOpen = true">
            {{
              importedSourceSalesDeliveryId ? '重新选择销货单' : '选择销货单'
            }}
          </Button>
          <Button
            v-if="importedSourceSalesDeliveryId"
            danger
            @click="clearSourceSalesDelivery(true)"
          >
            清空销货单
          </Button>
        </div>
      </div>
    </div>
    <Form class="mx-3">
      <template #lines>
        <PurchaseInboundItemForm
          ref="itemFormRef"
          :lines="lineRows"
          :disabled="formType === 'detail'"
          :supplier-id="currentSupplierId"
          :source-locked="hasSourceSalesDelivery"
          :return-readonly="formData?.orderType === 2"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
    <SourceSalesDeliveryPicker
      v-model:open="sourcePickerOpen"
      :current-inbound-id="formData?.id"
      @confirm="handleSourceSalesDeliveryConfirm"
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

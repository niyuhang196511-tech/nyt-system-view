<script lang="ts" setup>
import type { SalesSalesReturnApi } from '#/api/sales/sales-return';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createSalesReturn,
  getSalesReturn,
  getSalesReturnAdjacent,
  updateSalesReturn,
} from '#/api/sales/sales-return';
import { $t } from '#/locales';

import {
  getCurrentOrderDate,
  initOrderNumber,
  SALES_ORDER_TYPE,
} from '../../composables/useOrderNumber';
import { useFormSchema } from '../data';
import SalesReturnItemForm from './item-form.vue';
import SourceOrderPicker from './source-order-picker.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesSalesReturnApi.SalesReturn>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof SalesReturnItemForm>>();
const sourcePickerOpen = ref(false);
const sourceOrderSummary = ref<SalesSalesReturnApi.AvailableSourceOrder>();
const searchValues = ref<Record<string, any>>({});
const adjacent = ref<{ nextId?: number; previousId?: number }>({});

const router = useRouter();

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['销售退货'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['销售退货'])
      : '销售退货详情',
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

/** 重新生成退货单号 */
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
    orderType: SALES_ORDER_TYPE.SALE_RETURN_ORDER,
    orderDate,
    setOrderNo: (no) => formApi.setValues({ orderNo: no }),
    onMissingPrefix: handleMissingPrefix,
    missingPrefixMessage: '未配置销售退货前缀',
    generationFailedMessage: '销售退货编号生成失败，请稍后重试',
  });
}

/** 更新退货明细 */
const handleUpdateLines = (lines: SalesSalesReturnApi.SalesReturnLine[]) => {
  if (formData.value) {
    formData.value.lines = lines;
  } else {
    formData.value = { lines } as SalesSalesReturnApi.SalesReturn;
  }
  const totalAmount = lines.reduce((s, l) => s + (l.totalPrice || 0), 0);
  formApi.setValues({ lines, totalAmount });
};

function openSourcePicker() {
  sourcePickerOpen.value = true;
}

function handleSourceOrderConfirm(
  order: SalesSalesReturnApi.AvailableSourceOrder,
  lines: SalesSalesReturnApi.AvailableSourceLine[],
) {
  sourceOrderSummary.value = order;
  const nextLines = lines.map((line, index) => {
    const quantity = Number(line.returnQuantity ?? line.availableQuantity ?? 0);
    return {
      seq: index + 1,
      sourceLineId: line.deliveryLineId,
      deliveryLineId: line.deliveryLineId,
      sourcePurchaseReturnLineId: line.sourcePurchaseReturnLineId,
      productId: line.productId,
      productName: line.productName ?? '',
      modelId: Number(line.modelId || 0),
      modelName: line.modelName,
      batchNumber: line.batchNumber,
      batchNo: line.batchNumber,
      quantity,
      returnQuantity: quantity,
      availableQuantity: Number(line.availableQuantity ?? quantity),
      unitId: line.unitId,
      unitName: line.unitName,
      unit: line.unitName,
      unitConversion: line.unitConversion ?? 1,
      unitQuantity: quantity,
      baseQuantity: quantity,
      unitPrice: Number(line.unitPrice ?? 0),
      totalPrice: quantity * Number(line.unitPrice ?? 0),
      registrationId: line.registrationId,
    };
  }) as SalesSalesReturnApi.SalesReturnLine[];
  formData.value = {
    ...(formData.value || ({} as SalesSalesReturnApi.SalesReturn)),
    returnType: order.returnType,
    customerId: Number(order.customerId || 0),
    customerName: order.customerName,
    sourceOrderId: order.sourceOrderId,
    sourceOrderNumber: order.sourceOrderNumber,
    sourceOrderDate: order.sourceOrderDate,
    lines: nextLines,
  } as SalesSalesReturnApi.SalesReturn;
  formApi.setValues({
    returnType: order.returnType,
    customerId: Number(order.customerId || 0),
    customerName: order.customerName,
    sourceOrderId: order.sourceOrderId,
    sourceOrderNumber: order.sourceOrderNumber,
    sourceOrderDate: order.sourceOrderDate,
  });
  handleUpdateLines(nextLines);
}

async function loadDetail(id: number) {
  formData.value = await getSalesReturn(id);
  sourceOrderSummary.value = {
    returnType: Number(formData.value?.returnType || 0),
    sourceOrderId: Number(formData.value?.sourceOrderId || 0),
    sourceOrderNumber: formData.value?.sourceOrderNumber,
    sourceOrderDate: formData.value?.sourceOrderDate,
    customerId: formData.value?.customerId,
    customerName: formData.value?.customerName,
    lines: [],
  };
  await formApi.setValues(formData.value);
  if (formType.value === 'detail') {
    adjacent.value = await getSalesReturnAdjacent(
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

/** 创建或更新销售退货 */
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
    const data = (await formApi.getValues()) as SalesSalesReturnApi.SalesReturn;
    data.lines = formData.value?.lines ?? [];
    data.returnType = formData.value?.returnType;
    data.customerId = Number(
      formData.value?.customerId || data.customerId || 0,
    );
    data.customerName = formData.value?.customerName;
    data.sourceOrderId = formData.value?.sourceOrderId;
    data.sourceOrderNumber = formData.value?.sourceOrderNumber;
    data.sourceOrderDate = formData.value?.sourceOrderDate;
    try {
      await (formType.value === 'create'
        ? createSalesReturn(data)
        : updateSalesReturn(data));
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
      sourceOrderSummary.value = undefined;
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
        returnType: undefined,
        sourceOrderId: undefined,
        sourceOrderNumber: undefined,
        sourceOrderDate: undefined,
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
          <div class="text-sm font-medium text-slate-800">来源订单</div>
          <div
            v-if="sourceOrderSummary"
            class="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600"
          >
            <span>{{ sourceOrderSummary.sourceOrderNumber || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>{{ sourceOrderSummary.customerName || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>{{ sourceOrderSummary.sourceOrderDate || '-' }}</span>
          </div>
          <div v-else class="mt-1 text-sm text-slate-400">未选择来源订单</div>
        </div>
        <div v-if="formType === 'create'" class="flex shrink-0 flex-wrap gap-2">
          <Button type="primary" @click="openSourcePicker">
            {{ sourceOrderSummary ? '重新选择其他订单' : '选择其他订单' }}
          </Button>
        </div>
      </div>
    </div>
    <Form class="mx-3">
      <template #lines>
        <SalesReturnItemForm
          ref="itemFormRef"
          :lines="formData?.lines ?? []"
          :disabled="formType === 'detail'"
          :return-type="formData?.returnType"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
    <SourceOrderPicker
      v-if="formType === 'create'"
      v-model:open="sourcePickerOpen"
      :current-return-id="formData?.id"
      @confirm="handleSourceOrderConfirm"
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

<script lang="ts" setup>
import type { SalesPurchaseReturnApi } from '#/api/sales/purchase-return';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPurchaseReturn,
  getPurchaseReturn,
  getPurchaseReturnAdjacent,
  updatePurchaseReturn,
} from '#/api/sales/purchase-return';
import { $t } from '#/locales';

import {
  getCurrentOrderDate,
  initOrderNumber,
  SALES_ORDER_TYPE,
} from '../../composables/useOrderNumber';
import { useFormSchema } from '../data';
import PurchaseReturnItemForm from './item-form.vue';
import SourceInboundPicker from './source-inbound-picker.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesPurchaseReturnApi.PurchaseReturn>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof PurchaseReturnItemForm>>();
const sourcePickerOpen = ref(false);
const sourceInboundSummary =
  ref<SalesPurchaseReturnApi.AvailableInboundOrder>();
const searchValues = ref<Record<string, any>>({});
const adjacent = ref<{ nextId?: number; previousId?: number }>({});

const router = useRouter();

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['采购退货'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['采购退货'])
      : '采购退货详情',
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
    orderType: SALES_ORDER_TYPE.PURCHASE_RETURN_ORDER,
    orderDate,
    setOrderNo: (no) => formApi.setValues({ orderNo: no }),
    onMissingPrefix: handleMissingPrefix,
    missingPrefixMessage: '未配置采购退货前缀',
    generationFailedMessage: '采购退货编号生成失败，请稍后重试',
  });
}

const handleUpdateLines = (
  lines: SalesPurchaseReturnApi.PurchaseReturnLine[],
) => {
  if (formData.value) {
    formData.value.lines = lines;
  } else {
    formData.value = { lines } as SalesPurchaseReturnApi.PurchaseReturn;
  }
  const totalAmount = lines.reduce((s, l) => s + (l.totalPrice || 0), 0);
  formApi.setValues({ lines, totalAmount });
};

function openSourcePicker() {
  sourcePickerOpen.value = true;
}

function handleSourceInboundConfirm(
  order: SalesPurchaseReturnApi.AvailableInboundOrder,
  lines: SalesPurchaseReturnApi.AvailableInboundLine[],
) {
  sourceInboundSummary.value = order;
  const supplierId = Number(order.supplierId || 0);
  const nextLines: SalesPurchaseReturnApi.PurchaseReturnLine[] = lines.map(
    (line, index) => ({
      seq: index + 1,
      inboundLineId: line.inboundLineId,
      sourceLineId: line.inboundLineId,
      productId: line.productId,
      productName: line.productName || '',
      modelId: Number(line.modelId || 0),
      modelName: line.modelName,
      batchNo: line.batchNumber,
      batchNumber: line.batchNumber,
      quantity: line.availableQuantity || 0,
      returnQuantity: line.availableQuantity || 0,
      availableQuantity: line.availableQuantity || 0,
      unitId: line.unitId,
      unitName: line.unitName,
      unit: line.unitName,
      unitPrice: Number(line.unitPrice || 0),
      totalPrice: Number(
        (line.availableQuantity || 0) * Number(line.unitPrice || 0),
      ),
    }),
  );
  formData.value = {
    ...(formData.value || ({} as SalesPurchaseReturnApi.PurchaseReturn)),
    supplierId,
    supplierName: order.supplierName,
    lines: nextLines,
  };
  formApi.setValues({
    supplierId,
    supplierName: order.supplierName,
  });
  handleUpdateLines(nextLines);
}

async function loadDetail(id: number) {
  formData.value = await getPurchaseReturn(id);
  const firstLine = formData.value?.lines?.[0];
  if (firstLine?.inboundId || firstLine?.inboundLineId) {
    sourceInboundSummary.value = {
      inboundId: Number(firstLine.inboundId || 0),
      inboundOrderNumber: firstLine.inboundOrderNumber,
      inboundOrderDate: firstLine.inboundOrderDate,
      supplierId: formData.value?.supplierId,
      supplierName: formData.value?.supplierName,
      lines: [],
    };
  } else {
    sourceInboundSummary.value = undefined;
  }
  await formApi.setValues(formData.value);
  if (formType.value === 'detail') {
    adjacent.value = await getPurchaseReturnAdjacent(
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
      (await formApi.getValues()) as SalesPurchaseReturnApi.PurchaseReturn;
    data.lines = formData.value?.lines ?? [];
    try {
      await (formType.value === 'create'
        ? createPurchaseReturn(data)
        : updatePurchaseReturn(data));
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
      sourceInboundSummary.value = undefined;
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
        supplierId: undefined,
        supplierName: undefined,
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
          <div class="text-sm font-medium text-slate-800">来源采购入库</div>
          <div
            v-if="sourceInboundSummary"
            class="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600"
          >
            <span>{{ sourceInboundSummary.inboundOrderNumber || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>{{ sourceInboundSummary.supplierName || '-' }}</span>
            <span class="text-slate-300">|</span>
            <span>{{ sourceInboundSummary.inboundOrderDate || '-' }}</span>
          </div>
          <div v-else class="mt-1 text-sm text-slate-400">
            未选择来源采购入库
          </div>
        </div>
        <div v-if="formType !== 'detail'" class="flex shrink-0 flex-wrap gap-2">
          <Button type="primary" @click="openSourcePicker">
            {{ sourceInboundSummary ? '重新选择采购入库' : '选择采购入库' }}
          </Button>
        </div>
      </div>
    </div>
    <Form class="mx-3">
      <template #lines>
        <PurchaseReturnItemForm
          ref="itemFormRef"
          :lines="formData?.lines ?? []"
          :disabled="formType === 'detail'"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
    <SourceInboundPicker
      v-model:open="sourcePickerOpen"
      :current-return-id="formData?.id"
      @confirm="handleSourceInboundConfirm"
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

<script lang="ts" setup>
import type { SalesPurchaseReturnApi } from '#/api/sales/purchase-return';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPurchaseReturn,
  getAvailableInboundLinesBySupplier,
  getPurchaseReturn,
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

const emit = defineEmits(['success']);
const formData = ref<SalesPurchaseReturnApi.PurchaseReturn>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof PurchaseReturnItemForm>>();

const router = useRouter();
const availableLines = ref<SalesPurchaseReturnApi.AvailableInboundLine[]>([]);
const sourceInboundOptions = ref<{ label: string; value: number }[]>([]);

/* eslint-disable unicorn/no-nested-ternary */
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
    if (changedFields.includes('supplierId')) {
      await handleSupplierChanged(values as Record<string, any>);
    }
    if (changedFields.includes('sourceInboundId')) {
      applySourceInboundFilter(Number(values.sourceInboundId || 0));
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

async function handleSupplierChanged(values: Record<string, any>) {
  if (formType.value === 'detail' || !values.supplierId) {
    availableLines.value = [];
    sourceInboundOptions.value = [];
    formApi.updateSchema([
      {
        fieldName: 'sourceInboundId',
        componentProps: { options: [] },
      },
    ]);
    formApi.setValues({ sourceInboundId: undefined });
    return;
  }
  const available = await getAvailableInboundLinesBySupplier(
    Number(values.supplierId),
    values.id,
  );
  availableLines.value = available ?? [];
  sourceInboundOptions.value = [
    ...new Map(
      availableLines.value.map((line) => [
        line.inboundId,
        {
          label: `${line.inboundOrderNumber || '-'} | ${line.inboundOrderDate || '-'}`,
          value: Number(line.inboundId),
        },
      ]),
    ).values(),
  ];
  formApi.updateSchema([
    {
      fieldName: 'sourceInboundId',
      componentProps: { options: sourceInboundOptions.value },
    },
  ]);
  formApi.setValues({ sourceInboundId: undefined });
  applySourceInboundFilter(0);
}

function applySourceInboundFilter(sourceInboundId: number) {
  const filtered =
    sourceInboundId > 0
      ? availableLines.value.filter(
          (line) => Number(line.inboundId) === sourceInboundId,
        )
      : availableLines.value;
  const nextLines: SalesPurchaseReturnApi.PurchaseReturnLine[] = filtered.map(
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
      unitId: line.unitId,
      unitPrice: Number(line.unitPrice || 0),
      totalPrice: Number(
        (line.availableQuantity || 0) * Number(line.unitPrice || 0),
      ),
    }),
  );
  formData.value = {
    ...(formData.value || ({} as SalesPurchaseReturnApi.PurchaseReturn)),
    lines: nextLines,
  };
  handleUpdateLines(nextLines);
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
      return;
    }
    const data = modalApi.getData<{ id?: number; type: string }>();
    formType.value = data.type;
    formApi.setDisabled(formType.value === 'detail');
    if (!data.id) {
      const today = getCurrentOrderDate();
      await formApi.setValues({ orderDate: today });
      await regenerateOrderNo(today);
      formApi.updateSchema([
        {
          fieldName: 'sourceInboundId',
          componentProps: { options: [] },
        },
      ]);
      return;
    }
    modalApi.lock();
    try {
      formData.value = await getPurchaseReturn(data.id);
      await formApi.setValues(formData.value);
      await handleSupplierChanged(formData.value as Record<string, any>);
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
  </Modal>
</template>

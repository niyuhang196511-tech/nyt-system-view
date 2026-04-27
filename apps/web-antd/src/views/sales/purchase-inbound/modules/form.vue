<script lang="ts" setup>
import type { SalesPurchaseInboundApi } from '#/api/sales/purchase-inbound';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPurchaseInbound,
  generatePurchaseInboundNumber,
  getPurchaseInbound,
  updatePurchaseInbound,
} from '#/api/sales/purchase-inbound';
import { $t } from '#/locales';

import { fetchOrderPrefixes } from '../../composables/useOrderNumber';
import { useFormSchema } from '../data';
import PurchaseInboundItemForm from './item-form.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesPurchaseInboundApi.PurchaseInbound>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof PurchaseInboundItemForm>>();

/* eslint-disable unicorn/no-nested-ternary */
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
  wrapperClass: 'grid-cols-3',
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

async function regenerateOrderNo(orderDate: string) {
  const prefixes = await fetchOrderPrefixes();
  const found = prefixes.find((p) => p.orderType === 'PURCHASE_INBOUND');
  if (!found) {
    message.warning('未配置采购入库前缀');
    return;
  }
  const no = await generatePurchaseInboundNumber(found.prefixCode, orderDate);
  formApi.setValues({ orderNo: no });
}

const handleUpdateLines = (
  lines: SalesPurchaseInboundApi.PurchaseInboundLine[],
) => {
  if (formData.value) {
    formData.value.lines = lines;
  } else {
    formData.value = { lines } as SalesPurchaseInboundApi.PurchaseInbound;
  }
  const totalAmount = lines.reduce(
    (s, l) => s + (l.quantity || 0) * (l.unitPrice || 0),
    0,
  );
  formApi.setValues({ lines, totalAmount });
};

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
    data.lines = formData.value?.lines ?? [];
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
      return;
    }
    const data = modalApi.getData<{ id?: number; type: string }>();
    formType.value = data.type;
    formApi.setDisabled(formType.value === 'detail');
    if (!data.id) {
      const today = new Date().toISOString().slice(0, 10);
      await formApi.setValues({ orderDate: today });
      await regenerateOrderNo(today);
      return;
    }
    modalApi.lock();
    try {
      formData.value = await getPurchaseInbound(data.id);
      await formApi.setValues(formData.value);
    } finally {
      modalApi.unlock();
    }
  },
});
</script>

<template>
  <Modal
    :title="getTitle"
    class="w-3/4"
    :show-confirm-button="formType !== 'detail'"
  >
    <Form class="mx-3">
      <template #lines>
        <PurchaseInboundItemForm
          ref="itemFormRef"
          :lines="formData?.lines ?? []"
          :disabled="formType === 'detail'"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
  </Modal>
</template>

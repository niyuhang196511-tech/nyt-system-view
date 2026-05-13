<script lang="ts" setup>
import type { SalesPurchaseInboundApi } from '#/api/sales/purchase-inbound';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPurchaseInbound,
  getAvailableSalesDeliveriesBySupplier,
  getPurchaseInbound,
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

const emit = defineEmits(['success']);
const formData = ref<SalesPurchaseInboundApi.PurchaseInbound>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof PurchaseInboundItemForm>>();

const router = useRouter();
const sourceDeliveryOptions = ref<{ label: string; value: number }[]>([]);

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
    if (changedFields.includes('sourceType')) {
      if (Number(values.sourceType) === 1) {
        formApi.setValues({
          sourceSaleDeliveryId: undefined,
          saleDeliveryId: undefined,
        });
      }
      await reloadSourceDeliveryOptions(values as Record<string, any>);
    }
    if (changedFields.includes('supplierId')) {
      await reloadSourceDeliveryOptions(values as Record<string, any>);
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

async function reloadSourceDeliveryOptions(values: Record<string, any>) {
  sourceDeliveryOptions.value = [];
  if (!values.supplierId || Number(values.sourceType) !== 2) {
    formApi.updateSchema([
      {
        fieldName: 'sourceSaleDeliveryId',
        componentProps: { options: [] },
      },
    ]);
    return;
  }
  const list = await getAvailableSalesDeliveriesBySupplier(
    Number(values.supplierId),
  );
  sourceDeliveryOptions.value = (list ?? []).map((item) => ({
    label: `${item.orderNumber || '-'} | ${item.orderDate || '-'} | ${item.customerName || '-'}`,
    value: Number(item.id),
  }));
  formApi.updateSchema([
    {
      fieldName: 'sourceSaleDeliveryId',
      componentProps: { options: sourceDeliveryOptions.value },
    },
  ]);
  const current = Number(
    values.sourceSaleDeliveryId || values.saleDeliveryId || 0,
  );
  if (
    current > 0 &&
    !sourceDeliveryOptions.value.some((item) => item.value === current)
  ) {
    formApi.setValues({
      sourceSaleDeliveryId: undefined,
      saleDeliveryId: undefined,
    });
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
    data.sourceType = Number(data.sourceType || 1);
    if (data.sourceType === 2) {
      data.sourceSaleDeliveryId =
        data.sourceSaleDeliveryId ?? data.saleDeliveryId;
      data.saleDeliveryId = data.sourceSaleDeliveryId;
      if (!data.sourceSaleDeliveryId) {
        message.warning('请选择来源销货单');
        modalApi.unlock();
        return;
      }
    } else {
      data.sourceSaleDeliveryId = undefined;
      data.saleDeliveryId = undefined;
    }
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
      const today = getCurrentOrderDate();
      await formApi.setValues({ orderDate: today, sourceType: 1 });
      await regenerateOrderNo(today);
      await reloadSourceDeliveryOptions({
        sourceType: 1,
      });
      return;
    }
    modalApi.lock();
    try {
      formData.value = await getPurchaseInbound(data.id);
      if (formData.value && !formData.value.sourceType) {
        formData.value.sourceType = 1;
      }
      await formApi.setValues(formData.value);
      await reloadSourceDeliveryOptions(formData.value as Record<string, any>);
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

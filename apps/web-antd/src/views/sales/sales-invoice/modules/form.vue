<script lang="ts" setup>
import type { SalesSalesInvoiceApi } from '#/api/sales/sales-invoice';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createSalesInvoice,
  getAvailableSourceLines,
  getSalesInvoice,
  updateSalesInvoice,
} from '#/api/sales/sales-invoice';
import { getAvailableSalesDeliveriesBySupplier } from '#/api/sales/purchase-inbound';
import { $t } from '#/locales';

import {
  getCurrentOrderDate,
  initOrderNumber,
  SALES_ORDER_TYPE,
} from '../../composables/useOrderNumber';
import { useFormSchema } from '../data';
import SalesInvoiceItemForm from './item-form.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesSalesInvoiceApi.SalesInvoice>();
const formType = ref('');
const itemFormRef = ref<InstanceType<typeof SalesInvoiceItemForm>>();

const router = useRouter();

/* eslint-disable unicorn/no-nested-ternary */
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
    if (changedFields.includes('customerId')) {
      await reloadSourceDeliveryOptions(values as Record<string, any>);
    }
    if (changedFields.includes('sourceSaleDeliveryId')) {
      await importSourceLines(values as Record<string, any>);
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

async function reloadSourceDeliveryOptions(values: Record<string, any>) {
  if (!values.customerId) {
    formApi.updateSchema([{ fieldName: 'sourceSaleDeliveryId', componentProps: { options: [] } }]);
    return;
  }
  const list = await getAvailableSalesDeliveriesBySupplier(Number(values.customerId));
  formApi.updateSchema([
    {
      fieldName: 'sourceSaleDeliveryId',
      componentProps: {
        options: (list ?? []).map((item) => ({
          label: `${item.orderNumber || '-'} | ${item.orderDate || '-'}`,
          value: Number(item.id),
        })),
      },
    },
  ]);
}

async function importSourceLines(values: Record<string, any>) {
  const sourceSaleDeliveryId = Number(values.sourceSaleDeliveryId || 0);
  if (!sourceSaleDeliveryId) {
    return;
  }
  const lines = (await getAvailableSourceLines(
    'SALES_DELIVERY',
    sourceSaleDeliveryId,
  )) as any[];
  const imported = (lines ?? []).map((line, index) => ({
    seq: index + 1,
    sourceLineId: line.id,
    deliveryLineId: line.id,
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
  })) as SalesSalesInvoiceApi.SalesInvoiceLine[];
  handleUpdateLines(imported);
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
      return;
    }
    const data = modalApi.getData<{ id?: number; type: string }>();
    formType.value = data.type;
    formApi.setDisabled(formType.value === 'detail');
    if (!data.id) {
      const today = getCurrentOrderDate();
      await formApi.setValues({ orderDate: today });
      await regenerateOrderNo(today);
      return;
    }
    modalApi.lock();
    try {
      formData.value = await getSalesInvoice(data.id);
      formData.value.sourceSaleDeliveryId =
        formData.value.sourceSalesDeliveryIds?.[0];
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
        <SalesInvoiceItemForm
          ref="itemFormRef"
          :lines="formData?.lines ?? []"
          :disabled="formType === 'detail'"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
  </Modal>
</template>

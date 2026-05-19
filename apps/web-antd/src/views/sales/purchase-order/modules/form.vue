<script lang="ts" setup>
import type { SalesPurchaseOrderApi } from '#/api/sales/purchase-order';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

import { useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPurchaseOrder,
  getPurchaseOrder,
  getPurchaseOrderAdjacent,
  updatePurchaseOrder,
} from '#/api/sales/purchase-order';
import { $t } from '#/locales';

import {
  getCurrentOrderDate,
  initOrderNumber,
  SALES_ORDER_TYPE,
} from '../../composables/useOrderNumber';
import { useFormSchema } from '../data';
import PurchaseOrderItemForm from './item-form.vue';

const emit = defineEmits(['success']);
const formData = ref<SalesPurchaseOrderApi.PurchaseOrder>();
const formType = ref('');
const currentSupplierId = ref<number>();
const itemFormRef = ref<InstanceType<typeof PurchaseOrderItemForm>>();
const originalLineIds = ref<number[]>([]);
const searchValues = ref<Record<string, any>>({});
const adjacent = ref<{ nextId?: number; previousId?: number }>({});

const router = useRouter();

/* eslint-disable unicorn/no-nested-ternary */
const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['采购订单'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['采购订单'])
      : '采购订单详情',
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
      currentSupplierId.value = values.supplierId;
    }
  },
});

/** 缺少采购订单前缀时关闭弹窗并跳转前缀配置页。 */
async function handleMissingPrefix() {
  await modalApi.close();
  try {
    await router.push('/company/order-prefix');
  } catch {
    message.warning('未配置订单前缀，请先完成前缀配置');
  }
}
/**
 * 按订单日期重新生成采购订单编号。
 */
async function regenerateOrderNo(orderDate: string) {
  await initOrderNumber({
    orderType: SALES_ORDER_TYPE.PURCHASE_ORDER,
    orderDate,
    setOrderNo: (no) => formApi.setValues({ orderNumber: no }),
    onMissingPrefix: handleMissingPrefix,
    missingPrefixMessage: '未配置采购订单前缀',
    generationFailedMessage: '采购订单编号生成失败，请稍后重试',
  });
}

/**
 * 接收子表更新并回写总金额。
 */
const handleUpdateLines = (
  lines: SalesPurchaseOrderApi.PurchaseOrderLine[],
) => {
  if (formData.value) {
    formData.value.lines = lines;
  } else {
    formData.value = { lines } as SalesPurchaseOrderApi.PurchaseOrder;
  }
  const totalAmount = lines.reduce((s, l) => s + (l.totalPrice || 0), 0);
  formApi.setValues({ lines, totalAmount });
};

async function loadDetail(id: number) {
  formData.value = await getPurchaseOrder(id);
  originalLineIds.value = (formData.value.lines ?? [])
    .map((line) => line.id)
    .filter((lineId): lineId is number => typeof lineId === 'number');
  currentSupplierId.value = formData.value?.supplierId;
  await formApi.setValues(formData.value);
  if (formType.value === 'detail') {
    adjacent.value = await getPurchaseOrderAdjacent(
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

/**
 * 采购订单弹窗生命周期与提交处理。
 */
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
      (await formApi.getValues()) as SalesPurchaseOrderApi.PurchaseOrder;
    data.lines = (formData.value?.lines ?? []).map((line) => {
      const normalizedId =
        typeof line.id === 'number' && originalLineIds.value.includes(line.id)
          ? line.id
          : undefined;
      return {
        ...line,
        id: normalizedId,
      };
    });
    try {
      await (formType.value === 'create'
        ? createPurchaseOrder(data)
        : updatePurchaseOrder(data));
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
      originalLineIds.value = [];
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
      // 新增时自动生成订单编号
      const today = getCurrentOrderDate();
      await formApi.setValues({ orderDate: today });
      currentSupplierId.value = undefined;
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
    <Form class="mx-3">
      <template #lines>
        <PurchaseOrderItemForm
          ref="itemFormRef"
          :lines="formData?.lines ?? []"
          :supplier-id="currentSupplierId"
          :disabled="formType === 'detail'"
          @update:lines="handleUpdateLines"
        />
      </template>
    </Form>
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

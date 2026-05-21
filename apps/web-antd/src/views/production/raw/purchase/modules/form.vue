<script lang="ts" setup>
import type { ProductionRawPurchaseApi } from '#/api/production/raw-purchase';

import { computed } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createPurchasePlan,
  getPurchasePlan,
  updatePurchasePlan,
} from '#/api/production/raw-purchase';

import { useFormSchema } from '../data';

const emit = defineEmits(['success']);

const modalTitle = computed(() =>
  modalApi.getData<{ type: string }>()?.type === 'create'
    ? '新增采购计划'
    : '编辑采购计划',
);

const [Form, formApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 100 },
  wrapperClass: 'grid-cols-2',
  layout: 'vertical',
  schema: useFormSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid, values } = await formApi.validate();
    if (!valid) return;
    const { type, id } = modalApi.getData<{ id?: number; type: string }>();
    modalApi.lock();
    try {
      if (type === 'create') {
        await createPurchasePlan(
          values as ProductionRawPurchaseApi.PurchasePlan,
        );
        message.success('创建成功');
      } else {
        await updatePurchasePlan({
          id,
          ...values,
        } as ProductionRawPurchaseApi.PurchasePlan);
        message.success('更新成功');
      }
      await modalApi.close();
      emit('success');
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      formApi.resetForm();
      return;
    }
    const { type, id } = modalApi.getData<{ id?: number; type: string }>();
    if (type === 'edit' && id) {
      modalApi.lock();
      try {
        const data = await getPurchasePlan(id);
        await formApi.setValues(data);
      } finally {
        modalApi.unlock();
      }
    }
  },
});
</script>

<template>
  <Modal :title="modalTitle">
    <Form class="mx-3" />
  </Modal>
</template>

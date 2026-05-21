<script lang="ts" setup>
import type { ProductionRawPurchaseApi } from '#/api/production/raw-purchase';

import { computed } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { createInbound, getInbound } from '#/api/production/raw-purchase';

import { useFormSchema } from '../data';

const emit = defineEmits(['success']);

const modalTitle = computed(() =>
  modalApi.getData<{ type: string }>()?.type === 'create'
    ? '新增入库单'
    : '查看入库单',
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
        await createInbound(values as ProductionRawPurchaseApi.Inbound);
        message.success('创建成功');
      } else {
        // Inbound update not exposed directly; show message
        message.warning('入库单审核后不可修改');
      }
      void id;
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
        const data = await getInbound(id);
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

<script lang="ts" setup>
import type { ProductionRawSupplierApi } from '#/api/production/raw-supplier';

import { computed } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createRawSupplier,
  getRawSupplier,
  updateRawSupplier,
} from '#/api/production/raw-supplier';

import { useFormSchema } from '../data';

const emit = defineEmits(['success']);

const formType = computed(
  () => modalApi.getData<{ type: string }>()?.type ?? 'create',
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
        await createRawSupplier(values as ProductionRawSupplierApi.RawSupplier);
        message.success('创建成功');
      } else {
        await updateRawSupplier({
          id,
          ...values,
        } as ProductionRawSupplierApi.RawSupplier);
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
        const data = await getRawSupplier(id);
        await formApi.setValues(data);
      } finally {
        modalApi.unlock();
      }
    }
  },
});
</script>

<template>
  <Modal
    :title="formType === 'create' ? '新增原材料供应商' : '编辑原材料供应商'"
  >
    <Form class="mx-3" />
  </Modal>
</template>

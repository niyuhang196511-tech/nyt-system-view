<script lang="ts" setup>
import type { ProductSamplingApi } from '#/api/production/quality/product-sampling';

import { computed } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createProductSampling,
  getProductSampling,
} from '#/api/production/quality/product-sampling';

import { useFormSchema } from '../data';

const emit = defineEmits(['success']);

const modalTitle = computed(() =>
  modalApi.getData<{ type: string }>()?.type === 'create'
    ? '新增抽样记录'
    : '抽样记录详情',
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
    const { type } = modalApi.getData<{ type: string }>();
    if (type === 'detail') {
      modalApi.close();
      return;
    }
    const { valid, values } = await formApi.validate();
    if (!valid) return;
    modalApi.lock();
    try {
      await createProductSampling(
        values as ProductSamplingApi.ProductSampling,
      );
      message.success('创建成功');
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
    if ((type === 'edit' || type === 'detail') && id) {
      modalApi.lock();
      try {
        const data = await getProductSampling(id);
        await formApi.setValues(data);
        if (type === 'detail') formApi.setDisabled(true);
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

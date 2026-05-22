<script lang="ts" setup>
import type { ProductCompanyTypeApi } from '#/api/product/company-type';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createCompanyProductType,
  getCompanyProductType,
  updateCompanyProductType,
} from '#/api/product/company-type';
import { $t } from '#/locales';

import { useFormSchema } from '../data';

const emit = defineEmits(['success']);
const formType = ref('create');

const getTitle = computed(() =>
  formType.value === 'create'
    ? '新增当前公司产品类型'
    : formType.value === 'edit'
      ? '编辑当前公司产品类型'
      : '当前公司产品类型详情',
);

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: { class: 'w-full' },
    labelWidth: 120,
  },
  layout: 'vertical',
  schema: useFormSchema(formType.value),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    modalApi.lock();
    try {
      const data =
        (await formApi.getValues()) as ProductCompanyTypeApi.CompanyProductType;
      await (formType.value === 'create'
        ? createCompanyProductType(data)
        : updateCompanyProductType(data));
      await modalApi.close();
      emit('success');
      message.success($t('ui.actionMessage.operationSuccess'));
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      await formApi.resetForm();
      return;
    }
    const data = modalApi.getData<{ id?: number; type: string }>();
    formType.value = data.type;
    formApi.setDisabled(formType.value === 'detail');
    formApi.updateSchema(useFormSchema(formType.value));
    if (!data.id) {
      return;
    }
    modalApi.lock();
    try {
      await formApi.setValues(await getCompanyProductType(data.id));
    } finally {
      modalApi.unlock();
    }
  },
});
</script>

<template>
  <Modal :title="getTitle" class="w-[560px]" :show-confirm-button="formType !== 'detail'">
    <Form class="mx-3" />
  </Modal>
</template>

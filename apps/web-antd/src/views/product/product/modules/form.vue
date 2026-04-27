<script lang="ts" setup>
import type { ProductApi } from '#/api/product/product';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createProduct,
  getProduct,
  updateProduct,
} from '#/api/product/product';
import { $t } from '#/locales';

import { useFormSchema } from '../data';
import RegistrationList from './registration-list.vue';

const emit = defineEmits(['success']);
const formType = ref('');
const registrationListRef = ref<InstanceType<typeof RegistrationList>>();
const registrations = ref<ProductApi.ProductRegistration[]>([]);

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['产品'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['产品'])
      : '产品详情',
);

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: { class: 'w-full' },
    labelWidth: 120,
  },
  wrapperClass: 'grid-cols-3',
  layout: 'vertical',
  schema: useFormSchema(formType.value),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;

    const regListInstance = Array.isArray(registrationListRef.value)
      ? registrationListRef.value[0]
      : registrationListRef.value;
    if (regListInstance) {
      try {
        regListInstance.validate();
      } catch (error: any) {
        message.error(error.message || '注册证信息验证失败');
        return;
      }
    }

    modalApi.lock();
    const data = (await formApi.getValues()) as ProductApi.Product;
    data.registrations = regListInstance
      ? regListInstance.getData()
      : registrations.value;
    try {
      await (formType.value === 'create'
        ? createProduct(data)
        : updateProduct(data));
      await modalApi.close();
      emit('success');
      message.success($t('ui.actionMessage.operationSuccess'));
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      registrations.value = [];
      return;
    }
    const data = modalApi.getData<{ id?: number; type: string }>();
    formType.value = data.type;
    formApi.setDisabled(formType.value === 'detail');
    formApi.updateSchema(useFormSchema(formType.value));
    if (!data?.id) return;
    modalApi.lock();
    try {
      const detail = await getProduct(data.id);
      await formApi.setValues(detail);
      registrations.value = detail.registrations ?? [];
    } finally {
      modalApi.unlock();
    }
  },
});
</script>

<template>
  <Modal
    :title="getTitle"
    class="w-4/5"
    :show-confirm-button="formType !== 'detail'"
  >
    <Form class="mx-3" />
    <div class="mx-3 mb-4">
      <div class="mb-2 font-medium">注册证列表</div>
      <RegistrationList
        ref="registrationListRef"
        :items="registrations"
        :disabled="formType === 'detail'"
        @update:items="(val) => (registrations = val)"
      />
    </div>
  </Modal>
</template>

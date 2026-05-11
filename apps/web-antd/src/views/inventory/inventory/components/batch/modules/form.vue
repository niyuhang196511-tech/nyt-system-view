<script lang="ts" setup>
import type { ProductModelApi } from '#/api/product/model';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createProductModel,
  getProductModel,
  updateProductModel,
} from '#/api/product/model';
import { $t } from '#/locales';

import { useFormSchema } from '../data';
import UnitForm from './unit-form.vue';

const emit = defineEmits(['success']);
const formType = ref('');
const unitFormRef = ref<InstanceType<typeof UnitForm>>();
const units = ref<ProductModelApi.ProductModelUnit[]>([]);

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['产品型号'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['产品型号'])
      : '产品型号详情',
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

    const unitInstance = Array.isArray(unitFormRef.value)
      ? unitFormRef.value[0]
      : unitFormRef.value;
    if (unitInstance) {
      try {
        unitInstance.validate();
      } catch (error: any) {
        message.error(error.message || '单位信息验证失败');
        return;
      }
    }

    modalApi.lock();
    const data = (await formApi.getValues()) as ProductModelApi.ProductModel;
    data.units = unitInstance ? unitInstance.getData() : units.value;
    data.units = data.units?.map((unit) => ({
      ...unit,
      isDefault: unit.isDefault ? 1 : 0,
    }));
    try {
      await (formType.value === 'create'
        ? createProductModel(data)
        : updateProductModel(data));
      await modalApi.close();
      emit('success');
      message.success($t('ui.actionMessage.operationSuccess'));
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      units.value = [];
      return;
    }
    const data = modalApi.getData<{
      id?: number;
      productId?: number;
      type: string;
    }>();
    formType.value = data.type;
    formApi.setDisabled(formType.value === 'detail');
    formApi.updateSchema(useFormSchema(formType.value));
    if (!data?.id) {
      formApi.setValues({ productId: data.productId });
      return;
    }
    modalApi.lock();
    try {
      const detail = await getProductModel(data.id);
      await formApi.setValues(detail);
      units.value = (detail.units ?? []).map((unit) => ({
        ...unit,
        isDefault: !!unit.isDefault,
      }));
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
      <div class="mb-2 font-medium">单位换算列表</div>
      <UnitForm
        ref="unitFormRef"
        :items="units"
        :disabled="formType === 'detail'"
        @update:items="(val) => (units = val)"
      />
    </div>
  </Modal>
</template>

<script lang="ts" setup>
import type { SystemAreaApi } from '#/api/system/area';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { createArea, getAreaTree, updateArea } from '#/api/system/area';
import { $t } from '#/locales';

const emit = defineEmits(['success']);
const formData = ref<SystemAreaApi.Area>();
const getTitle = computed(() => (formData.value?.id ? '编辑地区' : '新增地区'));

const [Form, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
    formItemClass: 'col-span-2',
    labelWidth: 90,
  },
  layout: 'horizontal',
  schema: [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'name',
      label: '地区名称',
      rules: 'required',
      component: 'Input',
      componentProps: { placeholder: '请输入地区名称' },
    },
    {
      fieldName: 'code',
      label: '地区编码',
      rules: 'required',
      component: 'Input',
      componentProps: { placeholder: '请输入地区编码' },
    },
    {
      fieldName: 'parentId',
      label: '上级地区',
      component: 'ApiTreeSelect',
      componentProps: {
        api: getAreaTree,
        allowClear: true,
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        placeholder: '不选则为省级地区',
      },
    },
    {
      fieldName: 'sort',
      label: '排序',
      rules: 'required',
      component: 'InputNumber',
      defaultValue: 0,
      componentProps: { min: 0, class: 'w-full' },
    },
    {
      fieldName: 'status',
      label: '状态',
      rules: 'required',
      component: 'RadioGroup',
      defaultValue: 1,
      componentProps: {
        optionType: 'button',
        buttonStyle: 'solid',
        options: [
          { label: '启用', value: 1 },
          { label: '禁用', value: 0 },
        ],
      },
    },
  ],
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    modalApi.lock();
    const data = (await formApi.getValues()) as SystemAreaApi.Area;
    try {
      await (data.id ? updateArea(data) : createArea(data));
      await modalApi.close();
      emit('success');
      message.success($t('ui.actionMessage.operationSuccess'));
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen) {
    if (!isOpen) {
      formData.value = undefined;
      await formApi.resetForm();
      return;
    }
    const data = modalApi.getData<SystemAreaApi.Area>();
    formData.value = data;
    await formApi.setValues({
      sort: 0,
      status: 1,
      ...(data ?? {}),
    });
  },
});
</script>

<template>
  <Modal :title="getTitle">
    <Form class="mx-4" />
  </Modal>
</template>

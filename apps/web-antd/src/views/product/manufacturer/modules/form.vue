<script lang="ts" setup>
import type { ManufacturerApi } from '#/api/product/manufacturer';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  createManufacturer,
  getManufacturer,
  updateManufacturer,
} from '#/api/product/manufacturer';
import { $t } from '#/locales';

import { useFormSchema } from '../data';
import LicenseList from './license-list.vue';
import RecordList from './record-list.vue';

const emit = defineEmits(['success']);
const formType = ref('');
const licenseListRef = ref<InstanceType<typeof LicenseList>>();
const recordListRef = ref<InstanceType<typeof RecordList>>();
const licenses = ref<ManufacturerApi.ManufacturerLicense[]>([]);
const records = ref<ManufacturerApi.ManufacturerRecord[]>([]);

const getTitle = computed(() =>
  formType.value === 'create'
    ? $t('ui.actionTitle.create', ['供应商'])
    : formType.value === 'edit'
      ? $t('ui.actionTitle.edit', ['供应商'])
      : '供应商详情',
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

    const licInstance = Array.isArray(licenseListRef.value)
      ? licenseListRef.value[0]
      : licenseListRef.value;
    const recordInstance = Array.isArray(recordListRef.value)
      ? recordListRef.value[0]
      : recordListRef.value;
    if (licInstance) {
      try {
        licInstance.validate();
      } catch (error: any) {
        message.error(error.message || '许可证信息验证失败');
        return;
      }
    }
    if (recordInstance) {
      try {
        recordInstance.validate();
      } catch (error: any) {
        message.error(error.message || '生产备案信息验证失败');
        return;
      }
    }

    modalApi.lock();
    const data = (await formApi.getValues()) as ManufacturerApi.Manufacturer;
    if (data.businessLicenseUrl && Array.isArray(data.businessLicenseUrl)) {
      data.businessLicenseUrl =
        (data.businessLicenseUrl as string[]).length > 0
          ? (data.businessLicenseUrl as string[])[0]
          : '';
    }
    data.licenses = licInstance ? licInstance.getData() : licenses.value;
    data.records = recordInstance ? recordInstance.getData() : records.value;
    try {
      await (formType.value === 'create'
        ? createManufacturer(data)
        : updateManufacturer(data));
      await modalApi.close();
      emit('success');
      message.success($t('ui.actionMessage.operationSuccess'));
    } finally {
      modalApi.unlock();
    }
  },
  async onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      licenses.value = [];
      records.value = [];
      return;
    }
    const data = modalApi.getData<{ id?: number; type: string }>();
    formType.value = data.type;
    formApi.setDisabled(formType.value === 'detail');
    formApi.updateSchema(useFormSchema(formType.value));
    if (!data?.id) return;
    modalApi.lock();
    try {
      const detail = await getManufacturer(data.id);
      await formApi.setValues(detail);
      licenses.value = detail.licenses ?? [];
      records.value = detail.records ?? [];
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
      <div class="mb-2 font-medium">许可证列表</div>
      <LicenseList
        ref="licenseListRef"
        :items="licenses"
        :disabled="formType === 'detail'"
        @update:items="(val) => (licenses = val)"
      />
    </div>
    <div class="mx-3 mb-4">
      <div class="mb-2 font-medium">备案列表</div>
      <RecordList
        ref="recordListRef"
        :items="records"
        :disabled="formType === 'detail'"
        @update:items="(val) => (records = val)"
      />
    </div>
  </Modal>
</template>

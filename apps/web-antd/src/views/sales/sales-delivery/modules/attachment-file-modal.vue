<script lang="ts" setup>
import type { SalesSalesDeliveryApi } from '#/api/sales/sales-delivery';

import { computed, ref, watch } from 'vue';

import { downloadFileFromBlobPart } from '@vben/utils';

import {
  Button,
  Checkbox,
  Empty,
  message,
  Modal,
  Spin,
  Tag,
} from 'ant-design-vue';

import {
  getSalesDeliveryAttachmentFiles,
  mergeSalesDeliveryAttachmentFiles,
} from '#/api/sales/sales-delivery';

const props = withDefaults(
  defineProps<{
    deliveryId?: number;
    open?: boolean;
  }>(),
  { deliveryId: undefined, open: false },
);

const emit = defineEmits<{
  'update:open': [open: boolean];
}>();

const attachmentTypeOptions = [
  { label: '医疗器械注册证', value: 'registration' },
  { label: '出厂检验报告', value: 'inspectionReport' },
  { label: '报关单', value: 'customsDeclaration' },
  { label: '商检报告', value: 'commodityInspection' },
];

const loading = ref(false);
const merging = ref(false);
const files = ref<SalesSalesDeliveryApi.AttachmentFile[]>([]);
const selectedTypes = ref<string[]>([]);

const typeOptions = computed(() => {
  return attachmentTypeOptions.map((option) => {
    const typedFiles = files.value.filter(
      (file) => file.fileType === option.value,
    );
    const convertibleCount = typedFiles.filter(
      (file) => file.convertible,
    ).length;
    const label =
      typedFiles.length === 0
        ? `${option.label}（0）`
        : `${option.label}（${convertibleCount}/${typedFiles.length}）`;
    return { ...option, label };
  });
});

const groupedFiles = computed(() =>
  attachmentTypeOptions.map((option) => ({
    ...option,
    files: files.value.filter((file) => file.fileType === option.value),
  })),
);

const selectedFiles = computed(() =>
  files.value.filter((file) => selectedTypes.value.includes(file.fileType)),
);

const uniqueSelectedFileCount = computed(
  () => new Set(selectedFiles.value.map((file) => file.fileUrl)).size,
);

const selectedConvertibleFileCount = computed(
  () =>
    new Set(
      selectedFiles.value
        .filter((file) => file.convertible)
        .map((file) => file.fileUrl),
    ).size,
);

const selectedSummary = computed(() => {
  if (selectedTypes.value.length === 0) {
    return '请选择需要合并的随货文件类型';
  }
  return `已选择 ${selectedTypes.value.length} 类，去重后 ${uniqueSelectedFileCount.value} 个文件，可合并 ${selectedConvertibleFileCount.value} 个`;
});

function getFileTagText(file: SalesSalesDeliveryApi.AttachmentFile) {
  if (file.pdf) {
    return 'PDF';
  }
  return file.fileExtension ? '可转 PDF' : '待识别';
}

async function loadFiles() {
  if (!props.deliveryId) return;
  loading.value = true;
  try {
    files.value = await getSalesDeliveryAttachmentFiles(props.deliveryId);
    selectedTypes.value = attachmentTypeOptions
      .filter((option) =>
        files.value.some(
          (file) => file.fileType === option.value && file.convertible,
        ),
      )
      .map((option) => option.value);
  } finally {
    loading.value = false;
  }
}

function close() {
  emit('update:open', false);
}

async function handleMerge() {
  if (!props.deliveryId || selectedTypes.value.length === 0) {
    message.warning('请选择随货文件类型');
    return;
  }
  if (uniqueSelectedFileCount.value === 0) {
    message.warning('所选随货文件类型下暂无文件');
    return;
  }
  merging.value = true;
  try {
    const data = await mergeSalesDeliveryAttachmentFiles(
      props.deliveryId,
      selectedTypes.value,
    );
    downloadFileFromBlobPart({ fileName: '随货文件.pdf', source: data });
    close();
  } finally {
    merging.value = false;
  }
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      void loadFiles();
    } else {
      files.value = [];
      selectedTypes.value = [];
    }
  },
);
</script>

<template>
  <Modal
    :open="open"
    title="打印随货文件"
    width="760px"
    :confirm-loading="merging"
    @cancel="close"
    @ok="handleMerge"
  >
    <Spin :spinning="loading">
      <div class="mb-4">
        <Checkbox.Group v-model:value="selectedTypes" :options="typeOptions" />
        <div class="mt-2 text-xs text-slate-500">{{ selectedSummary }}</div>
      </div>
      <div class="max-h-[420px] overflow-auto rounded border border-slate-200">
        <template v-for="group in groupedFiles" :key="group.value">
          <div class="bg-slate-50 px-3 py-2 text-sm font-medium">
            {{ group.label }}（{{ group.files.length }}）
          </div>
          <div
            v-for="file in group.files"
            :key="`${file.fileType}-${file.fileUrl}`"
            class="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 last:border-b-0"
          >
            <div class="min-w-0">
              <div class="truncate text-sm font-medium">
                {{ file.fileName }}
              </div>
              <div class="truncate text-xs text-slate-500">
                {{ file.sourceName || file.fileUrl }}
              </div>
              <div class="truncate text-xs text-slate-400">
                {{ file.convertMessage }}
              </div>
            </div>
            <Tag :color="file.convertible ? 'green' : 'orange'">
              {{ getFileTagText(file) }}
            </Tag>
          </div>
        </template>
        <Empty v-if="!loading && files.length === 0" />
      </div>
    </Spin>
    <template #footer>
      <Button @click="close">取消</Button>
      <Button type="primary" :loading="merging" @click="handleMerge">
        合并下载
      </Button>
    </template>
  </Modal>
</template>

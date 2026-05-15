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

const loading = ref(false);
const merging = ref(false);
const files = ref<SalesSalesDeliveryApi.AttachmentFile[]>([]);
const selectedTypes = ref<string[]>([]);

const typeOptions = computed(() => {
  const map = new Map<string, string>();
  for (const file of files.value.filter((item) => item.pdf)) {
    map.set(file.fileType, file.fileTypeName);
  }
  return [...map.entries()].map(([value, label]) => ({ label, value }));
});

async function loadFiles() {
  if (!props.deliveryId) return;
  loading.value = true;
  try {
    files.value = await getSalesDeliveryAttachmentFiles(props.deliveryId);
    selectedTypes.value = [
      ...new Set(
        files.value.filter((file) => file.pdf).map((file) => file.fileType),
      ),
    ];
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
      </div>
      <div class="max-h-[420px] overflow-auto rounded border border-slate-200">
        <div
          v-for="file in files"
          :key="`${file.fileType}-${file.fileUrl}`"
          class="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 last:border-b-0"
        >
          <div class="min-w-0">
            <div class="truncate text-sm font-medium">{{ file.fileName }}</div>
            <div class="truncate text-xs text-slate-500">
              {{ file.sourceName || file.fileUrl }}
            </div>
          </div>
          <Tag :color="file.pdf ? 'green' : 'orange'">
            {{ file.pdf ? 'PDF' : '不可合并' }}
          </Tag>
        </div>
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

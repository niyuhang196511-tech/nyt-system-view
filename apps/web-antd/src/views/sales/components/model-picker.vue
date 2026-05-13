<script lang="ts" setup>
import type { ModelPickerItem } from '../composables/useModelSearch';

import { computed, ref, watch } from 'vue';

import {
  Button,
  Input,
  Modal,
  Pagination,
  Popover,
  Spin,
} from 'ant-design-vue';

interface Props {
  disabled?: boolean;
  displayLabel?: string;
  modelValue?: number;
  placeholder?: string;
  quickLoading?: boolean;
  quickOptions?: ModelPickerItem[];
  modalLoading?: boolean;
  modalOptions?: ModelPickerItem[];
  modalTotal?: number;
  modalPageNo?: number;
  modalPageSize?: number;
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  displayLabel: '',
  modelValue: undefined,
  placeholder: '输入产品名称或型号搜索',
  quickLoading: false,
  quickOptions: () => [],
  modalLoading: false,
  modalOptions: () => [],
  modalTotal: 0,
  modalPageNo: 1,
  modalPageSize: 10,
});

const emit = defineEmits<{
  openModal: [keyword: string];
  openQuick: [keyword: string];
  pageChange: [payload: { pageNo: number; pageSize: number }];
  searchModal: [keyword: string];
  searchQuick: [keyword: string];
  select: [item: ModelPickerItem];
  'update:modelValue': [value?: number];
}>();

const keyword = ref('');
const quickOpen = ref(false);
const modalOpen = ref(false);
const modalKeyword = ref('');
const selectedLabel = ref('');
const quickActiveIndex = ref(-1);
const modalActiveIndex = ref(-1);
const quickOpenRequestAt = ref(0);

let blurTimer: null | ReturnType<typeof setTimeout> = null;

const quickOptions = computed(() => props.quickOptions ?? []);
const modalOptions = computed(() => props.modalOptions ?? []);

/**
 * 监听外部 modelValue，保持输入展示与选中值一致。
 */
watch(
  () => props.modelValue,
  (value) => {
    if (!value) {
      selectedLabel.value = '';
      keyword.value = '';
      return;
    }

    const quickMatched = quickOptions.value.find(
      (item) => item.modelId === value,
    );

    const modalMatched = modalOptions.value.find(
      (item) => item.modelId === value,
    );

    const matched = quickMatched ?? modalMatched;

    if (matched) {
      selectedLabel.value = formatSelectedLabel(matched);

      if (!keyword.value) {
        keyword.value = selectedLabel.value;
      }
      return;
    }

    // 编辑/详情回显：候选尚未加载时也展示当前行传入的型号名称
    if (props.displayLabel) {
      selectedLabel.value = props.displayLabel;
      if (!keyword.value) {
        keyword.value = selectedLabel.value;
      }
    }
  },
  { immediate: true },
);

watch(
  () => props.displayLabel,
  (label) => {
    if (!props.modelValue || !label) {
      return;
    }
    if (!selectedLabel.value) {
      selectedLabel.value = label;
    }
    if (!keyword.value) {
      keyword.value = label;
    }
  },
  { immediate: true },
);

/**
 * 清理输入框 blur 延时器，避免重复关闭面板。
 */
function clearBlurTimer() {
  if (!blurTimer) {
    return;
  }

  clearTimeout(blurTimer);
  blurTimer = null;
}

/**
 * 选中后输入框仅展示型号名称。
 */
function formatSelectedLabel(item: ModelPickerItem) {
  return item.modelName || '-';
}

/**
 * 获取当前输入框关键字（优先输入中的值，其次已选中显示文本）。
 */
function getCurrentKeyword() {
  return (keyword.value || selectedLabel.value || '').trim();
}

/**
 * 打开快速候选面板并重置高亮索引。
 */
function showQuickPanel() {
  if (modalOpen.value) {
    return;
  }

  quickOpen.value = true;
  quickActiveIndex.value = quickOptions.value.length > 0 ? 0 : -1;
}

/**
 * 点击输入框时维持候选打开状态，并允许手动刷新默认候选。
 */
function handleInputClick() {
  if (props.disabled || modalOpen.value) {
    return;
  }

  clearBlurTimer();

  if (quickOpen.value) {
    return;
  }

  handleQuickPanelOpen();
}

/**
 * 输入内容变更后执行快速搜索；清空时同步清理型号值。
 */
function handleKeywordChange(normalizedValue = '') {
  keyword.value = normalizedValue;

  const value = normalizedValue.trim();

  if (!value) {
    selectedLabel.value = '';
    quickOpen.value = false;
    emit('searchQuick', '');
    return;
  }

  showQuickPanel();
  emit('searchQuick', value);
}

/**
 * 选择候选项后回填输入框并向父层提交所选型号。
 */
function handleSelect(item: ModelPickerItem) {
  selectedLabel.value = formatSelectedLabel(item);
  keyword.value = selectedLabel.value;

  quickOpen.value = false;
  modalOpen.value = false;

  emit('update:modelValue', item.modelId);
  emit('select', item);
}

/**
 * 设置快速候选高亮索引（键盘/鼠标共用）。
 */
function activateQuick(index: number) {
  if (quickOptions.value.length === 0) {
    quickActiveIndex.value = -1;
    return;
  }

  const max = quickOptions.value.length - 1;

  quickActiveIndex.value = Math.max(0, Math.min(index, max));
}

/**
 * 设置弹窗候选高亮索引。
 */
function activateModal(index: number) {
  if (modalOptions.value.length === 0) {
    modalActiveIndex.value = -1;
    return;
  }

  const max = modalOptions.value.length - 1;

  modalActiveIndex.value = Math.max(0, Math.min(index, max));
}

/**
 * 键盘上下键切换候选、回车选择候选。
 */
function handleQuickKeydown(event: KeyboardEvent) {
  if (!quickOpen.value) {
    return;
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault();

    activateQuick(quickActiveIndex.value < 0 ? 0 : quickActiveIndex.value + 1);

    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();

    activateQuick(quickActiveIndex.value < 0 ? 0 : quickActiveIndex.value - 1);

    return;
  }

  if (event.key === 'Enter') {
    event.preventDefault();

    const target =
      quickActiveIndex.value >= 0
        ? quickOptions.value[quickActiveIndex.value]
        : quickOptions.value[0];

    if (target) {
      handleSelect(target);
    }
  }
}

/**
 * 输入框 blur 后延时关闭，给候选点击留出缓冲时间。
 */
function handleInputBlur() {
  clearBlurTimer();

  blurTimer = setTimeout(() => {
    quickOpen.value = false;
  }, 120);
}

/**
 * 打开分页弹窗搜索面板。
 */
function handleOpenModal() {
  clearBlurTimer();

  modalKeyword.value = keyword.value.trim() || selectedLabel.value.trim();

  quickOpen.value = false;
  modalOpen.value = true;
  modalActiveIndex.value = modalOptions.value.length > 0 ? 0 : -1;

  emit('openModal', modalKeyword.value);
}

/**
 * 执行弹窗搜索。
 */
function handleModalSearch() {
  emit('searchModal', modalKeyword.value.trim());
}

/**
 * 切换弹窗分页。
 */
function handleModalPageChange(pageNo: number, pageSize: number) {
  emit('pageChange', { pageNo, pageSize });
}

/**
 * 关闭弹窗。
 */
function closeModal() {
  modalOpen.value = false;
  quickOpen.value = false;
}

/**
 * 统一处理快速面板打开，避免 focus/click/watch 重复触发。
 */
function handleQuickPanelOpen() {
  if (modalOpen.value) {
    return;
  }

  const now = Date.now();

  if (now - quickOpenRequestAt.value < 120) {
    return;
  }

  quickOpenRequestAt.value = now;

  showQuickPanel();

  emit('openQuick', getCurrentKeyword());
}

watch(
  () => quickOptions.value,
  (list) => {
    if (!quickOpen.value) {
      return;
    }

    quickActiveIndex.value = list.length > 0 ? 0 : -1;
  },
  { deep: true },
);

watch(
  () => modalOptions.value,
  (list) => {
    if (!modalOpen.value) {
      return;
    }

    modalActiveIndex.value = list.length > 0 ? 0 : -1;
  },
  { deep: true },
);
</script>

<template>
  <div class="w-full">
    <Popover
      :open="quickOpen"
      :trigger="[]"
      placement="bottomLeft"
      :overlay-style="{ width: '520px', maxWidth: '92vw' }"
      :overlay-inner-style="{ padding: '0px' }"
    >
      <template #content>
        <div
          class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
          @mousedown.prevent
        >
          <div
            class="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3 py-2"
          >
            <span class="text-xs font-medium text-slate-500">快速候选</span>

            <button
              class="rounded px-2 py-1 text-xs font-medium text-sky-600 transition-colors hover:bg-sky-50 hover:text-sky-700"
              @click="handleOpenModal"
            >
              更多
            </button>
          </div>

          <div
            class="grid grid-cols-[1.2fr_1fr_1fr] items-center gap-2 border-b border-slate-100 px-3 py-2 text-xs font-medium text-slate-500"
          >
            <div class="truncate">产品名称</div>
            <div class="truncate">型号名称</div>
            <div class="truncate">型号唯一码</div>
          </div>

          <div class="max-h-72 overflow-y-auto">
            <Spin :spinning="quickLoading">
              <div
                v-if="quickOptions.length === 0"
                class="py-10 text-center text-xs text-slate-400"
              >
                暂无可选型号
              </div>

              <div
                v-for="(item, index) in quickOptions"
                :key="item.modelId"
                class="grid cursor-pointer grid-cols-[1.2fr_1fr_1fr] items-center gap-2 border-b border-slate-100 px-3 py-2.5 text-sm transition-colors hover:bg-sky-50"
                :class="quickActiveIndex === index ? 'bg-sky-100/70' : ''"
                @mousedown.prevent
                @click="handleSelect(item)"
                @mouseenter="activateQuick(index)"
              >
                <div class="truncate text-slate-700">
                  {{ item.productName || '-' }}
                </div>

                <div class="truncate font-medium text-slate-800">
                  {{ item.modelName || '-' }}
                </div>

                <div class="truncate text-xs text-slate-500">
                  {{ item.modelCode || '-' }}
                </div>
              </div>
            </Spin>
          </div>
        </div>
      </template>

      <div class="flex items-center gap-2">
        <Input
          :value="keyword || selectedLabel"
          :placeholder="placeholder"
          :disabled="disabled"
          allow-clear
          @click="handleInputClick"
          @blur="handleInputBlur"
          @update:value="handleKeywordChange"
          @keydown="handleQuickKeydown"
        >
          <!-- <template #suffix>
            <Search
              @mousedown.prevent
              @click.stop="handleOpenModal"
              :size="20"
            />
          </template> -->
        </Input>
      </div>
    </Popover>

    <Modal
      v-model:open="modalOpen"
      title="选择产品型号"
      width="860px"
      :footer="null"
      @cancel="closeModal"
    >
      <div class="mb-4 flex gap-2">
        <Input
          v-model:value="modalKeyword"
          class="h-10"
          placeholder="输入产品名称或型号搜索"
          allow-clear
          @press-enter="handleModalSearch"
        />

        <Button
          type="primary"
          class="h-10 rounded-md border-0 bg-sky-600 px-5 shadow-sm hover:bg-sky-700"
          @click="handleModalSearch"
        >
          搜索
        </Button>
      </div>

      <Spin :spinning="modalLoading">
        <div class="overflow-hidden rounded-xl border border-slate-200">
          <div
            class="grid grid-cols-3 items-center gap-2 border-b border-slate-100 bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-slate-500"
          >
            <div class="truncate">产品名称</div>
            <div class="truncate">型号名称</div>
            <div class="truncate">型号唯一码</div>
          </div>

          <div
            v-for="(item, index) in modalOptions"
            :key="item.modelId"
            class="grid cursor-pointer grid-cols-3 items-center gap-2 border-b border-slate-100 px-3 py-2.5 text-center transition-colors hover:bg-slate-50"
            :class="modalActiveIndex === index ? 'bg-sky-50' : ''"
            @click="handleSelect(item)"
            @mouseenter="activateModal(index)"
          >
            <div class="truncate text-sm text-slate-700">
              {{ item.productName || '-' }}
            </div>

            <div class="truncate text-sm font-medium text-slate-800">
              {{ item.modelName || '-' }}
            </div>

            <div class="truncate text-xs text-slate-500">
              {{ item.modelCode || '-' }}
            </div>
          </div>

          <div
            v-if="!modalLoading && modalOptions.length === 0"
            class="py-12 text-center text-xs text-slate-400"
          >
            暂无数据
          </div>
        </div>
      </Spin>

      <div class="mt-4 flex justify-end">
        <Pagination
          :current="modalPageNo"
          :page-size="modalPageSize"
          :total="modalTotal"
          :show-size-changer="true"
          :show-total="(total) => `共 ${total} 条`"
          @change="handleModalPageChange"
        />
      </div>
    </Modal>
  </div>
</template>

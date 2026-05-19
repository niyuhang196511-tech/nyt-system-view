<script lang="ts" setup>
import type {
  ModelPickerItem,
  ProductModelUnit,
} from '../../composables/useModelSearch';

import type { SalesPurchaseOrderApi } from '#/api/sales/purchase-order';

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { InputNumber, message, Select } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';

import ModelPicker from '../../components/model-picker.vue';
import {
  ensurePurchaseOrderModelScope,
  fetchDefaultModelCandidates,
  fetchLatestPurchasePrice,
  fetchProductModelUnits,
  searchModelsByKeyword,
  searchModelsPage,
} from '../../composables/useModelSearch';
import { useFormItemColumns } from '../data';

interface SiteProduct {
  id: number;
  name: string;
}

type LineRow = SalesPurchaseOrderApi.PurchaseOrderLine & {
  modelKeyword?: string;
  modelPageLoading?: boolean;
  modelPageNo?: number;
  modelPageOptions?: ModelPickerItem[];
  modelPageSize?: number;
  modelQuickLoading?: boolean;
  modelQuickOptions?: ModelPickerItem[];
  modelTotal?: number;
  seq?: number;
  unitOptions?: ProductModelUnit[];
};

interface Props {
  lines?: SalesPurchaseOrderApi.PurchaseOrderLine[];
  supplierId?: number;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  lines: () => [],
  supplierId: undefined,
  disabled: false,
});

const emit = defineEmits(['update:lines']);

const tableData = ref<LineRow[]>([]);
const productOptions = ref<SiteProduct[]>([]);
const defaultModelOptions = ref<ModelPickerItem[]>([]);

const SEARCH_DEBOUNCE_MS = 300;
let globalSearchRequestId = 0;
const quickSearchTimers = new Map<number, ReturnType<typeof setTimeout>>();
const modalSearchTimers = new Map<number, ReturnType<typeof setTimeout>>();
const latestQuickRequestId = new Map<number, number>();
const latestModalRequestId = new Map<number, number>();

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useFormItemColumns(),
    columnConfig: { resizable: true },
    customConfig: {
      storage: true,
    },
    data: tableData.value,
    minHeight: 320,
    autoResize: true,
    scrollX: { enabled: true },
    border: true,
    rowConfig: {
      keyField: 'seq',
      isHover: true,
    },
    pagerConfig: { enabled: false },
    toolbarConfig: { enabled: false },
  },
});

/**
 * 发送明细行变更到父组件。
 */
function emitLines() {
  emit('update:lines', [...tableData.value]);
}

function getRowSeq(row: LineRow) {
  return Number(row.seq ?? 0);
}

function createSearchRequestId() {
  globalSearchRequestId += 1;
  return globalSearchRequestId;
}

function clearDebounceTimer(
  timerMap: Map<number, ReturnType<typeof setTimeout>>,
  rowSeq: number,
) {
  const timer = timerMap.get(rowSeq);
  if (!timer) {
    return;
  }
  clearTimeout(timer);
  timerMap.delete(rowSeq);
}

function clearRowSearchRuntime(rowSeq: number) {
  clearDebounceTimer(quickSearchTimers, rowSeq);
  clearDebounceTimer(modalSearchTimers, rowSeq);
  latestQuickRequestId.delete(rowSeq);
  latestModalRequestId.delete(rowSeq);
}

function clearAllSearchRuntime() {
  for (const rowSeq of quickSearchTimers.keys()) {
    clearDebounceTimer(quickSearchTimers, rowSeq);
  }
  for (const rowSeq of modalSearchTimers.keys()) {
    clearDebounceTimer(modalSearchTimers, rowSeq);
  }
  latestQuickRequestId.clear();
  latestModalRequestId.clear();
}

function scheduleRowDebounce(
  timerMap: Map<number, ReturnType<typeof setTimeout>>,
  rowSeq: number,
  callback: () => void,
) {
  clearDebounceTimer(timerMap, rowSeq);
  const timer = setTimeout(() => {
    timerMap.delete(rowSeq);
    callback();
  }, SEARCH_DEBOUNCE_MS);
  timerMap.set(rowSeq, timer);
}

/**
 * 构建采购明细默认行。
 */
function buildDefaultLineRow(
  seq: number,
  quickOptions: ModelPickerItem[] = defaultModelOptions.value,
): LineRow {
  return {
    seq,
    productId: undefined,
    productName: '',
    modelId: undefined as any,
    modelName: '',
    modelCode: '',
    quantity: 1,
    unitId: undefined,
    unitName: undefined,
    unitConversion: 1,
    unitQuantity: 1,
    baseQuantity: 1,
    unitPrice: 0,
    totalPrice: 0,
    modelQuickOptions: [...quickOptions],
    modelPageOptions: [],
    modelQuickLoading: false,
    modelPageLoading: false,
    modelPageNo: 1,
    modelPageSize: 10,
    modelTotal: 0,
    modelKeyword: '',
    unitOptions: [],
  };
}

/**
 * 将一行数据重置为初始状态，仅保留序号。
 */
function resetLineRow(
  row: LineRow,
  quickOptions: ModelPickerItem[] = defaultModelOptions.value,
) {
  Object.assign(row, buildDefaultLineRow(row.seq ?? 1, quickOptions));
}

/**
 * 保障每行的型号搜索状态字段完整。
 */
function ensureRowModelState(row: LineRow) {
  row.modelQuickOptions = row.modelQuickOptions ?? [];
  row.modelPageOptions = row.modelPageOptions ?? [];
  row.modelQuickLoading = row.modelQuickLoading ?? false;
  row.modelPageLoading = row.modelPageLoading ?? false;
  row.modelPageNo = row.modelPageNo ?? 1;
  row.modelPageSize = row.modelPageSize ?? 10;
  row.modelTotal = row.modelTotal ?? 0;
  row.modelKeyword = row.modelKeyword ?? '';
  row.modelCode = row.modelCode ?? '';
}

/**
 * 编辑/查看回显时，为每行按 modelId 补齐单位下拉选项。
 */
async function hydrateRowUnitOptions(row: LineRow) {
  if (!row.modelId) {
    row.unitOptions = [];
    return;
  }

  try {
    const options = await fetchProductModelUnits(Number(row.modelId));
    row.unitOptions = options ?? [];
  } catch {
    row.unitOptions = [];
    return;
  }

  if ((row.unitOptions ?? []).length === 0) {
    return;
  }

  const currentUnit = row.unitOptions.find((item) => item.id === row.unitId);
  if (currentUnit) {
    row.unitName = currentUnit.unitName;
    row.unitConversion = Number(
      currentUnit.conversionQuantity || row.unitConversion || 1,
    );
    return;
  }

  if (!row.unitId) {
    const defaultUnit =
      row.unitOptions.find(
        (item) => item.isDefault === true || item.isDefault === 1,
      ) ?? row.unitOptions[0];
    if (!defaultUnit) {
      return;
    }
    row.unitId = defaultUnit.id;
    row.unitName = defaultUnit.unitName;
    row.unitConversion = Number(defaultUnit.conversionQuantity || 1);
  }
}

/**
 * 根据 modelId 在现有候选中查找型号对象。
 */
function findModelOption(modelId: number, row: LineRow) {
  const allModelOptions = [
    ...(row.modelQuickOptions ?? []),
    ...(row.modelPageOptions ?? []),
    ...defaultModelOptions.value,
  ];
  return allModelOptions.find((item) => item.modelId === modelId);
}

/**
 * 计算总价并同步衍生数量字段。
 */
function calcTotalPrice(row: LineRow) {
  const unitConversion = Number(row.unitConversion ?? 1);
  row.unitQuantity = Number(row.quantity || 0);
  row.baseQuantity = Number((row.quantity || 0) * unitConversion);
  row.totalPrice = (row.quantity || 0) * (row.unitPrice || 0);
  const idx = tableData.value.findIndex((item) => item.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emitLines();
}

/**
 * 校验供应商是否具备当前型号经营范围。
 */
async function ensureSupplierModelScope(modelId: number) {
  const supplierId = Number(props.supplierId || 0);
  if (!supplierId || !modelId) {
    return true;
  }
  try {
    await ensurePurchaseOrderModelScope(supplierId, modelId);
    return true;
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.msg ||
      error?.response?.data?.message ||
      error?.message ||
      '该客户不具备所选产品的经营范围';
    message.warning(errorMessage);
    return false;
  }
}

/**
 * 回填供应商+型号最近采购价，存在时直接覆盖。
 */
async function autoFillLatestPrice(row: LineRow) {
  const supplierId = Number(props.supplierId || 0);
  if (!supplierId || !row.modelId) {
    return;
  }
  try {
    const latestPrice = await fetchLatestPurchasePrice(supplierId, row.modelId);
    if (
      !latestPrice ||
      latestPrice.unitPrice === null ||
      latestPrice.unitPrice === undefined
    ) {
      return;
    }
    row.unitPrice = Number(latestPrice.unitPrice);
    message.info(
      `已带出最近采购价：${latestPrice.unitPrice}（${latestPrice.orderDate}，单号ID ${latestPrice.orderId}）`,
    );
  } catch {
    // 最近价查询失败不阻断流程。
  }
}

/**
 * 处理型号变更：先校验经营范围，通过后再写入行并执行联动。
 */
async function handleModelChange(
  modelId: number | string | undefined,
  row: LineRow,
) {
  const normalizedId = Number(modelId);
  const nextModelId = Number.isNaN(normalizedId) ? undefined : normalizedId;

  if (!nextModelId) {
    resetLineRow(row);
    calcTotalPrice(row);
    return;
  }

  const model = findModelOption(nextModelId, row);
  if (!model) {
    resetLineRow(row);
    calcTotalPrice(row);
    return;
  }

  // 按需求：先校验经营范围，再写入明细行。
  if (!(await ensureSupplierModelScope(nextModelId))) {
    resetLineRow(row);
    calcTotalPrice(row);
    return;
  }

  const preparedQuickOptions = [
    model,
    ...defaultModelOptions.value.filter(
      (item) => item.modelId !== model.modelId,
    ),
  ];

  // 按需求：型号变更时整行回初始，再基于新型号重新构建。
  resetLineRow(row, preparedQuickOptions);
  row.modelId = model.modelId;
  row.modelName = model.modelName;
  row.modelCode = model.modelCode ?? '';
  row.productId = model.productId;
  row.productName =
    model.productName ??
    productOptions.value.find((item) => item.id === Number(model.productId))
      ?.name ??
    '';

  try {
    row.unitOptions = await fetchProductModelUnits(model.modelId);
  } catch {
    row.unitOptions = [];
  }

  const defaultUnit =
    row.unitOptions.find(
      (item) => item.isDefault === true || item.isDefault === 1,
    ) ?? row.unitOptions[0];
  if (defaultUnit) {
    row.unitId = defaultUnit.id;
    row.unitName = defaultUnit.unitName;
    row.unitConversion = Number(defaultUnit.conversionQuantity || 1);
  }

  await autoFillLatestPrice(row);
  calcTotalPrice(row);
}

/**
 * 加载悬浮候选（无分页）。
 */
async function loadQuickOptions(
  row: LineRow,
  keyword: string,
  requestId: number,
) {
  const rowSeq = getRowSeq(row);
  const normalizedKeyword = keyword.trim();
  ensureRowModelState(row);
  try {
    const options =
      normalizedKeyword.length > 0
        ? await searchModelsByKeyword(normalizedKeyword, 20)
        : await fetchDefaultModelCandidates(20);
    if (latestQuickRequestId.get(rowSeq) !== requestId) {
      return;
    }
    row.modelQuickOptions = options;
    row.modelKeyword = normalizedKeyword;
  } finally {
    if (latestQuickRequestId.get(rowSeq) === requestId) {
      row.modelQuickLoading = false;
    }
  }
}

/**
 * 加载弹窗候选（分页）。
 */
async function loadModalOptions(
  row: LineRow,
  keyword: string,
  requestId: number,
  pageNo = 1,
  pageSize = 10,
) {
  const rowSeq = getRowSeq(row);
  const normalizedKeyword = keyword.trim();
  ensureRowModelState(row);
  try {
    const page = await searchModelsPage(normalizedKeyword, pageNo, pageSize);
    if (latestModalRequestId.get(rowSeq) !== requestId) {
      return;
    }
    row.modelPageOptions = page.list;
    row.modelTotal = page.total;
    row.modelPageNo = pageNo;
    row.modelPageSize = pageSize;
    row.modelKeyword = normalizedKeyword;
  } finally {
    if (latestModalRequestId.get(rowSeq) === requestId) {
      row.modelPageLoading = false;
    }
  }
}

function scheduleQuickOptions(row: LineRow, keyword: string) {
  const rowSeq = getRowSeq(row);
  const requestId = createSearchRequestId();
  latestQuickRequestId.set(rowSeq, requestId);
  ensureRowModelState(row);
  row.modelQuickLoading = true;
  scheduleRowDebounce(quickSearchTimers, rowSeq, () => {
    void loadQuickOptions(row, keyword, requestId);
  });
}

function scheduleModalOptions(
  row: LineRow,
  keyword: string,
  pageNo = 1,
  pageSize = 10,
) {
  const rowSeq = getRowSeq(row);
  const requestId = createSearchRequestId();
  latestModalRequestId.set(rowSeq, requestId);
  ensureRowModelState(row);
  row.modelPageLoading = true;
  scheduleRowDebounce(modalSearchTimers, rowSeq, () => {
    void loadModalOptions(row, keyword, requestId, pageNo, pageSize);
  });
}

/**
 * 快速搜索。
 */
async function handleQuickSearch(keyword: string, row: LineRow) {
  scheduleQuickOptions(row, keyword);
}

/**
 * 打开悬浮框时立即请求默认候选。
 */
async function handleQuickOpen(keyword: string, row: LineRow) {
  scheduleQuickOptions(row, keyword);
}

/**
 * 打开弹窗并加载首屏数据。
 */
async function handleOpenModal(keyword: string, row: LineRow) {
  scheduleModalOptions(row, keyword, 1, row.modelPageSize ?? 10);
}

/**
 * 弹窗关键字搜索。
 */
async function handleModalSearch(keyword: string, row: LineRow) {
  scheduleModalOptions(row, keyword, 1, row.modelPageSize ?? 10);
}

/**
 * 弹窗分页切换。
 */
async function handleModalPageChange(
  pageNo: number,
  pageSize: number,
  row: LineRow,
) {
  const rowSeq = getRowSeq(row);
  const requestId = createSearchRequestId();
  latestModalRequestId.set(rowSeq, requestId);
  clearDebounceTimer(modalSearchTimers, rowSeq);
  row.modelPageLoading = true;
  await loadModalOptions(
    row,
    row.modelKeyword ?? '',
    requestId,
    pageNo,
    pageSize,
  );
}

/**
 * 预选型号项：维护快速候选顺序，真正写入由 update:model-value 统一触发。
 */
function handleModelSelect(item: ModelPickerItem, row: LineRow) {
  row.modelQuickOptions = [
    item,
    ...(row.modelQuickOptions ?? []).filter(
      (option) => option.modelId !== item.modelId,
    ),
  ];
}

/**
 * 型号更新入口：统一走“先校验再写入”。
 */
async function handleModelValueUpdate(
  modelId: number | undefined,
  row: LineRow,
) {
  await handleModelChange(modelId, row);
}

/**
 * 单位切换联动。
 */
function handleUnitChange(unitId: number | string | undefined, row: LineRow) {
  const normalizedId = Number(unitId);
  row.unitId = Number.isNaN(normalizedId) ? undefined : normalizedId;
  const unit = (row.unitOptions ?? []).find((item) => item.id === row.unitId);
  row.unitName = unit?.unitName;
  row.unitConversion = Number(unit?.conversionQuantity || 1);
  calcTotalPrice(row);
}

/**
 * 添加明细行。
 */
function handleAdd() {
  if (!props.supplierId) {
    message.warning('请先选择供应商');
    return;
  }
  const seq =
    tableData.value.length > 0
      ? Math.max(...tableData.value.map((item) => item.seq ?? 0)) + 1
      : 1;
  tableData.value.push(buildDefaultLineRow(seq));
  emitLines();
}

/**
 * 删除明细行。
 */
function handleDelete(row: LineRow) {
  clearRowSearchRuntime(getRowSeq(row));
  tableData.value = tableData.value.filter((item) => item.seq !== row.seq);
  emitLines();
}

/**
 * 明细表单校验。
 */
function validate() {
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i] as LineRow;
    if (!item.modelId) {
      throw new Error(`第 ${i + 1} 行：产品型号不能为空`);
    }
    if (!item.quantity || item.quantity <= 0) {
      throw new Error(`第 ${i + 1} 行：数量必须大于0`);
    }
    if (!item.unitId) {
      throw new Error(`第 ${i + 1} 行：单位不能为空`);
    }
    if (!item.unitPrice || item.unitPrice <= 0) {
      throw new Error(`第 ${i + 1} 行：单价必须大于0`);
    }
  }
}

defineExpose({ validate });

/**
 * 监听外部传入的明细数据并归一化。
 */
watch(
  () => props.lines,
  async (lines) => {
    if (!lines) return;
    clearAllSearchRuntime();
    tableData.value = (lines as LineRow[]).map((line, index) => {
      const quantity = Number(line.unitQuantity ?? line.quantity ?? 1);
      const unitConversion = Number(line.unitConversion ?? 1);
      const normalized: LineRow = {
        ...line,
        seq: line.seq ?? index + 1,
        quantity,
        unitConversion,
        unitQuantity: quantity,
        baseQuantity: Number(line.baseQuantity ?? quantity * unitConversion),
        unitName: line.unitName,
        totalPrice: Number(
          line.totalPrice ?? quantity * Number(line.unitPrice ?? 0),
        ),
      };
      return normalized;
    });
    await nextTick();
    await Promise.all(tableData.value.map((row) => hydrateRowUnitOptions(row)));
    tableData.value.forEach((row) => {
      ensureRowModelState(row);
      if ((row.modelQuickOptions ?? []).length === 0) {
        row.modelQuickOptions = [...defaultModelOptions.value];
      }
    });
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

/**
 * 初始化默认候选数据。
 */
onMounted(async () => {
  // try {
  // productOptions.value = await fetchProductsSimpleList();
  // } catch {
  productOptions.value = [];
  // }
  // try {
  // defaultModelOptions.value = await fetchDefaultModelCandidates(20);
  // } catch {
  // defaultModelOptions.value = [];
  // }

  // tableData.value.forEach((row) => {
  //   ensureRowModelState(row);
  //   if ((row.modelQuickOptions ?? []).length === 0) {
  //     row.modelQuickOptions = [...defaultModelOptions.value];
  //   }
  // });
});

onBeforeUnmount(() => {
  clearAllSearchRuntime();
});
</script>

<template>
  <div class="w-full overflow-x-auto">
    <Grid>
      <template #productName="{ row }">
        <span>{{ row.productName || '-' }}</span>
      </template>

      <template #modelId="{ row }">
        <ModelPicker
          v-if="!disabled"
          :display-label="row.modelName"
          :model-value="row.modelId"
          :quick-loading="row.modelQuickLoading"
          :quick-options="row.modelQuickOptions"
          :modal-loading="row.modelPageLoading"
          :modal-options="row.modelPageOptions"
          :modal-total="row.modelTotal"
          :modal-page-no="row.modelPageNo"
          :modal-page-size="row.modelPageSize"
          @open-quick="handleQuickOpen($event, row)"
          @search-quick="handleQuickSearch($event, row)"
          @open-modal="handleOpenModal($event, row)"
          @search-modal="handleModalSearch($event, row)"
          @page-change="
            ({ pageNo, pageSize }) =>
              handleModalPageChange(pageNo, pageSize, row)
          "
          @update:model-value="handleModelValueUpdate($event, row)"
          @select="handleModelSelect($event, row)"
        />
        <span v-else class="text-slate-700">{{ row.modelName || '-' }}</span>
      </template>

      <template #modelCode="{ row }">
        <span class="text-slate-700">{{ row.modelCode || '-' }}</span>
      </template>

      <template #quantity="{ row }">
        <InputNumber
          v-if="!disabled"
          v-model:value="row.quantity"
          :min="1"
          :precision="0"
          class="h-9 w-full"
          @change="calcTotalPrice(row)"
        />
        <span v-else class="text-slate-700">{{ row.quantity ?? '-' }}</span>
      </template>

      <template #unit="{ row }">
        <Select
          v-if="!disabled"
          v-model:value="row.unitId"
          :options="
            (row.unitOptions ?? []).map((item) => ({
              label: `${item.unitName}${item.conversionQuantity ? ` (1=${item.conversionQuantity})` : ''}`,
              value: item.id,
            }))
          "
          class="h-9 w-full"
          placeholder="请选择单位"
          allow-clear
          @change="(unitId) => handleUnitChange(unitId as number, row)"
        />
        <span v-else class="text-slate-700">{{ row.unitName || '-' }}</span>
      </template>

      <template #unitPrice="{ row }">
        <InputNumber
          v-if="!disabled"
          v-model:value="row.unitPrice"
          :min="0"
          :precision="2"
          class="h-9 w-full"
          @change="calcTotalPrice(row)"
        />
        <span v-else class="text-slate-700">{{ row.unitPrice ?? '-' }}</span>
      </template>

      <template #actions="{ row }">
        <TableAction
          v-if="!disabled"
          :actions="[
            {
              label: '删除',
              type: 'link',
              icon: ACTION_ICON.DELETE,
              danger: true,
              popConfirm: {
                title: '确认删除该行吗？',
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>

      <template #bottom>
        <div class="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div class="flex justify-between text-sm text-slate-600">
            <span class="font-medium text-slate-700">合计：</span>
            <span>
              总价：{{
                tableData
                  .reduce((sum, line) => sum + (line.totalPrice || 0), 0)
                  .toFixed(2)
              }}
            </span>
          </div>
        </div>
        <TableAction
          v-if="!disabled"
          class="mt-3 flex justify-center"
          :actions="[
            { label: '添加明细', type: 'default', onClick: handleAdd },
          ]"
        />
      </template>
    </Grid>
  </div>
</template>

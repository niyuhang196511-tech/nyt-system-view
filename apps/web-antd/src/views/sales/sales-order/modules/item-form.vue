<script lang="ts" setup>
import type {
  ModelPickerItem,
  ProductModelUnit,
} from '../../composables/useModelSearch';

import type { SalesSalesOrderApi } from '#/api/sales/sales-order';

import { nextTick, onBeforeUnmount, ref, watch } from 'vue';

import { InputNumber, message, Select } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { requestClient } from '#/api/request';

import ModelPicker from '../../components/model-picker.vue';
import {
  ensureSalesOrderModelScope,
  fetchDefaultModelCandidates,
  fetchProductModelUnits,
  searchModelsByKeyword,
  searchModelsPage,
} from '../../composables/useModelSearch';
import { useFormItemColumns } from '../data';

interface InventoryRecord {
  id: number;
  quantity: number;
  [key: string]: any;
}

type LineRow = SalesSalesOrderApi.SalesOrderLine & {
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
  customerId?: number;
  disabled?: boolean;
  lines?: SalesSalesOrderApi.SalesOrderLine[];
}

const props = withDefaults(defineProps<Props>(), {
  customerId: undefined,
  lines: () => [],
  disabled: false,
});

const emit = defineEmits(['update:lines']);

const tableData = ref<LineRow[]>([]);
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
    unit: '',
    unitConversion: 1,
    unitQuantity: 1,
    baseQuantity: 1,
    unitPrice: 0,
    totalPrice: 0,
    currentStock: undefined,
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

function resetLineRow(
  row: LineRow,
  quickOptions: ModelPickerItem[] = defaultModelOptions.value,
) {
  Object.assign(row, buildDefaultLineRow(row.seq ?? 1, quickOptions));
}

async function hydrateRowUnitOptions(row: LineRow) {
  if (!row.modelId) {
    row.unitOptions = [];
    return;
  }
  try {
    row.unitOptions = await fetchProductModelUnits(Number(row.modelId));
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
    row.unit = currentUnit.unitName;
    row.unitConversion = Number(
      currentUnit.conversionQuantity || row.unitConversion || 1,
    );
  }
}

function findModelOption(modelId: number, row: LineRow) {
  const allModelOptions = [
    ...(row.modelQuickOptions ?? []),
    ...(row.modelPageOptions ?? []),
    ...defaultModelOptions.value,
  ];
  return allModelOptions.find((item) => item.modelId === modelId);
}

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

async function fetchCurrentStock(modelId: number): Promise<number> {
  try {
    const records = await requestClient.get<InventoryRecord[]>(
      '/inventory/inventory/list-by-model',
      { params: { modelId } },
    );
    return records.reduce((sum, record) => sum + (record.quantity || 0), 0);
  } catch {
    return 0;
  }
}

/**
 * 校验销售订单客户和当前公司是否具备当前型号经营范围。
 */
async function ensureCustomerModelScope(modelId: number) {
  const customerId = Number(props.customerId || 0);
  if (!customerId) {
    message.warning('请先选择客户');
    return false;
  }
  if (!modelId) {
    return true;
  }
  try {
    const inScope = await ensureSalesOrderModelScope(customerId, modelId);
    if (!inScope) {
      message.warning('该客户或当前公司不具备所选产品的经营范围');
      return false;
    }
    return true;
  } catch (error: any) {
    const errorMessage =
      error?.response?.data?.msg ||
      error?.response?.data?.message ||
      error?.message ||
      '经营范围校验失败，请稍后重试';
    message.warning(errorMessage);
    return false;
  }
}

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
  // 按需求：先校验经营范围，通过后再写入明细行。
  if (!(await ensureCustomerModelScope(nextModelId))) {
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
  resetLineRow(row, preparedQuickOptions);
  row.modelId = model.modelId;
  row.modelName = model.modelName;
  row.modelCode = model.modelCode ?? '';
  row.productId = model.productId;
  row.productName = model.productName ?? '';
  row.currentStock = await fetchCurrentStock(model.modelId);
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
    row.unit = defaultUnit.unitName;
    row.unitConversion = Number(defaultUnit.conversionQuantity || 1);
  }
  calcTotalPrice(row);
}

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

function handleQuickSearch(keyword: string, row: LineRow) {
  scheduleQuickOptions(row, keyword);
}

function handleQuickOpen(keyword: string, row: LineRow) {
  scheduleQuickOptions(row, keyword);
}

function handleOpenModal(keyword: string, row: LineRow) {
  scheduleModalOptions(row, keyword, 1, row.modelPageSize ?? 10);
}

function handleModalSearch(keyword: string, row: LineRow) {
  scheduleModalOptions(row, keyword, 1, row.modelPageSize ?? 10);
}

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

function handleModelSelect(item: ModelPickerItem, row: LineRow) {
  row.modelQuickOptions = [
    item,
    ...(row.modelQuickOptions ?? []).filter(
      (option) => option.modelId !== item.modelId,
    ),
  ];
}

async function handleModelValueUpdate(
  modelId: number | undefined,
  row: LineRow,
) {
  row.sourceLineId = undefined;
  row.sourcePurchaseLineId = undefined;
  await handleModelChange(modelId, row);
}

function handleUnitChange(unitId: number | string | undefined, row: LineRow) {
  const normalizedId = Number(unitId);
  row.unitId = Number.isNaN(normalizedId) ? undefined : normalizedId;
  const unit = (row.unitOptions ?? []).find((item) => item.id === row.unitId);
  row.unitName = unit?.unitName;
  row.unit = unit?.unitName;
  row.unitConversion = Number(unit?.conversionQuantity || 1);
  calcTotalPrice(row);
}

function handleAdd() {
  if (!props.customerId) {
    message.warning('请先选择客户');
    return;
  }
  const seq =
    tableData.value.length > 0
      ? Math.max(...tableData.value.map((item) => item.seq ?? 0)) + 1
      : 1;
  tableData.value.push(buildDefaultLineRow(seq));
  emitLines();
}

function handleDelete(row: LineRow) {
  clearRowSearchRuntime(getRowSeq(row));
  tableData.value = tableData.value.filter((item) => item.seq !== row.seq);
  emitLines();
}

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

watch(
  () => props.lines,
  async (lines) => {
    if (!lines) return;
    clearAllSearchRuntime();
    tableData.value = (lines as LineRow[]).map((line, index) => {
      const quantity = Number(line.unitQuantity ?? line.quantity ?? 1);
      const unitConversion = Number(line.unitConversion ?? 1);
      const currentStock =
        line.currentStock === null || line.currentStock === undefined
          ? undefined
          : Number(line.currentStock);
      return {
        ...line,
        seq: line.seq ?? index + 1,
        quantity,
        unitName: line.unitName ?? line.unit,
        unit: line.unit ?? line.unitName,
        unitConversion,
        unitQuantity: quantity,
        baseQuantity: Number(line.baseQuantity ?? quantity * unitConversion),
        sourcePurchaseLineId: line.sourcePurchaseLineId ?? line.sourceLineId,
        sourceLineId: line.sourceLineId ?? line.sourcePurchaseLineId,
        totalPrice: Number(
          line.totalPrice ?? quantity * Number(line.unitPrice ?? 0),
        ),
        currentStock:
          currentStock === undefined || Number.isNaN(currentStock)
            ? undefined
            : currentStock,
      } as LineRow;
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
        <span v-else class="text-slate-700">
          {{ row.unitName || row.unit || '-' }}
        </span>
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

      <template #sourceFlag="{ row }">
        <span
          v-if="row.sourcePurchaseLineId || row.sourceLineId"
          class="rounded border border-sky-200 bg-sky-50 px-2 py-1 text-xs text-sky-700"
        >
          来源采购
        </span>
        <span v-else class="text-slate-400">手工</span>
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

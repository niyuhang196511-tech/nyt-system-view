<script lang="ts" setup>
import type {
  ModelPickerItem,
  ProductModelUnit,
} from '../../composables/useModelSearch';

import type { SalesPurchaseInboundApi } from '#/api/sales/purchase-inbound';
import type { ActionItem } from '#/components/table-action';

import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import {
  DatePicker,
  Input,
  InputNumber,
  message,
  Radio,
  Select,
} from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getInventoryListByModel } from '#/api/inventory/inventory';
import { getRegistrationList } from '#/api/product/product';
import { updateInboundLineFile } from '#/api/sales/purchase-inbound';
import { FileUpload } from '#/components/upload';

import ModelPicker from '../../components/model-picker.vue';
import {
  ensurePurchaseInboundModelScope,
  fetchDefaultModelCandidates,
  fetchLatestPurchasePrice,
  fetchProductModelUnits,
  searchModelsByKeyword,
  searchModelsPage,
} from '../../composables/useModelSearch';
import { useFormItemColumns } from '../data';

type LineRow = SalesPurchaseInboundApi.PurchaseInboundLine & {
  modelKeyword?: string;
  modelPageLoading?: boolean;
  modelPageNo?: number;
  modelPageOptions?: ModelPickerItem[];
  modelPageSize?: number;
  modelQuickLoading?: boolean;
  modelQuickOptions?: ModelPickerItem[];
  modelTotal?: number;
  productId?: number;
  seq?: number;
  unit?: string;
  unitOptions?: ProductModelUnit[];
};

interface Props {
  lines?: SalesPurchaseInboundApi.PurchaseInboundLine[];
  disabled?: boolean;
  sourceSaleDeliveryId?: number;
  sourceLocked?: boolean;
  sourceType?: number;
  supplierId?: number;
  returnReadonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  lines: () => [],
  disabled: false,
  sourceSaleDeliveryId: undefined,
  sourceLocked: false,
  sourceType: 1,
  supplierId: undefined,
  returnReadonly: false,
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

function yesNoLabel(value?: boolean) {
  if (value === true) {
    return '是';
  }
  if (value === false) {
    return '否';
  }
  return '-';
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useFormItemColumns(),
    columnConfig: { resizable: true },
    customConfig: {
      storage: { visible: true, resizable: true },
    },
    data: tableData.value,
    minHeight: 200,
    autoResize: true,
    border: true,
    rowConfig: {
      keyField: 'seq',
      isHover: true,
    },
    pagerConfig: { enabled: false },
    toolbarConfig: { enabled: false },
  },
});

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
}

function findModelOption(modelId: number, row: LineRow) {
  const allModelOptions = [
    ...(row.modelQuickOptions ?? []),
    ...(row.modelPageOptions ?? []),
    ...defaultModelOptions.value,
  ];
  return allModelOptions.find((item) => item.modelId === modelId);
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
  const currentUnit = row.unitOptions.find((item) => item.id === row.unitId);
  if (currentUnit) {
    row.unitName = currentUnit.unitName;
    row.unit = currentUnit.unitName;
    row.unitConversion = Number(
      currentUnit.conversionQuantity || row.unitConversion || 1,
    );
  }
}

function normalizeLines(
  lines: SalesPurchaseInboundApi.PurchaseInboundLine[] = [],
) {
  return (lines as LineRow[]).map((line, index) => {
    const quantity = Number(line.unitQuantity ?? line.quantity ?? 1);
    const unitConversion = Number(line.unitConversion ?? 1);
    const normalized: LineRow = {
      ...line,
      seq: line.seq ?? index + 1,
      quantity,
      batchNo: line.batchNo ?? line.batchNumber ?? '',
      batchNumber: line.batchNumber ?? line.batchNo ?? '',
      unit: line.unit ?? line.unitName,
      unitName: line.unitName ?? line.unit,
      unitConversion,
      unitQuantity: quantity,
      baseQuantity: Number(line.baseQuantity ?? quantity * unitConversion),
      qtyMatch: line.qtyMatch ?? true,
      packagingMatch: line.packagingMatch ?? true,
      expiryMatch: line.expiryMatch ?? true,
      transportMatch: line.transportMatch ?? true,
      sourceSaleDeliveryLineId:
        line.sourceSaleDeliveryLineId ?? line.sourceLineId,
    };
    ensureRowModelState(normalized);
    if ((normalized.modelQuickOptions ?? []).length === 0) {
      normalized.modelQuickOptions = [...defaultModelOptions.value];
    }
    return normalized;
  });
}

async function loadLines(
  lines: SalesPurchaseInboundApi.PurchaseInboundLine[] = [],
) {
  clearAllSearchRuntime();
  tableData.value = normalizeLines(lines);
  await nextTick();
  await Promise.all(tableData.value.map((row) => hydrateRowUnitOptions(row)));
  await gridApi.grid.reloadData(tableData.value);
  return [...tableData.value];
}

watch(
  () => props.lines,
  async (lines) => {
    await loadLines(lines ?? []);
  },
  { immediate: true },
);

async function importSourceLines(
  lines: SalesPurchaseInboundApi.PurchaseInboundLine[] = [],
) {
  return loadLines(lines);
}

function emitLines() {
  emit('update:lines', [...tableData.value]);
}

function syncRowQuantity(row: LineRow) {
  const quantity = Number(row.quantity || 0);
  const unitConversion = Number(row.unitConversion || 1);
  row.unitQuantity = quantity;
  row.baseQuantity = Number(quantity * unitConversion);
}

function clearRegistration(row: LineRow) {
  row.registrationId = undefined;
  row.registrationNo = undefined;
  row.registrationExpiryDate = undefined;
}

function resetModelRelatedFields(row: LineRow) {
  row.modelId = undefined as any;
  row.modelName = '';
  row.productId = undefined;
  row.productName = '';
  row.batchNo = '';
  row.batchNumber = '';
  row.productionDate = undefined;
  row.expiryDate = undefined;
  clearRegistration(row);
  row.unitOptions = [];
  row.unitId = undefined;
  row.unitName = undefined;
  row.unit = undefined;
  row.unitConversion = 1;
  syncRowQuantity(row);
}

/**
 * 手工采购入库选择型号时，先校验当前公司经营范围，通过后才回填产品信息。
 */
async function ensureCurrentCompanyModelScope(modelId: number) {
  if (!modelId) {
    return true;
  }
  try {
    const inScope = await ensurePurchaseInboundModelScope(modelId);
    if (!inScope) {
      message.warning('当前公司不具备所选产品的经营范围');
      return false;
    }
    return true;
  } catch {
    message.warning('当前公司不具备所选产品的经营范围');
    return false;
  }
}

/**
 * 手工采购入库选中型号后，按当前供应商+型号回填最近一次已审核采购价。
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
  } catch {
    // 最近采购价查询失败不阻断型号选择。
  }
}

async function handleModelChange(
  modelId: number | string | undefined,
  row: LineRow,
) {
  const normalizedId = Number(modelId);
  const nextModelId = Number.isNaN(normalizedId) ? undefined : normalizedId;
  if (!nextModelId) {
    resetModelRelatedFields(row);
    emitLines();
    return;
  }

  const model = findModelOption(nextModelId, row);
  if (!model) {
    resetModelRelatedFields(row);
    emitLines();
    return;
  }

  if (!(await ensureCurrentCompanyModelScope(nextModelId))) {
    resetModelRelatedFields(row);
    emitLines();
    return;
  }

  row.modelQuickOptions = [
    model,
    ...defaultModelOptions.value.filter(
      (item) => item.modelId !== model.modelId,
    ),
  ];
  row.modelPageOptions = row.modelPageOptions ?? [];
  row.modelId = model.modelId;
  row.modelName = model.modelName;
  row.productId = model.productId;
  row.productName = model.productName ?? '';
  row.batchNo = '';
  row.batchNumber = '';
  row.productionDate = undefined;
  row.expiryDate = undefined;
  row.registrationId = undefined;
  row.registrationNo = undefined;
  row.registrationExpiryDate = undefined;
  try {
    row.unitOptions = await fetchProductModelUnits(model.modelId);
  } catch {
    row.unitOptions = [];
  }
  const defaultUnit =
    row.unitOptions.find((u) => u.isDefault === true || u.isDefault === 1) ??
    row.unitOptions[0];
  if (defaultUnit) {
    row.unitId = defaultUnit.id;
    row.unitName = defaultUnit.unitName;
    row.unit = defaultUnit.unitName;
    row.unitConversion = Number(defaultUnit.conversionQuantity || 1);
  } else {
    row.unitId = undefined;
    row.unitName = undefined;
    row.unit = undefined;
    row.unitConversion = 1;
  }
  await autoFillLatestPrice(row);
  syncRowQuantity(row);
  emitLines();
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
  await handleModelChange(modelId, row);
}

function isSourceLocked() {
  return props.sourceLocked || Number(props.sourceType || 1) === 2;
}

function handleUnitChange(unitId: number | string | undefined, row: LineRow) {
  const normalizedId = Number(unitId);
  row.unitId = Number.isNaN(normalizedId) ? undefined : normalizedId;
  const unit = (row.unitOptions ?? []).find((u) => u.id === row.unitId);
  row.unitName = unit?.unitName;
  row.unit = unit?.unitName;
  row.unitConversion = Number(unit?.conversionQuantity || 1);
  syncRowQuantity(row);
  emitLines();
}

function isDateInRange(target?: string, start?: string, end?: string) {
  if (!target || !start || !end) {
    return false;
  }
  return target >= start && target <= end;
}

async function matchLineRegistration(row: LineRow) {
  if (!row.productId || !row.productionDate || !row.expiryDate) {
    clearRegistration(row);
    emitLines();
    return;
  }

  try {
    const registrations = await getRegistrationList(row.productId);
    const matched = (registrations ?? [])
      .filter((item) =>
        isDateInRange(
          row.productionDate,
          item.regApprovalDate,
          item.regExpiryDate,
        ),
      )
      .sort((a, b) =>
        String(b.regApprovalDate ?? '').localeCompare(
          String(a.regApprovalDate ?? ''),
        ),
      )[0];

    if (!matched) {
      clearRegistration(row);
      message.warning('该产品未录入注册证，无法入库');
      emitLines();
      return;
    }

    row.registrationId = matched.id;
    row.registrationNo = matched.regNumber;
    row.registrationExpiryDate = matched.regExpiryDate;
    emitLines();
  } catch {
    clearRegistration(row);
    message.warning('注册证信息查询失败，请稍后重试');
    emitLines();
  }
}

function handleAdd() {
  if (isSourceLocked()) {
    return;
  }
  if (!props.supplierId) {
    message.warning('请先选择供应商');
    return;
  }
  const seq =
    tableData.value.length > 0
      ? Math.max(...tableData.value.map((r) => r.seq ?? 0)) + 1
      : 1;
  tableData.value.push({
    seq,
    productName: '',
    modelId: undefined as any,
    batchNo: '',
    batchNumber: '',
    quantity: 1,
    unitId: undefined,
    unitName: undefined,
    unit: '',
    unitConversion: 1,
    unitQuantity: 1,
    baseQuantity: 1,
    unitPrice: 0,
    qtyMatch: true,
    packagingMatch: true,
    expiryMatch: true,
    transportMatch: true,
    modelQuickOptions: [...defaultModelOptions.value],
    modelPageOptions: [],
    modelQuickLoading: false,
    modelPageLoading: false,
    modelPageNo: 1,
    modelPageSize: 10,
    modelTotal: 0,
    modelKeyword: '',
  });
  emitLines();
}

function canUploadLineFile(row: LineRow) {
  return Boolean(
    !props.returnReadonly && row.productId && row.modelId && row.batchNo,
  );
}

async function handleLineFileChange(row: LineRow) {
  if (row.batchNo && !row.batchNumber) {
    row.batchNumber = row.batchNo;
  }
  emitLines();
  if (row.id) {
    await updateInboundLineFile(row);
  }
}

function handleDelete(row: LineRow) {
  clearRowSearchRuntime(getRowSeq(row));
  tableData.value = tableData.value.filter((r) => r.seq !== row.seq);
  emitLines();
}

function getRowActions(row: LineRow): ActionItem[] {
  const actions: ActionItem[] = [];
  if (!props.disabled && !isSourceLocked()) {
    actions.push({
      label: '删除',
      type: 'link',
      icon: ACTION_ICON.DELETE,
      danger: true,
      popConfirm: {
        title: '确认删除该行吗？',
        confirm: handleDelete.bind(null, row),
      },
    });
  }
  return actions;
}

async function handleBatchNoChange(row: LineRow) {
  row.batchNumber = row.batchNo;
  if (!row.modelId || !row.batchNo) {
    row.productionDate = undefined;
    row.expiryDate = undefined;
    clearRegistration(row);
    emitLines();
    return;
  }
  try {
    const batches = await getInventoryListByModel(row.modelId);
    const matched = (batches ?? []).find(
      (item) =>
        item.batchNumber === row.batchNo || item.batchNo === row.batchNo,
    );
    if (!matched) {
      emitLines();
      return;
    }
    row.productId = matched.productId ?? row.productId;
    row.productionDate = matched.productionDate;
    row.expiryDate = matched.expiryDate;
    row.registrationId = matched.registrationId;
    row.registrationNo = (matched as any).regNumber ?? row.registrationNo;
    row.registrationExpiryDate =
      (matched as any).regExpiryDate ?? row.registrationExpiryDate;
  } finally {
    emitLines();
  }
}

function isBatchLocked(row: LineRow) {
  return Boolean(row.batchNo && row.productionDate && row.expiryDate);
}

function validate() {
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i] as LineRow;
    if (!item.modelId) {
      throw new Error(`第 ${i + 1} 行：产品型号不能为空`);
    }
    if (!item.batchNo) {
      throw new Error(`第 ${i + 1} 行：批次号不能为空`);
    }
    if (!item.quantity || item.quantity <= 0) {
      throw new Error(`第 ${i + 1} 行：数量必须大于0`);
    }
    if (item.availableQuantity && item.quantity > item.availableQuantity) {
      throw new Error(`第 ${i + 1} 行：数量不能超过来源销货单可用数量`);
    }
    if (!item.unitId) {
      throw new Error(`第 ${i + 1} 行：单位不能为空`);
    }
    if (!item.unitPrice || item.unitPrice <= 0) {
      throw new Error(`第 ${i + 1} 行：单价必须大于0`);
    }
  }
}

defineExpose({ importSourceLines, validate });

onMounted(async () => {
  try {
    defaultModelOptions.value = await fetchDefaultModelCandidates(20);
  } catch {
    defaultModelOptions.value = [];
  }

  tableData.value.forEach((row) => {
    ensureRowModelState(row);
    if ((row.modelQuickOptions ?? []).length === 0) {
      row.modelQuickOptions = [...defaultModelOptions.value];
    }
  });
});

onBeforeUnmount(() => {
  clearAllSearchRuntime();
});
</script>

<template>
  <Grid class="w-full">
    <template #productName="{ row }">
      <Input
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.productName"
        disabled
      />
      <span v-else>{{ row.productName || '-' }}</span>
    </template>

    <template #modelId="{ row }">
      <ModelPicker
        v-if="!disabled && !isSourceLocked()"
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
          ({ pageNo, pageSize }) => handleModalPageChange(pageNo, pageSize, row)
        "
        @update:model-value="handleModelValueUpdate($event, row)"
        @select="handleModelSelect($event, row)"
      />
      <span v-else>{{ row.modelName || '-' }}</span>
    </template>

    <template #batchNo="{ row }">
      <Input
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.batchNo"
        :disabled="!row.modelId"
        placeholder="请输入批次号"
        @change="handleBatchNoChange(row)"
      />
      <span v-else>{{ row.batchNo || '-' }}</span>
    </template>

    <template #quantity="{ row }">
      <InputNumber
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.quantity"
        :min="1"
        :max="row.availableQuantity || undefined"
        :precision="0"
        class="w-full"
        @change="
          syncRowQuantity(row);
          emitLines();
        "
      />
      <span v-else>{{ row.quantity ?? '-' }}</span>
    </template>

    <template #unit="{ row }">
      <Select
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.unitId"
        :options="
          (row.unitOptions ?? []).map((u) => ({
            label: `${u.unitName}${u.conversionQuantity ? ` (1=${u.conversionQuantity})` : ''}`,
            value: u.id,
          }))
        "
        class="w-full"
        placeholder="请选择单位"
        allow-clear
        @change="handleUnitChange($event as string | number | undefined, row)"
      />
      <span v-else>{{ row.unitName || row.unit || '-' }}</span>
    </template>

    <template #unitPrice="{ row }">
      <InputNumber
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.unitPrice"
        :min="0"
        :precision="2"
        class="w-full"
        @change="emitLines"
      />
      <span v-else>{{ row.unitPrice ?? '-' }}</span>
    </template>

    <template #productionDate="{ row }">
      <DatePicker
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.productionDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 100%"
        :disabled="!row.batchNo || isBatchLocked(row)"
        @change="matchLineRegistration(row)"
      />
      <span v-else>{{ row.productionDate || '-' }}</span>
    </template>

    <template #expiryDate="{ row }">
      <DatePicker
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.expiryDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 100%"
        :disabled="!row.batchNo || isBatchLocked(row)"
        @change="matchLineRegistration(row)"
      />
      <span v-else>{{ row.expiryDate || '-' }}</span>
    </template>

    <template #registrationNo="{ row }">
      <Input
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.registrationNo"
        disabled
      />
      <span v-else>{{ row.registrationNo || '-' }}</span>
    </template>

    <template #registrationExpiryDate="{ row }">
      <DatePicker
        v-if="!disabled && !isSourceLocked()"
        v-model:value="row.registrationExpiryDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 100%"
        disabled
      />
      <span v-else>{{ row.registrationExpiryDate || '-' }}</span>
    </template>

    <template #qtyMatch="{ row }">
      <div
        v-if="!disabled && !isSourceLocked()"
        class="flex items-center gap-2"
      >
        <Radio.Group
          v-model:value="row.qtyMatch"
          button-style="solid"
          size="small"
          @change="emitLines"
        >
          <Radio.Button :value="true">是</Radio.Button>
          <Radio.Button :value="false">否</Radio.Button>
        </Radio.Group>
        <Input
          v-model:value="(row as any).quantityMatchDesc"
          placeholder="描述(可选)"
          @change="emitLines"
        />
      </div>
      <span v-else>{{ yesNoLabel(row.qtyMatch) }}</span>
    </template>

    <template #packagingMatch="{ row }">
      <div
        v-if="!disabled && !isSourceLocked()"
        class="flex items-center gap-2"
      >
        <Radio.Group
          v-model:value="row.packagingMatch"
          button-style="solid"
          size="small"
          @change="emitLines"
        >
          <Radio.Button :value="true">是</Radio.Button>
          <Radio.Button :value="false">否</Radio.Button>
        </Radio.Group>
        <Input
          v-model:value="(row as any).packageMatchDesc"
          placeholder="描述(可选)"
          @change="emitLines"
        />
      </div>
      <span v-else>{{ yesNoLabel(row.packagingMatch) }}</span>
    </template>

    <template #expiryMatch="{ row }">
      <div
        v-if="!disabled && !isSourceLocked()"
        class="flex items-center gap-2"
      >
        <Radio.Group
          v-model:value="row.expiryMatch"
          button-style="solid"
          size="small"
          @change="emitLines"
        >
          <Radio.Button :value="true">是</Radio.Button>
          <Radio.Button :value="false">否</Radio.Button>
        </Radio.Group>
        <Input
          v-model:value="(row as any).validityMatchDesc"
          placeholder="描述(可选)"
          @change="emitLines"
        />
      </div>
      <span v-else>{{ yesNoLabel(row.expiryMatch) }}</span>
    </template>

    <template #transportMatch="{ row }">
      <div
        v-if="!disabled && !isSourceLocked()"
        class="flex items-center gap-2"
      >
        <Radio.Group
          v-model:value="row.transportMatch"
          button-style="solid"
          size="small"
          @change="emitLines"
        >
          <Radio.Button :value="true">是</Radio.Button>
          <Radio.Button :value="false">否</Radio.Button>
        </Radio.Group>
        <Input
          v-model:value="(row as any).transportMatchDesc"
          placeholder="描述(可选)"
          @change="emitLines"
        />
      </div>
      <span v-else>{{ yesNoLabel(row.transportMatch) }}</span>
    </template>

    <template #factoryInspectionReport="{ row }">
      <FileUpload
        v-if="canUploadLineFile(row)"
        v-model:value="row.factoryInspectionReport"
        :max-number="1"
        class="w-full"
        @change="handleLineFileChange(row)"
      />
      <span v-else>{{ row.factoryInspectionReport || '-' }}</span>
    </template>

    <template #customsDeclaration="{ row }">
      <FileUpload
        v-if="canUploadLineFile(row)"
        v-model:value="row.customsDeclaration"
        :max-number="1"
        class="w-full"
        @change="handleLineFileChange(row)"
      />
      <span v-else>{{ row.customsDeclaration || '-' }}</span>
    </template>

    <template #commodityInspectionReport="{ row }">
      <FileUpload
        v-if="canUploadLineFile(row)"
        v-model:value="row.commodityInspectionReport"
        :max-number="1"
        class="w-full"
        @change="handleLineFileChange(row)"
      />
      <span v-else>{{ row.commodityInspectionReport || '-' }}</span>
    </template>

    <template #disinfectionCertificate="{ row }">
      <FileUpload
        v-if="canUploadLineFile(row)"
        v-model:value="row.disinfectionCertificate"
        :max-number="1"
        class="w-full"
        @change="handleLineFileChange(row)"
      />
      <span v-else>{{ row.disinfectionCertificate || '-' }}</span>
    </template>

    <template #actions="{ row }">
      <TableAction :actions="getRowActions(row)" />
    </template>

    <template #bottom>
      <div class="border-border bg-muted mt-2 rounded border p-2">
        <div class="text-muted-foreground flex justify-between text-sm">
          <span class="text-foreground font-medium">合计：</span>
          <span>
            总金额：{{
              tableData
                .reduce((s, l) => s + (l.quantity || 0) * (l.unitPrice || 0), 0)
                .toFixed(2)
            }}
          </span>
        </div>
      </div>
      <TableAction
        v-if="!disabled && !isSourceLocked()"
        class="mt-2 flex justify-center"
        :actions="[{ label: '添加明细', type: 'default', onClick: handleAdd }]"
      />
    </template>
  </Grid>
</template>

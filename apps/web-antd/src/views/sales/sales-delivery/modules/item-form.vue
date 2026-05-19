<script lang="ts" setup>
import type { SalesSalesDeliveryApi } from '#/api/sales/sales-delivery';

import { computed, h, nextTick, ref, watch } from 'vue';

import {
  Button,
  Input,
  InputNumber,
  message,
  Modal,
  Radio,
  Table,
} from 'ant-design-vue';

import { IconifyIcon } from '@vben/icons';

import { ACTION_ICON, useVbenVxeGrid } from '#/adapter/vxe-table';
import { requestClient } from '#/api/request';

import { useFormItemColumns } from '../data';

interface ProductModelUnit {
  id: number;
  unitName: string;
  conversionQuantity: number;
  isDefault?: boolean | number;
}

interface InventoryBatch {
  id: number;
  batchNumber?: string;
  batchNo: string;
  quantity: number;
  productionDate?: string;
  expiryDate?: string;
  manufacturerId?: number;
  manufacturerName?: string;
  registrationId?: number;
  regNumber?: string;
  regExpiryDate?: string;
}

type LineRow = SalesSalesDeliveryApi.SalesDeliveryLine & {
  seq?: number;
  sourceRemainingQuantity?: number;
  unitOptions?: ProductModelUnit[];
};

type BatchSelection = InventoryBatch & {
  availableQuantity?: number;
  availableUnitQuantity?: number;
  occupiedQuantity?: number;
  occupiedUnitQuantity?: number;
  quantityUnitQuantity?: number;
  rowKey: number | string;
  selectedUnitQuantity?: number;
};

const props = withDefaults(defineProps<Props>(), {
  lines: () => [],
  disabled: false,
});

const emit = defineEmits(['update:lines']);

interface Props {
  lines?: SalesSalesDeliveryApi.SalesDeliveryLine[];
  disabled?: boolean;
}

const tableData = ref<LineRow[]>([]);
const batchModalOpen = ref(false);
const batchLoading = ref(false);
const editingRow = ref<LineRow>();
const batchKeyword = ref('');
const batchRows = ref<BatchSelection[]>([]);
const selectedBatchKeys = ref<(number | string)[]>([]);
const skipNextLinesSync = ref(false);

function toCurrentUnitFloor(baseQuantity: number, unitConversion: number) {
  if (unitConversion <= 0) {
    return Math.floor(baseQuantity);
  }
  return Math.floor(baseQuantity / unitConversion);
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useFormItemColumns(),
    columnConfig: { resizable: true },
    customConfig: {
      storage: true,
      storageKey: 'sales-sales-delivery-item-columns',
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

const batchColumns = [
  { align: 'center' as const, dataIndex: 'batchNo', title: '批号', width: 160 },
  {
    align: 'center' as const,
    dataIndex: 'quantityUnitQuantity',
    title: '库存(当前单位)',
    width: 140,
  },
  {
    align: 'center' as const,
    dataIndex: 'occupiedUnitQuantity',
    title: '已占用(当前单位)',
    width: 150,
  },
  {
    align: 'center' as const,
    dataIndex: 'availableUnitQuantity',
    title: '可出数量(当前单位)',
    width: 160,
  },
  {
    align: 'center' as const,
    dataIndex: 'selectedUnitQuantity',
    key: 'selectedUnitQuantity',
    title: '本次出货数量(当前单位)',
    width: 190,
    customRender: ({ record }: { record: BatchSelection }) =>
      h(InputNumber, {
        class: 'w-full',
        disabled: !isBatchSelected(record),
        max: record.availableUnitQuantity,
        min: 0,
        precision: 0,
        value: record.selectedUnitQuantity,
        'onUpdate:value': (value?: number) => {
          record.selectedUnitQuantity = value;
        },
      }),
  },
  {
    align: 'center' as const,
    dataIndex: 'productionDate',
    title: '生产日期',
    width: 120,
  },
  {
    align: 'center' as const,
    dataIndex: 'expiryDate',
    title: '有效期至',
    width: 120,
  },
  {
    align: 'center' as const,
    dataIndex: 'manufacturerName',
    title: '生产厂商',
    width: 180,
  },
  {
    align: 'center' as const,
    dataIndex: 'regNumber',
    title: '注册证号',
    width: 160,
  },
  {
    align: 'center' as const,
    dataIndex: 'regExpiryDate',
    title: '注册证有效期',
    width: 140,
  },
];

const batchRowSelection = computed(() => ({
  selectedRowKeys: selectedBatchKeys.value,
  onChange: (keys: (number | string)[]) => {
    selectedBatchKeys.value = keys;
  },
  getCheckboxProps: (record: BatchSelection) => ({
    disabled:
      Number(record.availableQuantity ?? 0) <= 0 || !record.registrationId,
  }),
}));

const filteredBatchRows = computed(() => {
  const keyword = batchKeyword.value.trim();
  if (!keyword) {
    return batchRows.value;
  }
  return batchRows.value.filter((row) => row.batchNo?.includes(keyword));
});

const editingRequiredUnitQuantity = computed(() => {
  const source = editingRow.value;
  if (!source) {
    return 0;
  }
  return toCurrentUnitFloor(
    getSourceRemainingBaseQuantity(source),
    Number(source.unitConversion || 1),
  );
});

function isBatchSelected(row: BatchSelection) {
  return selectedBatchKeys.value.map(String).includes(String(row.rowKey));
}

const totalAmount = computed(() => {
  let total = 0;
  for (const line of tableData.value) {
    const unitQty = Number(line.unitQuantity ?? line.outQty ?? 0);
    total += unitQty * Number(line.unitPrice ?? 0);
  }
  return total;
});

watch(
  () => props.lines,
  async (lines) => {
    if (skipNextLinesSync.value) {
      skipNextLinesSync.value = false;
      return;
    }
    tableData.value = (lines ?? []).map((line, index) =>
      normalizeLine(line, index),
    );
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

function normalizeLine(
  line: SalesSalesDeliveryApi.SalesDeliveryLine,
  index: number,
): LineRow {
  const unitConversion = Number(line.unitConversion ?? 1);
  const baseQuantity = Number(line.baseQuantity ?? line.quantity ?? 0);
  const unitQuantity = Number(
    line.unitQuantity ??
      line.outQty ??
      toCurrentUnitFloor(baseQuantity, unitConversion),
  );
  return {
    ...line,
    seq: line.seq ?? index + 1,
    sourceSalesOrderLineId: line.sourceSalesOrderLineId ?? line.sourceLineId,
    sourceLineId: line.sourceLineId ?? line.sourceSalesOrderLineId,
    sourceRemainingQuantity: Number(
      line.availableQuantity ?? line.sourceRemainingQuantity ?? baseQuantity,
    ),
    batchNo: line.batchNo ?? line.batchNumber ?? '',
    batchNumber: line.batchNumber ?? line.batchNo ?? '',
    registrationNo: line.registrationNo ?? line.regNumber,
    registrationExpiryDate: line.registrationExpiryDate ?? line.regExpiryDate,
    regNumber: line.regNumber ?? line.registrationNo,
    regExpiryDate: line.regExpiryDate ?? line.registrationExpiryDate,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion,
    unitQuantity,
    outQty: unitQuantity,
    baseQuantity,
    quantity: baseQuantity,
    qtyMatch: line.qtyMatch ?? true,
    packagingMatch: line.packagingMatch ?? true,
    expiryMatch: line.expiryMatch ?? true,
    transportMatch: line.transportMatch ?? true,
  } as LineRow;
}

async function importSourceLines(
  orders: SalesSalesDeliveryApi.SourceSalesOrder[],
) {
  const rows: LineRow[] = [];
  for (const order of orders) {
    for (const line of order.lines ?? []) {
      const unitConversion = Number(line.unitConversion ?? 1);
      const baseQuantity = Number(line.remainingQuantity ?? 0);
      const unitQuantity = toCurrentUnitFloor(baseQuantity, unitConversion);
      rows.push({
        seq: nextSeq(rows),
        sourceSalesOrderId: order.id,
        sourceSalesOrderLineId: line.id,
        sourceLineId: line.id,
        sourceSalesOrderNumber: order.orderNumber ?? line.orderNumber,
        sourceRemainingQuantity: baseQuantity,
        availableQuantity: baseQuantity,
        productId: line.productId,
        productName: line.productName,
        modelId: line.modelId,
        modelName: line.modelName,
        modelCode: line.modelCode,
        batchNo: '',
        batchNumber: '',
        unitId: line.unitId,
        unitName: line.unitName,
        unit: line.unitName,
        unitConversion,
        unitQuantity,
        outQty: unitQuantity,
        baseQuantity,
        quantity: baseQuantity,
        unitPrice: Number(line.unitPrice ?? 0),
        qtyMatch: true,
        packagingMatch: true,
        expiryMatch: true,
        transportMatch: true,
      } as LineRow);
    }
  }
  tableData.value = rows.map((row, index) => ({ ...row, seq: index + 1 }));
  await gridApi.grid.reloadData(tableData.value);
  notifyChange();
  return [...tableData.value];
}

function nextSeq(rows = tableData.value) {
  return rows.length > 0 ? Math.max(...rows.map((row) => row.seq ?? 0)) + 1 : 1;
}

async function openBatchModal(row: LineRow) {
  editingRow.value = buildSourceLineEditContext(row);
  batchModalOpen.value = true;
  batchLoading.value = true;
  batchKeyword.value = '';
  selectedBatchKeys.value = [];
  try {
    const batches = await requestClient.get<InventoryBatch[]>(
      '/inventory/inventory/list-by-model',
      { params: { modelId: row.modelId } },
    );
    const occupiedByBatch = getOccupiedByBatch(row);
    const unitConversion = Number(row.unitConversion || 1);
    batchRows.value = (batches ?? []).map((batch, index) => {
      const batchNo = batch.batchNo ?? batch.batchNumber ?? '';
      const rowKey = batch.id ?? (batchNo || index);
      const occupiedQuantity = occupiedByBatch.get(batchNo) ?? 0;
      const availableQuantity = Math.max(
        Number(batch.quantity ?? 0) - occupiedQuantity,
        0,
      );
      const currentSelectedUnitQuantity = getSelectedUnitQuantityByBatch(
        row,
        batchNo,
      );
      if (
        currentSelectedUnitQuantity &&
        rowKey !== undefined &&
        rowKey !== null
      ) {
        selectedBatchKeys.value.push(rowKey);
      }
      return {
        ...batch,
        rowKey,
        batchNo,
        batchNumber: batch.batchNumber ?? batchNo,
        occupiedQuantity,
        quantityUnitQuantity: toCurrentUnitFloor(
          Number(batch.quantity ?? 0),
          unitConversion,
        ),
        occupiedUnitQuantity: toCurrentUnitFloor(
          occupiedQuantity,
          unitConversion,
        ),
        availableQuantity,
        availableUnitQuantity: toCurrentUnitFloor(
          availableQuantity,
          unitConversion,
        ),
        selectedUnitQuantity: currentSelectedUnitQuantity,
      };
    });
  } finally {
    batchLoading.value = false;
  }
}

function buildSourceLineEditContext(row: LineRow): LineRow {
  if (!row.sourceSalesOrderLineId) {
    return row;
  }
  const sourceRows = tableData.value.filter(
    (item) => item.sourceSalesOrderLineId === row.sourceSalesOrderLineId,
  );
  if (sourceRows.length <= 1) {
    return row;
  }
  const baseQuantity = sourceRows.reduce(
    (sum, item) => sum + Number(item.baseQuantity ?? item.quantity ?? 0),
    0,
  );
  const unitQuantity = sourceRows.reduce(
    (sum, item) => sum + Number(item.unitQuantity ?? item.outQty ?? 0),
    0,
  );
  // 编辑同一来源销售订单行的批号时，按整组明细的已出库数量作为基准。
  return {
    ...row,
    batchNo: '',
    batchNumber: '',
    baseQuantity,
    quantity: baseQuantity,
    sourceRemainingQuantity: baseQuantity,
    availableQuantity: baseQuantity,
    unitQuantity,
    outQty: unitQuantity,
  };
}

function getSelectedUnitQuantityByBatch(row: LineRow, batchNo: string) {
  const rows = row.sourceSalesOrderLineId
    ? tableData.value.filter(
        (item) =>
          item.sourceSalesOrderLineId === row.sourceSalesOrderLineId &&
          item.batchNo === batchNo,
      )
    : tableData.value.filter((item) => item.seq === row.seq);
  const quantity = rows.reduce(
    (sum, item) => sum + Number(item.unitQuantity ?? item.outQty ?? 0),
    0,
  );
  return quantity > 0 ? quantity : undefined;
}

function getOccupiedByBatch(excludeRow: LineRow) {
  const occupied = new Map<string, number>();
  for (const row of tableData.value) {
    if (
      row.modelId !== excludeRow.modelId ||
      !row.batchNo ||
      isSameSourceLine(row, excludeRow)
    ) {
      continue;
    }
    occupied.set(
      row.batchNo,
      (occupied.get(row.batchNo) ?? 0) +
        Number(row.baseQuantity ?? row.quantity ?? 0),
    );
  }
  return occupied;
}

function isSameSourceLine(row: LineRow, source: LineRow) {
  if (row.sourceSalesOrderLineId && source.sourceSalesOrderLineId) {
    return row.sourceSalesOrderLineId === source.sourceSalesOrderLineId;
  }
  return row.seq === source.seq;
}

async function confirmBatchSelection() {
  const source = editingRow.value;
  if (!source) return;
  const selectedKeySet = new Set(selectedBatchKeys.value.map(String));
  const selected = batchRows.value.filter(
    (row) => selectedKeySet.has(String(row.rowKey)) && row.registrationId,
  );
  if (selected.length === 0) {
    message.warning('请选择批号并填写数量');
    return;
  }
  if (selected.some((row) => !row.registrationId)) {
    message.warning('已选批号未匹配到有效注册证，无法选择');
    return;
  }
  if (selected.some((row) => Number(row.selectedUnitQuantity ?? 0) <= 0)) {
    message.warning('已选批号的本次出货数量必须大于0');
    return;
  }
  const totalBaseQuantity = selected.reduce(
    (sum, row) => sum + getSelectedBaseQuantity(source, row),
    0,
  );
  if (totalBaseQuantity > getSourceRemainingBaseQuantity(source)) {
    message.warning('本次销货数量不能超过销售订单剩余数量');
    return;
  }
  if (
    selected.some(
      (row) =>
        getSelectedBaseQuantity(source, row) >
        Number(row.availableQuantity ?? 0),
    )
  ) {
    message.warning('本次销货数量不能超过批号可用库存');
    return;
  }
  const sourceIndex = tableData.value.findIndex((row) =>
    isSameSourceLine(row, source),
  );
  const nextRows = tableData.value.filter(
    (row) => !isSameSourceLine(row, source),
  );
  const splitRows = selected.map((batch, index) =>
    buildSplitRow(source, batch, index),
  );
  nextRows.splice(
    sourceIndex === -1 ? nextRows.length : sourceIndex,
    0,
    ...splitRows,
  );
  tableData.value = nextRows.map((row, index) => ({ ...row, seq: index + 1 }));
  await gridApi.grid.reloadData(tableData.value);
  batchModalOpen.value = false;
  editingRow.value = undefined;
  selectedBatchKeys.value = [];
  notifyChange();
}

function getSelectedBaseQuantity(source: LineRow, batch: BatchSelection) {
  const unitConversion = Number(source.unitConversion || 1);
  return Number(batch.selectedUnitQuantity ?? 0) * unitConversion;
}

function getSourceRemainingBaseQuantity(source: LineRow) {
  return Number(
    source.sourceRemainingQuantity ?? source.availableQuantity ?? 0,
  );
}

function buildSplitRow(
  source: LineRow,
  batch: BatchSelection,
  index: number,
): LineRow {
  const unitQuantity = Number(batch.selectedUnitQuantity ?? 0);
  const baseQuantity = getSelectedBaseQuantity(source, batch);
  return {
    ...source,
    id: index === 0 ? source.id : undefined,
    batchNo: batch.batchNo,
    batchNumber: batch.batchNumber ?? batch.batchNo,
    productionDate: batch.productionDate,
    expiryDate: batch.expiryDate,
    manufacturerId: batch.manufacturerId,
    manufacturerName: batch.manufacturerName,
    registrationId: batch.registrationId,
    regNumber: batch.regNumber,
    regExpiryDate: batch.regExpiryDate,
    registrationNo: batch.regNumber,
    registrationExpiryDate: batch.regExpiryDate,
    baseQuantity,
    quantity: baseQuantity,
    unitQuantity,
    outQty: unitQuantity,
  };
}

async function handleDelete(row: LineRow) {
  tableData.value = tableData.value
    .filter((item) => item.seq !== row.seq)
    .map((item, index) => ({ ...item, seq: index + 1 }));
  await gridApi.grid.reloadData(tableData.value);
  notifyChange();
}

function notifyChange() {
  skipNextLinesSync.value = true;
  emit('update:lines', [...tableData.value]);
}

function yesNoLabel(value?: boolean) {
  if (value === true) return '是';
  if (value === false) return '否';
  return '-';
}

function handleMatchChange() {
  notifyChange();
}

function validate() {
  if (tableData.value.length === 0) {
    throw new Error('请选择销售订单明细');
  }
  const qtyBySourceLine = new Map<number, number>();
  for (let index = 0; index < tableData.value.length; index++) {
    const item = tableData.value[index] as LineRow;
    if (!item.sourceSalesOrderId || !item.sourceSalesOrderLineId) {
      throw new Error(`第 ${index + 1} 行：来源销售订单不能为空`);
    }
    if (!item.batchNo) {
      throw new Error(`第 ${index + 1} 行：批号不能为空`);
    }
    if (!item.baseQuantity || item.baseQuantity <= 0) {
      throw new Error(`第 ${index + 1} 行：出货数量必须大于0`);
    }
    if (!item.unitId) {
      throw new Error(`第 ${index + 1} 行：单位不能为空`);
    }
    qtyBySourceLine.set(
      item.sourceSalesOrderLineId,
      (qtyBySourceLine.get(item.sourceSalesOrderLineId) ?? 0) +
        Number(item.baseQuantity ?? 0),
    );
  }
  for (const [sourceLineId, quantity] of qtyBySourceLine.entries()) {
    const sourceLine = tableData.value.find(
      (line) => line.sourceSalesOrderLineId === sourceLineId,
    );
    if (
      quantity >
      Number(
        sourceLine?.sourceRemainingQuantity ??
          sourceLine?.availableQuantity ??
          0,
      )
    ) {
      throw new Error(
        `来源销售订单 ${sourceLine?.sourceSalesOrderNumber ?? ''} 的明细数量超过剩余可销货数量`,
      );
    }
  }
}

defineExpose({ importSourceLines, validate });
</script>

<template>
  <div class="w-full">
    <Grid class="w-full">
      <template #sourceSalesOrderNumber="{ row }">
        <span>{{ row.sourceSalesOrderNumber || '-' }}</span>
      </template>

      <template #productName="{ row }">
        <span>{{ row.productName || '-' }}</span>
      </template>

      <template #modelId="{ row }">
        <span>{{ row.modelName || '-' }}</span>
      </template>

      <template #batchNo="{ row }">
        <Button v-if="!disabled" size="small" @click="openBatchModal(row)">
          {{ row.batchNo || '选择批号' }}
        </Button>
        <span v-else>{{ row.batchNo || '-' }}</span>
      </template>

      <template #availableQuantity="{ row }">
        <span>{{
          row.sourceRemainingQuantity ?? row.availableQuantity ?? '-'
        }}</span>
      </template>

      <template #outQty="{ row }">
        <span>{{ row.unitQuantity ?? row.outQty ?? '-' }}</span>
      </template>

      <template #unitPrice="{ row }">
        <span>{{ row.unitPrice ?? '-' }}</span>
      </template>

      <template #unit="{ row }">
        <span>{{ row.unitName || row.unit || '-' }}</span>
      </template>

      <template #productionDate="{ row }">
        <span>{{ row.productionDate || '-' }}</span>
      </template>

      <template #expiryDate="{ row }">
        <span>{{ row.expiryDate || '-' }}</span>
      </template>

      <template #manufacturerName="{ row }">
        <span>{{ row.manufacturerName || '-' }}</span>
      </template>

      <template #registrationNo="{ row }">
        <span>{{ row.registrationNo || row.regNumber || '-' }}</span>
      </template>

      <template #registrationExpiryDate="{ row }">
        <span>{{
          row.registrationExpiryDate || row.regExpiryDate || '-'
        }}</span>
      </template>

      <template #qtyMatch="{ row }">
        <div v-if="!disabled" class="flex items-center gap-2">
          <Radio.Group
            v-model:value="row.qtyMatch"
            button-style="solid"
            size="small"
            @change="handleMatchChange(row)"
          >
            <Radio.Button :value="true">是</Radio.Button>
            <Radio.Button :value="false">否</Radio.Button>
          </Radio.Group>
          <Input
            v-model:value="(row as any).quantityMatchDesc"
            placeholder="描述(可选)"
            @change="notifyChange"
          />
        </div>
        <span v-else>{{ yesNoLabel(row.qtyMatch) }}</span>
      </template>

      <template #packagingMatch="{ row }">
        <div v-if="!disabled" class="flex items-center gap-2">
          <Radio.Group
            v-model:value="row.packagingMatch"
            button-style="solid"
            size="small"
            @change="handleMatchChange(row)"
          >
            <Radio.Button :value="true">是</Radio.Button>
            <Radio.Button :value="false">否</Radio.Button>
          </Radio.Group>
          <Input
            v-model:value="(row as any).packageMatchDesc"
            placeholder="描述(可选)"
            @change="notifyChange"
          />
        </div>
        <span v-else>{{ yesNoLabel(row.packagingMatch) }}</span>
      </template>

      <template #expiryMatch="{ row }">
        <div v-if="!disabled" class="flex items-center gap-2">
          <Radio.Group
            v-model:value="row.expiryMatch"
            button-style="solid"
            size="small"
            @change="handleMatchChange(row)"
          >
            <Radio.Button :value="true">是</Radio.Button>
            <Radio.Button :value="false">否</Radio.Button>
          </Radio.Group>
          <Input
            v-model:value="(row as any).validityMatchDesc"
            placeholder="描述(可选)"
            @change="notifyChange"
          />
        </div>
        <span v-else>{{ yesNoLabel(row.expiryMatch) }}</span>
      </template>

      <template #transportMatch="{ row }">
        <div v-if="!disabled" class="flex items-center gap-2">
          <Radio.Group
            v-model:value="row.transportMatch"
            button-style="solid"
            size="small"
            @change="handleMatchChange(row)"
          >
            <Radio.Button :value="true">是</Radio.Button>
            <Radio.Button :value="false">否</Radio.Button>
          </Radio.Group>
          <Input
            v-model:value="(row as any).transportMatchDesc"
            placeholder="描述(可选)"
            @change="notifyChange"
          />
        </div>
        <span v-else>{{ yesNoLabel(row.transportMatch) }}</span>
      </template>

      <template #actions="{ row }">
        <Button v-if="!disabled" danger size="small" @click="handleDelete(row)">
          <template #icon>
            <IconifyIcon :icon="ACTION_ICON.DELETE" />
          </template>
          删除
        </Button>
      </template>

      <template #bottom>
        <div class="border-border bg-muted mt-2 rounded border p-2">
          <div class="text-muted-foreground flex justify-between text-sm">
            <span class="text-foreground font-medium">合计：</span>
            <span>总金额：{{ totalAmount.toFixed(2) }}</span>
          </div>
        </div>
      </template>
    </Grid>

    <Modal
      v-model:open="batchModalOpen"
      title="选择批号"
      width="1180px"
      :destroy-on-close="true"
      @ok="confirmBatchSelection"
    >
      <div
        v-if="editingRow"
        class="mb-3 grid gap-2 rounded border border-slate-200 bg-slate-50 p-3 text-sm md:grid-cols-4"
      >
        <div>
          <div class="text-xs text-slate-500">来源销售订单</div>
          <div class="font-medium text-slate-800">
            {{ editingRow.sourceSalesOrderNumber || '-' }}
          </div>
        </div>
        <div>
          <div class="text-xs text-slate-500">产品型号</div>
          <div class="font-medium text-slate-800">
            {{ editingRow.modelName || '-' }}
          </div>
        </div>
        <div>
          <div class="text-xs text-slate-500">型号编码</div>
          <div class="font-medium text-slate-800">
            {{ editingRow.modelCode || '-' }}
          </div>
        </div>
        <div>
          <div class="text-xs text-slate-500">订单需出库数量(当前单位)</div>
          <div class="font-medium text-slate-800">
            {{ editingRequiredUnitQuantity }} {{ editingRow.unitName || '' }}
          </div>
        </div>
      </div>
      <div class="mb-3">
        <Input
          v-model:value="batchKeyword"
          allow-clear
          placeholder="输入批号搜索"
        />
      </div>
      <Table
        :columns="batchColumns"
        :data-source="filteredBatchRows"
        :loading="batchLoading"
        :pagination="false"
        :row-key="(row) => row.rowKey"
        :row-selection="batchRowSelection"
        bordered
        size="small"
        table-layout="fixed"
        :scroll="{ x: 1570, y: 360 }"
      />
    </Modal>
  </div>
</template>

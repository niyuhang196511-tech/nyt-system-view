<script lang="ts" setup>
import type { SalesSalesDeliveryApi } from '#/api/sales/sales-delivery';

import { nextTick, onMounted, ref, watch } from 'vue';

import { DatePicker, Input, InputNumber, Select } from 'ant-design-vue';

import { TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { requestClient } from '#/api/request';

import { useFormItemColumns } from '../data';

interface SiteProduct {
  id: number;
  name: string;
}

interface SiteProductModel {
  id: number;
  name: string;
  productId: number;
}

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
  registrationNo?: string;
  registrationExpiryDate?: string;
  manufacturerName?: string;
  [key: string]: any;
}

const props = withDefaults(defineProps<Props>(), {
  lines: () => [],
  disabled: false,
});

const emit = defineEmits(['update:lines']);

const YES_NO_OPTIONS = [
  { label: '是', value: true },
  { label: '否', value: false },
];

type LineRow = SalesSalesDeliveryApi.SalesDeliveryLine & {
  batchOptions?: InventoryBatch[];
  modelOptions?: SiteProductModel[];
  unitOptions?: ProductModelUnit[];
  productId?: number;
  seq?: number;
};

interface Props {
  lines?: SalesSalesDeliveryApi.SalesDeliveryLine[];
  disabled?: boolean;
}

const tableData = ref<LineRow[]>([]);
const productOptions = ref<SiteProduct[]>([]);

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useFormItemColumns(),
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

watch(
  () => props.lines,
  async (lines) => {
    if (!lines) return;
    tableData.value = (lines as LineRow[]).map((line, index) => {
      const outQty = Number(line.outQty ?? line.unitQuantity ?? 1);
      const unitConversion = Number(line.unitConversion ?? 1);
      return {
        ...line,
        seq: line.seq ?? index + 1,
        batchNo: line.batchNo ?? line.batchNumber ?? '',
        batchNumber: line.batchNumber ?? line.batchNo ?? '',
        outQty,
        quantity: Number(line.baseQuantity ?? line.quantity ?? outQty * unitConversion),
        unitName: line.unitName ?? line.unit,
        unit: line.unit ?? line.unitName,
        unitConversion,
        unitQuantity: outQty,
        baseQuantity: Number(line.baseQuantity ?? outQty * unitConversion),
        registrationNo: line.registrationNo ?? (line as any).regNumber ?? '',
        registrationExpiryDate:
          line.registrationExpiryDate ?? (line as any).regExpiryDate,
      } as LineRow;
    });
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

async function handleProductChange(
  productId: number | string | undefined,
  row: LineRow,
) {
  const normalizedId = Number(productId);
  row.productId = Number.isNaN(normalizedId) ? undefined : normalizedId;
  const product = productOptions.value.find((p) => p.id === row.productId);
  row.productName = product?.name ?? '';
  row.modelId = undefined as any;
  row.modelName = undefined;
  row.batchNo = '';
  row.batchNumber = '';
  row.batchOptions = [];
  row.unitId = undefined;
  row.unitName = undefined;
  row.unit = undefined;
  row.unitConversion = 1;
  row.unitOptions = [];
  if (!row.productId) {
    row.modelOptions = [];
    emit('update:lines', [...tableData.value]);
    return;
  }
  try {
    row.modelOptions = await requestClient.get<SiteProductModel[]>(
      `/product/model/list?productId=${row.productId}`,
    );
  } catch {
    row.modelOptions = [];
  }
  emit('update:lines', [...tableData.value]);
}

async function handleModelChange(
  modelId: number | string | undefined,
  row: LineRow,
) {
  const normalizedId = Number(modelId);
  row.modelId = Number.isNaN(normalizedId) ? (undefined as any) : normalizedId;
  const model = (row.modelOptions ?? []).find((m) => m.id === row.modelId);
  row.modelName = model?.name ?? '';
  row.batchNo = '';
  row.batchNumber = '';
  if (!row.modelId) {
    row.batchOptions = [];
    row.unitOptions = [];
    row.unitId = undefined;
    row.unitName = undefined;
    row.unit = undefined;
    row.unitConversion = 1;
    syncRowQuantity(row);
    emit('update:lines', [...tableData.value]);
    return;
  }
  try {
    const batches = await requestClient.get<InventoryBatch[]>(
      '/inventory/inventory/list-by-model',
      { params: { modelId: row.modelId } },
    );
    row.batchOptions = (batches ?? []).map((b) => ({
      ...b,
      batchNo: b.batchNo ?? b.batchNumber ?? '',
      batchNumber: b.batchNumber ?? b.batchNo ?? '',
    }));
  } catch {
    row.batchOptions = [];
  }
  try {
    row.unitOptions = await requestClient.get<ProductModelUnit[]>(
      `/product/model/unit/list?modelId=${row.modelId}`,
    );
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
  syncRowQuantity(row);
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emit('update:lines', [...tableData.value]);
}

function handleBatchChange(batchNo: string | undefined, row: LineRow) {
  const normalizedBatchNo = batchNo ?? '';
  row.batchNo = normalizedBatchNo;
  row.batchNumber = normalizedBatchNo;
  const batch = (row.batchOptions ?? []).find((b) => b.batchNo === normalizedBatchNo);
  if (!batch) {
    row.productionDate = undefined;
    row.expiryDate = undefined;
    row.registrationNo = '';
    row.registrationExpiryDate = undefined;
    row.manufacturerName = '';
    notifyChange();
    return;
  }
  row.productionDate = batch.productionDate;
  row.expiryDate = batch.expiryDate;
  row.registrationNo = batch.registrationNo;
  row.registrationExpiryDate = batch.registrationExpiryDate;
  row.manufacturerName = batch.manufacturerName;
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emit('update:lines', [...tableData.value]);
}

function syncRowQuantity(row: LineRow) {
  row.unitQuantity = Number(row.outQty || 0);
  row.baseQuantity = Number((row.outQty || 0) * Number(row.unitConversion || 1));
  row.quantity = row.baseQuantity;
}

function handleOutQtyChange(row: LineRow) {
  syncRowQuantity(row);
  notifyChange();
}

function handleUnitChange(unitId: number | string | undefined, row: LineRow) {
  const normalizedId = Number(unitId);
  row.unitId = Number.isNaN(normalizedId) ? undefined : normalizedId;
  const unit = (row.unitOptions ?? []).find((u) => u.id === row.unitId);
  row.unitName = unit?.unitName;
  row.unit = unit?.unitName;
  row.unitConversion = Number(unit?.conversionQuantity || 1);
  syncRowQuantity(row);
  notifyChange();
}

function handleAdd() {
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
    outQty: 1,
    quantity: 1,
    unitId: undefined,
    unitName: undefined,
    unitConversion: 1,
    unitQuantity: 1,
    baseQuantity: 1,
    unitPrice: 0,
    unit: '',
    productionDate: undefined,
    expiryDate: undefined,
    manufacturerName: '',
    registrationNo: '',
    registrationExpiryDate: undefined,
    qtyMatch: undefined,
    packagingMatch: undefined,
    expiryMatch: undefined,
    transportMatch: undefined,
  });
  emit('update:lines', [...tableData.value]);
}

function handleDelete(row: LineRow) {
  tableData.value = tableData.value.filter((r) => r.seq !== row.seq);
  emit('update:lines', [...tableData.value]);
}

function notifyChange() {
  emit('update:lines', [...tableData.value]);
}

function validate() {
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i] as LineRow;
    if (!item.productName) {
      throw new Error(`第 ${i + 1} 行：产品名称不能为空`);
    }
    if (!item.modelId) {
      throw new Error(`第 ${i + 1} 行：产品型号不能为空`);
    }
    if (!item.batchNo) {
      throw new Error(`第 ${i + 1} 行：批次号不能为空`);
    }
    if (!item.outQty || item.outQty <= 0) {
      throw new Error(`第 ${i + 1} 行：出货数量必须大于0`);
    }
    if (!item.unitId) {
      throw new Error(`第 ${i + 1} 行：单位不能为空`);
    }
    if (
      item.unitPrice === undefined ||
      item.unitPrice === null ||
      item.unitPrice < 0
    ) {
      throw new Error(`第 ${i + 1} 行：单价不能为负`);
    }
  }
}

defineExpose({ validate });

onMounted(async () => {
  try {
    productOptions.value =
      await requestClient.get<SiteProduct[]>('/product/product/simple-list');
  } catch {
    productOptions.value = [];
  }
  if (tableData.value.length === 0) {
    handleAdd();
  }
});
</script>

<template>
  <Grid class="w-full">
    <template #productName="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.productId"
        :options="productOptions"
        :field-names="{ label: 'name', value: 'id' }"
        class="w-full"
        placeholder="请选择产品"
        show-search
        allow-clear
        @change="handleProductChange($event, row)"
      />
      <span v-else>{{ row.productName || '-' }}</span>
    </template>

    <template #modelId="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.modelId"
        :options="row.modelOptions ?? []"
        :field-names="{ label: 'name', value: 'id' }"
        class="w-full"
        placeholder="请先选择产品"
        show-search
        allow-clear
        @change="handleModelChange($event, row)"
      />
      <span v-else>{{ row.modelName || '-' }}</span>
    </template>

    <template #batchNo="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.batchNo"
        :options="
          (row.batchOptions ?? []).map((b) => ({
            label: b.batchNo,
            value: b.batchNo,
          }))
        "
        class="w-full"
        placeholder="请先选择型号"
        show-search
        allow-clear
        @change="handleBatchChange($event, row)"
      />
      <span v-else>{{ row.batchNo || '-' }}</span>
    </template>

    <template #outQty="{ row }">
      <InputNumber
        v-if="!disabled"
        v-model:value="row.outQty"
        :min="1"
        :precision="0"
        class="w-full"
        @change="handleOutQtyChange(row)"
      />
      <span v-else>{{ row.outQty ?? '-' }}</span>
    </template>

    <template #unitPrice="{ row }">
      <InputNumber
        v-if="!disabled"
        v-model:value="row.unitPrice"
        :min="0"
        :precision="2"
        class="w-full"
        @change="notifyChange"
      />
      <span v-else>{{ row.unitPrice ?? '-' }}</span>
    </template>

    <template #unit="{ row }">
      <Select
        v-if="!disabled"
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
        @change="handleUnitChange($event, row)"
      />
      <span v-else>{{ row.unitName || row.unit || '-' }}</span>
    </template>

    <template #productionDate="{ row }">
      <DatePicker
        v-if="!disabled"
        v-model:value="row.productionDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        class="w-full"
        @change="notifyChange"
      />
      <span v-else>{{ row.productionDate || '-' }}</span>
    </template>

    <template #expiryDate="{ row }">
      <DatePicker
        v-if="!disabled"
        v-model:value="row.expiryDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        class="w-full"
        @change="notifyChange"
      />
      <span v-else>{{ row.expiryDate || '-' }}</span>
    </template>

    <template #manufacturerName="{ row }">
      <Input
        v-if="!disabled"
        v-model:value="row.manufacturerName"
        class="w-full"
        placeholder="生产厂商"
        @change="notifyChange"
      />
      <span v-else>{{ row.manufacturerName || '-' }}</span>
    </template>

    <template #registrationNo="{ row }">
      <Input
        v-if="!disabled"
        v-model:value="row.registrationNo"
        class="w-full"
        placeholder="注册证号"
        @change="notifyChange"
      />
      <span v-else>{{ row.registrationNo || '-' }}</span>
    </template>

    <template #registrationExpiryDate="{ row }">
      <DatePicker
        v-if="!disabled"
        v-model:value="row.registrationExpiryDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        class="w-full"
        @change="notifyChange"
      />
      <span v-else>{{ row.registrationExpiryDate || '-' }}</span>
    </template>

    <template #qtyMatch="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.qtyMatch"
        :options="YES_NO_OPTIONS"
        class="w-full"
        placeholder="请选择"
        allow-clear
        @change="notifyChange"
      />
      <span v-else>{{
        row.qtyMatch === true ? '是' : row.qtyMatch === false ? '否' : '-'
      }}</span>
    </template>

    <template #packagingMatch="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.packagingMatch"
        :options="YES_NO_OPTIONS"
        class="w-full"
        placeholder="请选择"
        allow-clear
        @change="notifyChange"
      />
      <span v-else>{{
        row.packagingMatch === true
          ? '是'
          : row.packagingMatch === false
            ? '否'
            : '-'
      }}</span>
    </template>

    <template #expiryMatch="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.expiryMatch"
        :options="YES_NO_OPTIONS"
        class="w-full"
        placeholder="请选择"
        allow-clear
        @change="notifyChange"
      />
      <span v-else>{{
        row.expiryMatch === true ? '是' : row.expiryMatch === false ? '否' : '-'
      }}</span>
    </template>

    <template #transportMatch="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.transportMatch"
        :options="YES_NO_OPTIONS"
        class="w-full"
        placeholder="请选择"
        allow-clear
        @change="notifyChange"
      />
      <span v-else>{{
        row.transportMatch === true
          ? '是'
          : row.transportMatch === false
            ? '否'
            : '-'
      }}</span>
    </template>

    <template #actions="{ row }">
      <TableAction
        v-if="!disabled"
        :actions="[
          {
            label: '删除',
            type: 'link',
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
      <div class="border-border bg-muted mt-2 rounded border p-2">
        <div class="text-muted-foreground flex justify-between text-sm">
          <span class="text-foreground font-medium">合计：</span>
          <span>
            总金额：{{
              tableData
                .reduce((s, l) => s + (l.outQty || 0) * (l.unitPrice || 0), 0)
                .toFixed(2)
            }}
          </span>
        </div>
      </div>
      <TableAction
        v-if="!disabled"
        class="mt-2 flex justify-center"
        :actions="[{ label: '添加明细', type: 'default', onClick: handleAdd }]"
      />
    </template>
  </Grid>
</template>


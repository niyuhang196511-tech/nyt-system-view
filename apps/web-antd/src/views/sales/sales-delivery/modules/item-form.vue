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

interface InventoryBatch {
  id: number;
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
    lines.forEach((l, i) => {
      (l as LineRow).seq = (l as LineRow).seq ?? i + 1;
    });
    tableData.value = [...lines] as LineRow[];
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

async function handleProductChange(productId: number, row: LineRow) {
  row.productId = productId;
  const product = productOptions.value.find((p) => p.id === productId);
  row.productName = product?.name ?? '';
  row.modelId = undefined as any;
  row.modelName = undefined;
  row.batchNo = '';
  row.batchOptions = [];
  try {
    row.modelOptions = await requestClient.get<SiteProductModel[]>(
      `/site/product/model/list?productId=${productId}`,
    );
  } catch {
    row.modelOptions = [];
  }
  emit('update:lines', [...tableData.value]);
}

async function handleModelChange(modelId: number, row: LineRow) {
  row.modelId = modelId;
  const model = (row.modelOptions ?? []).find((m) => m.id === modelId);
  row.modelName = model?.name ?? '';
  row.batchNo = '';
  try {
    row.batchOptions = await requestClient.get<InventoryBatch[]>(
      '/inventory/inventory/list-by-model',
      { params: { modelId } },
    );
  } catch {
    row.batchOptions = [];
  }
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emit('update:lines', [...tableData.value]);
}

function handleBatchChange(batchNo: string, row: LineRow) {
  row.batchNo = batchNo;
  const batch = (row.batchOptions ?? []).find((b) => b.batchNo === batchNo);
  if (batch) {
    row.productionDate = batch.productionDate;
    row.expiryDate = batch.expiryDate;
    row.registrationNo = batch.registrationNo;
    row.registrationExpiryDate = batch.registrationExpiryDate;
    row.manufacturerName = batch.manufacturerName;
  }
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emit('update:lines', [...tableData.value]);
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
    outQty: 1,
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
      await requestClient.get<SiteProduct[]>('/site/product/list');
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
        @change="notifyChange"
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
      <Input
        v-if="!disabled"
        v-model:value="row.unit"
        class="w-full"
        placeholder="单位"
        @change="notifyChange"
      />
      <span v-else>{{ row.unit || '-' }}</span>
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

<script lang="ts" setup>
import type { SalesPurchaseReturnApi } from '#/api/sales/purchase-return';

import { nextTick, onMounted, ref, watch } from 'vue';

import { Input, InputNumber, Select } from 'ant-design-vue';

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

type LineRow = SalesPurchaseReturnApi.PurchaseReturnLine & {
  modelOptions?: SiteProductModel[];
  productId?: number;
  seq?: number;
};

interface Props {
  lines?: SalesPurchaseReturnApi.PurchaseReturnLine[];
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  lines: () => [],
  disabled: false,
});

const emit = defineEmits(['update:lines']);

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

function calcTotalPrice(row: LineRow) {
  row.totalPrice = (row.quantity || 0) * (row.unitPrice || 0);
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emit('update:lines', [...tableData.value]);
}

function emitLines() {
  emit('update:lines', [...tableData.value]);
}

async function handleProductChange(productId: number, row: LineRow) {
  row.productId = productId;
  const product = productOptions.value.find((p) => p.id === productId);
  row.productName = product?.name ?? '';
  row.modelId = undefined as any;
  row.modelName = undefined;
  try {
    row.modelOptions = await requestClient.get<SiteProductModel[]>(
      `/site/product/model/list?productId=${productId}`,
    );
  } catch {
    row.modelOptions = [];
  }
  emitLines();
}

function handleModelChange(modelId: number, row: LineRow) {
  row.modelId = modelId;
  const model = (row.modelOptions ?? []).find((m) => m.id === modelId);
  row.modelName = model?.name ?? '';
  emitLines();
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
    quantity: 1,
    unitPrice: 0,
    totalPrice: 0,
  });
  emitLines();
}

function handleDelete(row: LineRow) {
  tableData.value = tableData.value.filter((r) => r.seq !== row.seq);
  emitLines();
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
    if (!item.quantity || item.quantity <= 0) {
      throw new Error(`第 ${i + 1} 行：数量必须大于0`);
    }
    if (!item.unitPrice || item.unitPrice <= 0) {
      throw new Error(`第 ${i + 1} 行：单价必须大于0`);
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
      <Input
        v-if="!disabled"
        v-model:value="row.batchNo"
        placeholder="请输入批次号"
        @change="emitLines"
      />
      <span v-else>{{ row.batchNo || '-' }}</span>
    </template>

    <template #quantity="{ row }">
      <InputNumber
        v-if="!disabled"
        v-model:value="row.quantity"
        :min="1"
        :precision="0"
        class="w-full"
        @change="calcTotalPrice(row)"
      />
      <span v-else>{{ row.quantity ?? '-' }}</span>
    </template>

    <template #unitPrice="{ row }">
      <InputNumber
        v-if="!disabled"
        v-model:value="row.unitPrice"
        :min="0"
        :precision="2"
        class="w-full"
        @change="calcTotalPrice(row)"
      />
      <span v-else>{{ row.unitPrice ?? '-' }}</span>
    </template>

    <template #remark="{ row }">
      <Input
        v-if="!disabled"
        v-model:value="row.remark"
        placeholder="请输入备注"
        @change="emitLines"
      />
      <span v-else>{{ row.remark || '-' }}</span>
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
            总价：{{
              tableData.reduce((s, l) => s + (l.totalPrice || 0), 0).toFixed(2)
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

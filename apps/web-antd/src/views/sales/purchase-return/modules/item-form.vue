<script lang="ts" setup>
import type { SalesPurchaseReturnApi } from '#/api/sales/purchase-return';

import { nextTick, ref, watch } from 'vue';

import { Input, InputNumber } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';

import { useFormItemColumns } from '../data';

type LineRow = SalesPurchaseReturnApi.PurchaseReturnLine & {
  productId?: number;
  seq?: number;
  unit?: string;
  unitName?: string;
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

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useFormItemColumns(),
    columnConfig: { resizable: true },
    customConfig: {
      storage: true,
      storageKey: 'sales-purchase-return-item-columns',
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

watch(
  () => props.lines,
  async (lines) => {
    if (!lines) return;
    tableData.value = (lines as LineRow[]).map((line, index) => {
      const quantity = Number(line.returnQuantity ?? line.quantity ?? 1);
      return {
        ...line,
        seq: line.seq ?? index + 1,
        quantity,
        returnQuantity: quantity,
        batchNo: line.batchNo ?? line.batchNumber ?? '',
        batchNumber: line.batchNumber ?? line.batchNo ?? '',
        unitName: line.unitName ?? line.unit,
        unit: line.unit ?? line.unitName,
        unitQuantity: quantity,
        baseQuantity: quantity,
        availableQuantity: Number(line.availableQuantity ?? quantity),
        totalPrice: Number(
          line.totalPrice ?? quantity * Number(line.unitPrice ?? 0),
        ),
      } as LineRow;
    });
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

function calcTotalPrice(row: LineRow) {
  const quantity = Number(row.returnQuantity ?? row.quantity ?? 0);
  row.quantity = quantity;
  row.unitQuantity = quantity;
  row.baseQuantity = quantity;
  row.totalPrice = quantity * (row.unitPrice || 0);
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emit('update:lines', [...tableData.value]);
}

function emitLines() {
  emit('update:lines', [...tableData.value]);
}

function handleDelete(row: LineRow) {
  tableData.value = tableData.value.filter((r) => r.seq !== row.seq);
  emitLines();
}

function validate() {
  if (tableData.value.length === 0) {
    throw new Error('请先选择采购入库明细');
  }
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i] as LineRow;
    const quantity = Number(item.returnQuantity ?? 0);
    const availableQuantity = Number(item.availableQuantity ?? quantity);
    if (!item.inboundLineId) {
      throw new Error(`第 ${i + 1} 行：来源入库明细不能为空`);
    }
    if (!quantity || quantity <= 0) {
      throw new Error(`第 ${i + 1} 行：退货数量必须大于0`);
    }
    if (quantity > availableQuantity) {
      throw new Error(`第 ${i + 1} 行：退货数量不能超过可退数量`);
    }
  }
}

defineExpose({ validate });
</script>

<template>
  <Grid class="w-full">
    <template #productName="{ row }">
      <span>{{ row.productName || '-' }}</span>
    </template>

    <template #modelId="{ row }">
      <span>{{ row.modelName || '-' }}</span>
    </template>

    <template #batchNo="{ row }">
      <span>{{ row.batchNo || '-' }}</span>
    </template>

    <template #quantity="{ row }">
      <InputNumber
        v-if="!disabled"
        v-model:value="row.returnQuantity"
        :min="1"
        :max="row.availableQuantity || undefined"
        :precision="0"
        class="w-full"
        @change="calcTotalPrice(row)"
      />
      <span v-else>{{ row.returnQuantity ?? row.quantity ?? '-' }}</span>
    </template>

    <template #unit="{ row }">
      <span>{{ row.unitName || row.unit || '-' }}</span>
    </template>

    <template #unitPrice="{ row }">
      <span>{{ row.unitPrice ?? '-' }}</span>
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
            icon: ACTION_ICON.DELETE,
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
      <TableAction class="mt-2 flex justify-center" :actions="[]" />
    </template>
  </Grid>
</template>

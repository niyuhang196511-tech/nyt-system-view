<script lang="ts" setup>
import type { SalesSalesInvoiceApi } from '#/api/sales/sales-invoice';

import { nextTick, ref, watch } from 'vue';

import { Input, InputNumber, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { voidSalesInvoiceLine } from '#/api/sales/sales-invoice';

import { useFormItemColumns } from '../data';

type LineRow = SalesSalesInvoiceApi.SalesInvoiceLine & {
  deliveryId?: number;
  deliveryOrderNumber?: string;
  seq?: number;
  unit?: string;
};

interface Props {
  disabled?: boolean;
  invoiceStatus?: number;
  lines?: SalesSalesInvoiceApi.SalesInvoiceLine[];
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  invoiceStatus: undefined,
  lines: () => [],
});

const emit = defineEmits(['lineVoided', 'update:lines']);

const tableData = ref<LineRow[]>([]);

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    autoResize: true,
    border: true,
    columnConfig: { resizable: true },
    columns: useFormItemColumns(),
    customConfig: {
      storage: true,
      storageKey: 'sales-sales-invoice-item-columns',
    },
    data: tableData.value,
    minHeight: 200,
    pagerConfig: { enabled: false },
    rowConfig: {
      isHover: true,
      keyField: 'seq',
    },
    toolbarConfig: { enabled: false },
  },
});

watch(
  () => props.lines,
  async (lines) => {
    tableData.value = (lines ?? []).map((line, index) => {
      const quantity = Number(
        line.invoiceQuantity ?? line.baseQuantity ?? line.quantity ?? 1,
      );
      return {
        ...line,
        baseQuantity: Number(line.baseQuantity ?? quantity),
        invoiceQuantity: quantity,
        quantity,
        seq: line.seq ?? index + 1,
        totalPrice: Number(
          line.totalPrice ?? quantity * Number(line.unitPrice ?? 0),
        ),
        unit: line.unit ?? line.unitName,
        unitName: line.unitName ?? line.unit,
        unitQuantity: Number(line.unitQuantity ?? quantity),
      } as LineRow;
    });
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

function emitRows() {
  emit('update:lines', [...tableData.value]);
}

function calcTotalPrice(row: LineRow) {
  const quantity = Number(row.invoiceQuantity || 0);
  row.quantity = quantity;
  row.unitQuantity = quantity;
  row.baseQuantity = quantity;
  row.totalPrice = quantity * Number(row.unitPrice || 0);
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emitRows();
}

function handleDelete(row: LineRow) {
  tableData.value = tableData.value.filter((r) => r.seq !== row.seq);
  emitRows();
}

async function handleVoidLine(row: LineRow) {
  if (!row.id) return;
  await voidSalesInvoiceLine(row.id);
  emit('lineVoided');
}

function validate() {
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i] as LineRow;
    if (!item.deliveryLineId) {
      throw new Error(`第 ${i + 1} 行：请选择来源销货单明细`);
    }
    if (!item.modelId) {
      throw new Error(`第 ${i + 1} 行：产品型号不能为空`);
    }
    if (!item.invoiceQuantity || item.invoiceQuantity <= 0) {
      throw new Error(`第 ${i + 1} 行：开票数量必须大于0`);
    }
    if (
      item.availableQuantity &&
      item.invoiceQuantity > item.availableQuantity
    ) {
      throw new Error(`第 ${i + 1} 行：开票数量不能超过可开票数量`);
    }
    if (!item.unitId) {
      throw new Error(`第 ${i + 1} 行：单位不能为空`);
    }
    if (
      item.unitPrice === undefined ||
      item.unitPrice === null ||
      item.unitPrice < 0
    ) {
      throw new Error(`第 ${i + 1} 行：单价不能为负数`);
    }
  }
}

defineExpose({ validate });
</script>

<template>
  <Grid class="w-full">
    <template #deliveryOrderNumber="{ row }">
      <span>{{ row.deliveryOrderNumber || '-' }}</span>
    </template>

    <template #productName="{ row }">
      <span>{{ row.productName || '-' }}</span>
    </template>

    <template #modelId="{ row }">
      <span>{{ row.modelName || '-' }}</span>
    </template>

    <template #quantity="{ row }">
      <InputNumber
        v-if="!disabled"
        v-model:value="row.invoiceQuantity"
        :max="row.availableQuantity || undefined"
        :min="1"
        :precision="0"
        class="w-full"
        @change="calcTotalPrice(row)"
      />
      <span v-else>{{ row.invoiceQuantity ?? '-' }}</span>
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
        allow-clear
        placeholder="备注"
        @change="emitRows"
      />
      <span v-else>{{ row.remark || '-' }}</span>
    </template>

    <template #voidStatus="{ row }">
      <Tag
        v-if="props.invoiceStatus === 1 || props.invoiceStatus === 2"
        :color="row.isVoided ? 'red' : 'green'"
      >
        {{ row.isVoided ? '已冲红' : '未冲红' }}
      </Tag>
      <span v-else>-</span>
    </template>

    <template #actions="{ row }">
      <TableAction
        v-if="!disabled || (props.invoiceStatus === 1 && !row.isVoided)"
        :actions="[
          ...(disabled
            ? [
                {
                  label: '冲红',
                  type: 'link',
                  icon: 'lucide:rotate-ccw',
                  danger: true,
                  popConfirm: {
                    title: '确认冲红该行吗？',
                    confirm: handleVoidLine.bind(null, row),
                  },
                },
              ]
            : [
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
              ]),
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
    </template>
  </Grid>
</template>

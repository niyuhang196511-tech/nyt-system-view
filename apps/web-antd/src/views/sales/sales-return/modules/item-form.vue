<script lang="ts" setup>
import type { SalesSalesReturnApi } from '#/api/sales/sales-return';

import { nextTick, ref, watch } from 'vue';

import { Input, InputNumber } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';

import { useFormItemColumns } from '../data';

type LineRow = SalesSalesReturnApi.SalesReturnLine & {
  productId?: number;
  seq?: number;
  unit?: string;
  unitName?: string;
};

interface Props {
  lines?: SalesSalesReturnApi.SalesReturnLine[];
  disabled?: boolean;
  returnType?: number;
}

const props = withDefaults(defineProps<Props>(), {
  lines: () => [],
  disabled: false,
  returnType: undefined,
});

const emit = defineEmits(['update:lines']);

const tableData = ref<LineRow[]>([]);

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

/** 监听外部传入的明细数据 */
watch(
  () => props.lines,
  async (lines) => {
    if (!lines) return;
    tableData.value = (lines as LineRow[]).map((line, index) => {
      const quantity = Number(line.unitQuantity ?? line.quantity ?? 1);
      const unitConversion = Number(line.unitConversion ?? 1);
      return {
        ...line,
        seq: line.seq ?? index + 1,
        quantity,
        returnQuantity: Number(line.returnQuantity ?? quantity),
        batchNo: line.batchNo ?? line.batchNumber ?? '',
        batchNumber: line.batchNumber ?? line.batchNo ?? '',
        unitName: line.unitName ?? line.unit,
        unit: line.unit ?? line.unitName,
        unitConversion,
        unitQuantity: quantity,
        baseQuantity: Number(line.baseQuantity ?? quantity * unitConversion),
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

/** 计算总价并通知父组件 */
function calcTotalPrice(row: LineRow) {
  const unitConversion = Number(row.unitConversion ?? 1);
  const quantity = Number(row.quantity || 0);
  row.unitQuantity = quantity;
  row.baseQuantity = Number(quantity * unitConversion);
  row.returnQuantity = row.baseQuantity;
  row.totalPrice = quantity * (row.unitPrice || 0);
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emit('update:lines', [...tableData.value]);
}

/** 删除明细行 */
function handleDelete(row: LineRow) {
  tableData.value = tableData.value.filter((r) => r.seq !== row.seq);
  emit('update:lines', [...tableData.value]);
}

/** 通知父组件数据变更 */
function emitUpdate() {
  emit('update:lines', [...tableData.value]);
}

/** 表单校验 */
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
    if (!item.quantity || item.quantity <= 0) {
      throw new Error(`第 ${i + 1} 行：退货数量必须大于0`);
    }
    if (item.availableQuantity && item.quantity > item.availableQuantity) {
      throw new Error(`第 ${i + 1} 行：数量不能超过可退货数量`);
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
        v-if="!disabled && props.returnType === 1"
        v-model:value="row.quantity"
        :min="1"
        :max="row.availableQuantity || undefined"
        :precision="0"
        class="w-full"
        @change="calcTotalPrice(row)"
      />
      <span v-else>{{ row.quantity ?? '-' }}</span>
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
        allow-clear
        @change="emitUpdate"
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

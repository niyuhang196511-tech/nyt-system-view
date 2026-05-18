<script lang="ts" setup>
import type { SalesSalesReturnApi } from '#/api/sales/sales-return';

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

interface ProductModelUnit {
  id: number;
  unitName: string;
  conversionQuantity: number;
  isDefault?: boolean | number;
}

type LineRow = SalesSalesReturnApi.SalesReturnLine & {
  modelOptions?: SiteProductModel[];
  unitOptions?: ProductModelUnit[];
  productId?: number;
  unitName?: string;
  unit?: string;
  seq?: number;
};

interface Props {
  lines?: SalesSalesReturnApi.SalesReturnLine[];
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
        returnQuantity: quantity,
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
  row.unitQuantity = Number(row.quantity || 0);
  row.baseQuantity = Number((row.quantity || 0) * unitConversion);
  row.returnQuantity = row.baseQuantity;
  row.totalPrice = (row.quantity || 0) * (row.unitPrice || 0);
  const idx = tableData.value.findIndex((r) => r.seq === row.seq);
  if (idx !== -1) {
    tableData.value[idx] = { ...row };
  }
  emit('update:lines', [...tableData.value]);
}

/** 处理产品变更 */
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
      `/product/model/list`,
      { params: { productId } },
    );
  } catch {
    row.modelOptions = [];
  }
  emit('update:lines', [...tableData.value]);
}

/** 处理型号变更 */
async function handleModelChange(
  modelId: number | string | undefined,
  row: LineRow,
) {
  const normalizedId = Number(modelId);
  row.modelId = Number.isNaN(normalizedId) ? (undefined as any) : normalizedId;
  const model = (row.modelOptions ?? []).find((m) => m.id === row.modelId);
  row.modelName = model?.name ?? '';
  if (!row.modelId) {
    row.unitOptions = [];
    row.unitId = undefined;
    row.unitName = undefined;
    row.unit = undefined;
    row.unitConversion = 1;
    calcTotalPrice(row);
    return;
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
  calcTotalPrice(row);
}

function handleUnitChange(unitId: number | string | undefined, row: LineRow) {
  const normalizedId = Number(unitId);
  row.unitId = Number.isNaN(normalizedId) ? undefined : normalizedId;
  const unit = (row.unitOptions ?? []).find((u) => u.id === row.unitId);
  row.unitName = unit?.unitName;
  row.unit = unit?.unitName;
  row.unitConversion = Number(unit?.conversionQuantity || 1);
  calcTotalPrice(row);
}

function handleBatchNoChange(row: LineRow) {
  row.batchNumber = row.batchNo;
  emit('update:lines', [...tableData.value]);
}

/** 添加明细行 */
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
    quantity: 1,
    returnQuantity: 1,
    unitId: undefined,
    unitName: undefined,
    unit: '',
    unitConversion: 1,
    unitQuantity: 1,
    baseQuantity: 1,
    unitPrice: 0,
    totalPrice: 0,
    remark: '',
  });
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
      throw new Error(`第 ${i + 1} 行：数量必须大于0`);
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
        v-if="!disabled && !row.deliveryLineId"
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
        v-if="!disabled && !row.deliveryLineId"
        v-model:value="row.batchNo"
        placeholder="请输入批次号"
        allow-clear
        @change="handleBatchNoChange(row)"
      />
      <span v-else>{{ row.batchNo || '-' }}</span>
    </template>

    <template #quantity="{ row }">
      <InputNumber
        v-if="!disabled"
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
      <Select
        v-if="!disabled && !row.deliveryLineId"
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

    <template #unitPrice="{ row }">
      <InputNumber
        v-if="!disabled && !row.deliveryLineId"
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


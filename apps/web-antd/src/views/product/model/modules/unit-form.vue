<script lang="ts" setup>
import type { VxeTableEvents, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductModelApi } from '#/api/product/model';

import { nextTick, ref, watch } from 'vue';

import { Checkbox, Input, InputNumber } from 'ant-design-vue';

import { TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';

import { useUnitColumns } from '../data';

interface Props {
  items?: ProductModelApi.ProductModelUnit[];
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  disabled: false,
});

const emit = defineEmits(['update:items']);

const tableData = ref<(ProductModelApi.ProductModelUnit & { _seq?: number })[]>(
  [],
);

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useUnitColumns(props.disabled),
    data: [],
    minHeight: 200,
    autoResize: true,
    border: true,
    rowConfig: { keyField: '_seq', isHover: true, useKey: true, drag: true },
    pagerConfig: { enabled: false },
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<ProductModelApi.ProductModelUnit>,
  gridEvents: {
    rowDragend: (params: Parameters<VxeTableEvents.RowDragend>[0]) => {
      const oldItem = tableData.value[params._index.oldIndex];
      const newItem = tableData.value[params._index.newIndex];

      if (!oldItem || !newItem) return;
      [
        tableData.value[params._index.newIndex],
        tableData.value[params._index.oldIndex],
      ] = [oldItem, newItem];
      gridApi.grid.reloadData(tableData.value);
      emit('update:items', [...tableData.value]);
    },
  },
});

watch(
  () => props.items,
  async (items) => {
    if (!items) return;
    tableData.value = items.map((item, index) => ({ ...item, _seq: index }));
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

function handleAdd() {
  const newRow = {
    modelId: 0,
    unitName: '',
    conversionQuantity: 1,
    isDefault: tableData.value.length === 0,
    _seq: Date.now(),
  };
  tableData.value.push(newRow);
  gridApi.grid.reloadData(tableData.value);
  emit('update:items', [...tableData.value]);
}

function handleDelete(row: any) {
  tableData.value = tableData.value.filter((item) => item._seq !== row._seq);
  gridApi.grid.reloadData(tableData.value);
  emit('update:items', [...tableData.value]);
}

function handleSetDefault(row: any) {
  tableData.value.forEach((item) => {
    item.isDefault = item._seq === row._seq;
    if (item.isDefault) {
      item.conversionQuantity = 1;
    }
  });
  gridApi.grid.reloadData(tableData.value);
  emit('update:items', [...tableData.value]);
}

function validate(): void {
  const defaultUnits = tableData.value.filter((item) => item.isDefault);
  if (defaultUnits.length === 0 && tableData.value.length > 0) {
    throw new Error('单位列表中必须设置一个默认单位');
  }
  if (defaultUnits.length > 1) {
    throw new Error('单位列表中只能有一个默认单位');
  }
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i]!;
    if (!item.unitName) {
      throw new Error(`单位第 ${i + 1} 行：单位名称不能为空`);
    }
    if (
      !item.conversionQuantity ||
      item.conversionQuantity <= 0 ||
      !Number.isInteger(item.conversionQuantity)
    ) {
      throw new Error(`单位第 ${i + 1} 行：换算数量必须为正整数`);
    }
    if (item.isDefault && item.conversionQuantity !== 1) {
      throw new Error(`单位第 ${i + 1} 行：默认单位的换算数量必须为1`);
    }
  }
}

function getData(): ProductModelApi.ProductModelUnit[] {
  return tableData.value.map(
    ({ _seq: _, ...item }) => item as ProductModelApi.ProductModelUnit,
  );
}

defineExpose({ validate, getData });
</script>

<template>
  <div class="w-full">
    <Grid class="w-full">
      <template #unitName="{ row }">
        <Input
          v-if="!disabled"
          v-model:value="row.unitName"
          placeholder="请输入单位名称"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.unitName || '-' }}</span>
      </template>
      <template #conversionQuantity="{ row }">
        <InputNumber
          v-if="!disabled"
          v-model:value="row.conversionQuantity"
          :min="1"
          :precision="0"
          :disabled="row.isDefault as boolean"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.conversionQuantity }}</span>
      </template>
      <template #isDefault="{ row }">
        <Checkbox
          v-if="!disabled"
          :checked="row.isDefault as boolean"
          value="number"
          @change="handleSetDefault(row)"
        />
        <span v-else>{{ row.isDefault ? '是' : '否' }}</span>
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '删除',
              type: 'link',
              danger: true,
              popConfirm: {
                title: '确认删除该单位吗？',
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <div v-if="!disabled" class="mt-2 flex justify-center">
      <TableAction
        :actions="[{ label: '添加单位', type: 'default', onClick: handleAdd }]"
      />
    </div>
  </div>
</template>

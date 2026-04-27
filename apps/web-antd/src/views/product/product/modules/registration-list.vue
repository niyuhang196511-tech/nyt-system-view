<script lang="ts" setup>
import type { VxeTableEvents, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductApi } from '#/api/product/product';

import { nextTick, ref, watch } from 'vue';

import { DatePicker, Input } from 'ant-design-vue';

import { TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { ACTION_ICON } from '#/components/table-action/icons';

import { useRegistrationColumns } from '../data';

interface Props {
  items?: ProductApi.ProductRegistration[];
  disabled?: boolean;
  productName?: string;
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  disabled: false,
  productName: '',
});

const emit = defineEmits(['update:items']);

const tableData = ref<ProductApi.ProductRegistration[]>([]);

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useRegistrationColumns(props.disabled),
    data: [],
    minHeight: 200,
    autoResize: true,
    border: true,
    rowConfig: { keyField: '_seq', isHover: true, drag: true, useKey: true },
    pagerConfig: { enabled: false },
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<ProductApi.ProductRegistration>,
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
    tableData.value = items.map((item, index) => ({
      ...item,
      // sort: item.sort ?? index + 1,
      _seq: index,
    }));
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

function handleAdd() {
  const newRow: ProductApi.ProductRegistration & { _seq?: number } =
    tableData.value.length > 0
      ? ({
          productId: 0,
          ...tableData.value[0],
          _seq: Date.now(),
        } as typeof newRow)
      : {
          productId: 0,
          productName: props.productName || '',
          regName: '',
          regNumber: '',
          regFileUrl: '',
          regApprovalDate: '',
          regExpiryDate: '',
          _seq: Date.now(),
        };
  tableData.value.unshift(newRow as any);
  gridApi.grid.reloadData(tableData.value);
  emit('update:items', [...tableData.value]);
}

function handleDelete(row: any) {
  tableData.value = tableData.value.filter(
    (item: any) => item._seq !== row._seq,
  );
  gridApi.grid.reloadData(tableData.value);
  emit('update:items', [...tableData.value]);
}

function validate(): void {
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i]!;
    if (!item.productName) {
      throw new Error(`注册证第 ${i + 1} 行：产品名称不能为空`);
    }
    if (!item.regName) {
      throw new Error(`注册证第 ${i + 1} 行：注册证名称不能为空`);
    }
    if (!item.regNumber) {
      throw new Error(`注册证第 ${i + 1} 行：注册证号不能为空`);
    }
    if (!item.regApprovalDate) {
      throw new Error(`注册证第 ${i + 1} 行：批准日期不能为空`);
    }
    if (!item.regExpiryDate) {
      throw new Error(`注册证第 ${i + 1} 行：到期日期不能为空`);
    }
    if (!item.regFileUrl) {
      throw new Error(`注册证第 ${i + 1} 行：注册证文件不能为空`);
    }
  }
}

function getData(): ProductApi.ProductRegistration[] {
  return tableData.value.map(({ _seq: _, ...item }: any) => item);
}

defineExpose({ validate, getData });
</script>

<template>
  <div class="w-full">
    <Grid class="w-full">
      <template #productName="{ row }">
        <Input
          v-if="!disabled"
          v-model:value="row.productName"
          placeholder="请输入注册证名称"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.productName || '-' }}</span>
      </template>
      <template #regName="{ row }">
        <Input
          v-if="!disabled"
          v-model:value="row.regName"
          placeholder="请输入注册证名称"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.regName || '-' }}</span>
      </template>
      <template #regNumber="{ row }">
        <Input
          v-if="!disabled"
          v-model:value="row.regNumber"
          placeholder="请输入注册证号"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.regNumber || '-' }}</span>
      </template>
      <template #regApprovalDate="{ row }">
        <DatePicker
          v-if="!disabled"
          v-model:value="row.regApprovalDate"
          value-format="YYYY-MM-DD"
          placeholder="批准日期"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.regApprovalDate || '-' }}</span>
      </template>
      <template #regExpiryDate="{ row }">
        <DatePicker
          v-if="!disabled"
          v-model:value="row.regExpiryDate"
          value-format="YYYY-MM-DD"
          placeholder="到期日期"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.regExpiryDate || '-' }}</span>
      </template>
      <template #regFileUrl="{ row }">
        <FileUpload
          v-if="!disabled"
          v-model:model-value="row.regFileUrl"
          :max-number="1"
          :show-description="false"
          class="w-full min-w-[180px]"
          @change="emit('update:items', [...tableData])"
        />
        <a
          v-else-if="row.regFileUrl"
          :href="row.regFileUrl"
          target="_blank"
          class="text-primary"
        >
          查看文件
        </a>
        <span v-else>-</span>
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '删除',
              type: 'link',
              danger: true,
              icon: ACTION_ICON.DELETE,
              popConfirm: {
                title: '确认删除该注册证吗？',
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <div v-if="!disabled" class="mt-2 flex justify-center">
      <TableAction
        :actions="[
          { label: '添加注册证', type: 'default', onClick: handleAdd },
        ]"
      />
    </div>
  </div>
</template>

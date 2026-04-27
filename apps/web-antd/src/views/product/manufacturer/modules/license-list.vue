<script lang="ts" setup>
import type { VxeTableEvents, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ManufacturerApi } from '#/api/product/manufacturer';

import { nextTick, ref, watch } from 'vue';

import { DatePicker, Input } from 'ant-design-vue';

import { TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { ACTION_ICON } from '#/components/table-action/icons';

import { useLicenseColumns } from '../data';

interface Props {
  items?: ManufacturerApi.ManufacturerLicense[];
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  items: () => [],
  disabled: false,
});

const emit = defineEmits(['update:items']);

const tableData = ref<
  (ManufacturerApi.ManufacturerLicense & { _seq?: number })[]
>([]);

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useLicenseColumns(props.disabled),
    data: [],
    minHeight: 200,
    autoResize: true,
    border: true,
    rowConfig: {
      keyField: '_seq',
      isHover: true,
      useKey: true,
      drag: true,
    },
    pagerConfig: { enabled: false },
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<ManufacturerApi.ManufacturerLicense>,
  gridEvents: {
    rowDragend: (d: Parameters<VxeTableEvents.RowDragend>[0]) => {
      const oldItem = tableData.value[d._index.oldIndex];
      const newItem = tableData.value[d._index.newIndex];

      if (!oldItem || !newItem) return;
      [tableData.value[d._index.newIndex], tableData.value[d._index.oldIndex]] =
        [oldItem, newItem];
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
      _seq: index,
    }));
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

function handleAdd() {
  const newRow = {
    manufacturerId: 0,
    licenseNumber: '',
    licenseFileUrl: '',
    approvalDate: '',
    expiryDate: '',
    sort: tableData.value.length + 1,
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

function validate(): void {
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i]!;
    if (!item.licenseNumber) {
      throw new Error(`许可证第 ${i + 1} 行：许可证号不能为空`);
    }
  }
}

function getData(): ManufacturerApi.ManufacturerLicense[] {
  return tableData.value.map(
    ({ _seq: _, ...item }) => item as ManufacturerApi.ManufacturerLicense,
  );
}

defineExpose({ validate, getData });
</script>

<template>
  <div class="w-full">
    <Grid class="w-full">
      <template #licenseNumber="{ row }">
        <Input
          v-if="!disabled"
          v-model:value="row.licenseNumber"
          placeholder="请输入许可证号"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.licenseNumber || '-' }}</span>
      </template>
      <template #approvalDate="{ row }">
        <DatePicker
          v-if="!disabled"
          v-model:value="row.approvalDate"
          value-format="YYYY-MM-DD"
          placeholder="批准日期"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.approvalDate || '-' }}</span>
      </template>
      <template #expiryDate="{ row }">
        <DatePicker
          v-if="!disabled"
          v-model:value="row.expiryDate"
          value-format="YYYY-MM-DD"
          placeholder="到期日期"
          class="w-full"
          @change="emit('update:items', [...tableData])"
        />
        <span v-else>{{ row.expiryDate || '-' }}</span>
      </template>
      <template #licenseFileUrl="{ row }">
        <FileUpload
          v-if="!disabled"
          v-model:model-value="row.licenseFileUrl"
          :max-number="1"
          :show-description="false"
          class="w-full min-w-[180px]"
          @change="emit('update:items', [...tableData])"
        />
        <a
          v-else-if="row.licenseFileUrl"
          :href="row.licenseFileUrl"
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
              icon: ACTION_ICON.DELETE,
              danger: true,
              popConfirm: {
                title: '确认删除该许可证吗？',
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
          { label: '添加许可证', type: 'default', onClick: handleAdd },
        ]"
      />
    </div>
  </div>
</template>

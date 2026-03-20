<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemBusinessScopeApi } from '#/api/system/businessscope';

import { ref, watchEffect } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';

import { useGridColumns } from '../data';

interface IProps {
  title: string;
  list?: Array<SystemBusinessScopeApi.BusinessScope>;
}

const props = withDefaults(defineProps<IProps>(), {
  list: () => [] as Array<SystemBusinessScopeApi.BusinessScope>,
});

const checkedIds = ref<number[]>([]);
function handleRowCheckboxChange({
  records,
}: {
  records: SystemBusinessScopeApi.BusinessScope[];
}) {
  checkedIds.value = records.map((item) => item.id!);
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useGridColumns(),
    pagerConfig: {
      enabled: false,
    },
    rowConfig: {
      keyField: 'id',
      isHover: true,
      isCurrent: true,
    },
    toolbarConfig: {
      enabled: false,
    },
  } as VxeTableGridOptions<SystemBusinessScopeApi.BusinessScope>,
  gridEvents: {
    checkboxAll: handleRowCheckboxChange,
    checkboxChange: handleRowCheckboxChange,
  },
});

watchEffect(() => {
  gridApi.setGridOptions({ data: props.list });
});

defineExpose({
  handleCheckIds() {
    return checkedIds.value;
  },
  handleSetCheckedIds(ids: number[]) {
    const records = props.list.filter((item) => ids.includes(item.id!));
    gridApi.grid.setCheckboxRow(records, true);
    handleRowCheckboxChange({ records });
  },
});
</script>
<template>
  <Grid :title="title" />
</template>

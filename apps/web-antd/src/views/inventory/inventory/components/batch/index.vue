<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { InventoryApi } from '#/api/inventory/inventory';

import { watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getInventoryListByModel } from '#/api/inventory/inventory';

import OperationDrawer from '../../modules/operation-drawer.vue';
import { useGridColumns } from './data';

defineOptions({ name: 'InventoryBatchComponent' });

const props = withDefaults(defineProps<IProps>(), {
  modelId: null,
});

interface IProps {
  modelId?: null | number;
}

const [OperationModal, operationModalApi] = useVbenModal({
  connectedComponent: OperationDrawer,
  destroyOnClose: true,
});

function handleRefresh() {
  gridApi.query();
}

function handleViewOperations(row: InventoryApi.Inventory) {
  operationModalApi.setData(row).open();
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useGridColumns(),
    height: '600px',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async () => {
          if (!props.modelId) {
            return [];
          }
          return await getInventoryListByModel(props.modelId, true);
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
    pagerConfig: {
      enabled: false,
    },
  } as VxeTableGridOptions<InventoryApi.Inventory>,
});

watch(
  () => props.modelId,
  () => {
    handleRefresh();
  },
);
</script>

<template>
  <OperationModal />
  <Grid table-title="产品批次管理">
    <template #actions="{ row }">
      <TableAction
        :actions="[
          {
            label: '操作记录',
            type: 'link',
            icon: ACTION_ICON.VIEW,
            auth: ['inventory:inventory:query'],
            onClick: handleViewOperations.bind(null, row),
          },
        ]"
      />
    </template>
  </Grid>
</template>

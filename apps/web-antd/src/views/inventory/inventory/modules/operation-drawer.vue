<script lang="ts" setup>
import type { InventoryApi } from '#/api/inventory/inventory';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getInventoryOperationList } from '#/api/inventory/inventory';

import { useOperationColumns } from '../data';

const inventoryId = ref<number>(0);
const inventoryBatchNo = ref<string>('');

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useOperationColumns(),
    height: 400,
    keepSource: true,
    pagerConfig: { enabled: false },
    proxyConfig: {
      ajax: {
        query: async () => {
          if (!inventoryId.value) {
            return { list: [], total: 0 };
          }
          const list = await getInventoryOperationList(inventoryId.value);
          return { list, total: list.length };
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true },
  },
});

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      inventoryId.value = 0;
      inventoryBatchNo.value = '';
      return;
    }
    const data = modalApi.getData<InventoryApi.Inventory>();
    if (data?.id) {
      inventoryId.value = data.id;
      inventoryBatchNo.value = data.batchNo ?? '';
      gridApi.query();
    }
  },
});
</script>

<template>
  <Modal
    :footer="null"
    :title="`操作记录 - 批号：${inventoryBatchNo}`"
    class="w-3/4"
  >
    <Grid />
  </Modal>
</template>

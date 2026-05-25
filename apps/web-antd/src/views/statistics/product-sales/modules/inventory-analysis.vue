<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { InventoryApi } from '#/api/inventory/inventory';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getInventoryListByModel } from '#/api/inventory/inventory';

import { statisticsColumns } from '../../common';

defineOptions({ name: 'ProductSalesInventoryAnalysis' });

const inventoryList = ref<InventoryApi.Inventory[]>([]);
const title = ref('库存分析');

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    autoResize: true,
    border: true,
    columns: statisticsColumns([
      { field: 'productName', title: '产品名称', minWidth: 170 },
      { field: 'modelName', title: '型号', minWidth: 140 },
      {
        field: 'batchNumber',
        formatter: ({ row }) => row.batchNumber || row.batchNo || '-',
        minWidth: 150,
        title: '批次号',
      },
      { field: 'quantity', title: '库存数量', minWidth: 120 },
      { field: 'productionDate', formatter: 'formatDate', title: '生产日期', minWidth: 130 },
      { field: 'expiryDate', formatter: 'formatDate', title: '失效日期', minWidth: 130 },
    ]),
    data: [],
    maxHeight: 500,
    pagerConfig: { enabled: false },
    rowConfig: { isHover: true },
    stripe: true,
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<InventoryApi.Inventory>,
});

const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const row = modalApi.getData<StatisticsApi.ProductSalesStatVO>();
    title.value = `${row.productName} ${row.modelName} - 库存分析`;
    gridApi.setGridOptions({ loading: true });
    try {
      inventoryList.value = await getInventoryListByModel(row.modelId, true);
    } finally {
      await gridApi.grid.reloadData(inventoryList.value);
      gridApi.setGridOptions({ loading: false });
    }
  },
});
</script>

<template>
  <Modal
    :title="title"
    class="w-[900px]"
    :show-confirm-button="false"
    cancel-text="关闭"
  >
    <Grid />
  </Modal>
</template>

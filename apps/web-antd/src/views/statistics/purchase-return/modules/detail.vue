<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getPurchaseReturnSupplierProductDetails } from '#/api/statistics';

import { formatCurrency, formatPercent, statisticsColumns } from '../../common';

defineOptions({ name: 'PurchaseReturnDetail' });

const detailList = ref<StatisticsApi.ReturnStatVO[]>([]);
const loading = ref(false);
const title = ref('退货产品明细');

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    autoResize: true,
    border: true,
    columns: statisticsColumns([
      { field: 'productName', title: '产品名称', minWidth: 170 },
      { field: 'modelName', title: '型号', minWidth: 140 },
      { field: 'totalQuantity', title: '退货数量', minWidth: 120 },
      {
        field: 'totalAmount',
        formatter: ({ cellValue }) => formatCurrency(cellValue),
        title: '退货金额',
        minWidth: 130,
      },
      {
        field: 'returnRate',
        formatter: ({ cellValue }) => formatPercent(cellValue),
        title: '退货率',
        minWidth: 100,
      },
    ]),
    data: [],
    maxHeight: 500,
    pagerConfig: { enabled: false },
    rowConfig: { isHover: true },
    stripe: true,
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<StatisticsApi.ReturnStatVO>,
});

const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const { params, row } = modalApi.getData<{
      params?: StatisticsApi.StatisticsQuery;
      row: StatisticsApi.ReturnStatVO;
    }>();
    title.value = `${row.partnerName} - 采购退货产品明细`;
    loading.value = true;
    gridApi.setGridOptions({ loading: true });
    try {
      detailList.value = await getPurchaseReturnSupplierProductDetails(
        row.partnerId!,
        params,
      );
    } finally {
      loading.value = false;
      await gridApi.grid.reloadData(detailList.value);
      gridApi.setGridOptions({ loading: false });
    }
  },
});
</script>

<template>
  <Modal
    :title="title"
    class="w-[800px]"
    :show-confirm-button="false"
    cancel-text="关闭"
  >
    <Grid />
  </Modal>
</template>

<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getProductSalesCustomerDetails } from '#/api/statistics';

import { statisticsColumns } from '../../common';

defineOptions({ name: 'ProductSalesDetail' });

const detailList = ref<StatisticsApi.CustomerDetailVO[]>([]);
const loading = ref(false);
const title = ref('客户明细');

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    autoResize: true,
    border: true,
    columns: statisticsColumns([
      { field: 'customerName', title: '客户名称', minWidth: 160 },
      { field: 'orderCount', title: '订单数量', minWidth: 100 },
      { field: 'totalQuantity', title: '累计销售数量', minWidth: 120 },
      {
        field: 'totalAmount',
        formatter: ({ cellValue }) => Number(cellValue).toFixed(2),
        title: '累计销售金额',
        minWidth: 140,
      },
    ]),
    data: [],
    maxHeight: 500,
    pagerConfig: { enabled: false },
    rowConfig: { isHover: true },
    stripe: true,
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<StatisticsApi.CustomerDetailVO>,
});

const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const { row, startDate, endDate } = modalApi.getData<{
      endDate: string;
      params?: StatisticsApi.StatisticsQuery;
      row: StatisticsApi.ProductSalesStatVO;
      startDate: string;
    }>();
    title.value = `${row.productName} ${row.modelName} - 客户销售明细`;
    loading.value = true;
    gridApi.setGridOptions({ loading: true });
    try {
      detailList.value = await getProductSalesCustomerDetails(
        row.modelId,
        modalApi.getData<{ params?: StatisticsApi.StatisticsQuery }>()
          .params ?? {
          endDate,
          startDate,
        },
      );
    } finally {
      loading.value = false;
      gridApi.setGridOptions({ loading: false, data: detailList.value });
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

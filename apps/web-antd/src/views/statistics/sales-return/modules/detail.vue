<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getSalesReturnCustomerDetails,
  getSalesReturnProductDetails,
} from '#/api/statistics';

import { statisticsColumns } from '../../common';

defineOptions({ name: 'SalesReturnDetail' });

const detailList = ref<
  Array<StatisticsApi.CustomerDetailVO | StatisticsApi.ProductDetailVO>
>([]);
const loading = ref(false);
const mode = ref<'customer' | 'product'>('customer');
const title = ref('明细');

const productModeColumns: VxeTableGridOptions['columns'] = statisticsColumns([
  { field: 'customerName', title: '客户名称', minWidth: 180 },
  { field: 'orderCount', title: '订单数量', minWidth: 100 },
  { field: 'totalQuantity', title: '累计退货数量', minWidth: 130 },
  {
    field: 'totalAmount',
    formatter: ({ cellValue }) => Number(cellValue).toFixed(2),
    title: '累计退货金额',
    minWidth: 140,
  },
]);

const customerModeColumns: VxeTableGridOptions['columns'] = statisticsColumns([
  { field: 'productName', title: '产品名称', minWidth: 160 },
  { field: 'modelName', title: '型号名称', minWidth: 140 },
  { field: 'orderCount', title: '订单数量', minWidth: 100 },
  { field: 'totalQuantity', title: '累计退货数量', minWidth: 130 },
  {
    field: 'totalAmount',
    formatter: ({ cellValue }) => Number(cellValue).toFixed(2),
    title: '累计退货金额',
    minWidth: 140,
  },
]);

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    autoResize: true,
    border: true,
    columns: customerModeColumns,
    data: [],
    maxHeight: 500,
    pagerConfig: { enabled: false },
    rowConfig: { isHover: true },
    stripe: true,
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<
    StatisticsApi.CustomerDetailVO | StatisticsApi.ProductDetailVO
  >,
});

const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const data = modalApi.getData<{
      mode?: 'customer' | 'product';
      params?: StatisticsApi.StatisticsQuery;
      row: StatisticsApi.ReturnStatVO;
    }>();
    mode.value = data.mode ?? 'customer';
    loading.value = true;
    gridApi.setGridOptions({
      columns:
        mode.value === 'product' ? productModeColumns : customerModeColumns,
      loading: true,
    });
    try {
      if (mode.value === 'product') {
        title.value = `${data.row.productName} ${data.row.modelName} - 退货客户明细`;
        detailList.value = await getSalesReturnCustomerDetails(
          data.row.modelId!,
          data.params,
        );
      } else {
        title.value = `${data.row.partnerName} - 销售退货产品明细`;
        detailList.value = await getSalesReturnProductDetails(
          data.row.partnerId!,
          data.params,
        );
      }
    } finally {
      loading.value = false;
      await gridApi.grid.reloadData(detailList.value);
    }
  },
});
</script>

<template>
  <Modal
    :title="title"
    class="w-[850px]"
    :show-confirm-button="false"
    cancel-text="关闭"
  >
    <Grid />
  </Modal>
</template>

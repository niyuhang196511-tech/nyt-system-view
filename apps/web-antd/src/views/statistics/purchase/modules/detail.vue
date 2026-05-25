<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getPurchaseSupplierProductDetails } from '#/api/statistics';
import Forecast from '#/views/statistics/modules/forecast.vue';

import { formatCurrency, statisticsColumns } from '../../common';

defineOptions({ name: 'PurchaseStatDetail' });

const detailList = ref<StatisticsApi.PurchaseStatVO[]>([]);
const loading = ref(false);
const title = ref('采购产品明细');
const currentParams = ref<StatisticsApi.StatisticsQuery>();

const [ForecastModal, forecastModalApi] = useVbenModal({
  connectedComponent: Forecast,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    autoResize: true,
    border: true,
    columns: statisticsColumns([
      { field: 'productName', title: '产品名称', minWidth: 170 },
      { field: 'modelName', title: '型号', minWidth: 140 },
      { field: 'orderCount', title: '采购订单数', minWidth: 110 },
      { field: 'totalQuantity', title: '采购数量', minWidth: 120 },
      {
        field: 'totalAmount',
        formatter: ({ cellValue }) => formatCurrency(cellValue),
        title: '采购金额',
        minWidth: 130,
      },
      { fixed: 'right', slots: { default: 'actions' }, title: '操作', width: 110 },
    ]),
    data: [],
    maxHeight: 500,
    pagerConfig: { enabled: false },
    rowConfig: { isHover: true },
    stripe: true,
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<StatisticsApi.PurchaseStatVO>,
});

const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const { params, row } = modalApi.getData<{
      params?: StatisticsApi.StatisticsQuery;
      row: StatisticsApi.PurchaseStatVO;
    }>();
    title.value = `${row.supplierName} - 采购产品明细`;
    currentParams.value = { ...params, supplierId: row.supplierId };
    loading.value = true;
    gridApi.setGridOptions({ loading: true });
    try {
      detailList.value = await getPurchaseSupplierProductDetails(
        row.supplierId!,
        params,
      );
    } finally {
      loading.value = false;
      await gridApi.grid.reloadData(detailList.value);
      gridApi.setGridOptions({ loading: false });
    }
  },
});

function handleForecast(row: StatisticsApi.PurchaseStatVO) {
  forecastModalApi
    .setData({ params: currentParams.value, row, type: 'purchase' })
    .open();
}
</script>

<template>
  <ForecastModal />
  <Modal
    :title="title"
    class="w-[800px]"
    :show-confirm-button="false"
    cancel-text="关闭"
  >
    <Grid>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '预测',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['statistics:purchase:query'],
              onClick: handleForecast.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Modal>
</template>

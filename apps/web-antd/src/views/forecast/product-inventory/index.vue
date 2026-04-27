<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ForecastApi } from '#/api/forecast';

import { Page } from '@vben/common-ui';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getProductInventoryForecast } from '#/api/forecast';

defineOptions({ name: 'ForecastProductInventory' });

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: [
      {
        field: 'productName',
        title: '产品名称',
        minWidth: 160,
        fixed: 'left',
      },
      {
        field: 'modelName',
        title: '型号名称',
        minWidth: 120,
        fixed: 'left',
      },
      {
        field: 'currentStock',
        title: '当前库存',
        minWidth: 100,
        align: 'right',
      },
      {
        field: 'productionDate',
        title: '生产日期',
        minWidth: 120,
      },
      {
        field: 'expiryDate',
        title: '失效日期',
        minWidth: 120,
      },
      {
        field: 'registrationNo',
        title: '注册证号',
        minWidth: 160,
      },
      {
        field: 'registrationExpiryDate',
        title: '注册证到期日期',
        minWidth: 140,
      },
      {
        field: 'manufacturerName',
        title: '生产厂家',
        minWidth: 160,
      },
      {
        field: 'yoyPeriod',
        title: '同比周期(月)',
        minWidth: 120,
        align: 'right',
      },
      {
        field: 'purchasePeriod',
        title: '采购周期(天)',
        minWidth: 120,
        align: 'right',
      },
      {
        field: 'forecastPeriod',
        title: '预测周期(天)',
        minWidth: 120,
        align: 'right',
      },
      {
        field: 'forecastPurchaseQty',
        title: '预测采购量',
        minWidth: 120,
        align: 'right',
      },
      {
        field: 'suggestedPurchaseDate',
        title: '建议采购日期',
        minWidth: 140,
      },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async () => {
          const data = await getProductInventoryForecast();
          return { items: data, total: data.length };
        },
      },
    },
    rowConfig: {
      keyField: 'modelId',
      isHover: true,
      className: ({ row }: { row: ForecastApi.ForecastVO }) =>
        (row.forecastPurchaseQty ?? 0) > 0 ? 'highlight-warning' : '',
    },
    toolbarConfig: {
      refresh: true,
    },
    pagerConfig: {
      enabled: false,
    },
  } as VxeTableGridOptions<ForecastApi.ForecastVO>,
});
</script>

<template>
  <Page auto-content-height>
    <Grid table-title="产品库存预测">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '刷新',
              type: 'primary',
              icon: ACTION_ICON.REFRESH,
              auth: ['forecast:product-inventory:query'],
              onClick: () => gridApi.query(),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

<style scoped>
:deep(.highlight-warning) {
  background-color: #fffbe6 !important;
}

:deep(.highlight-warning td) {
  color: #d46b08;
}
</style>

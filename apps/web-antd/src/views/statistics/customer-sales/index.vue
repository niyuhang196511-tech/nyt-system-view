<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  exportCustomerSalesStats,
  getCustomerSalesCharts,
  getCustomerSalesStats,
} from '#/api/statistics';
import {
  buildQuery,
  customerSchema,
  dateRangeSchema,
  formatCurrency,
  formatPercent,
  salesmanSchema,
  statisticsColumns,
  statusSchema,
} from '#/views/statistics/common';
import Forecast from '#/views/statistics/modules/forecast.vue';
import StatisticsDashboard from '#/views/statistics/modules/statistics-dashboard.vue';

import Detail from './modules/detail.vue';

defineOptions({ name: 'StatisticsCustomerSales' });

const chartData = ref<StatisticsApi.StatisticsChartVO>();
const chartLoading = ref(false);

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
});
const [ForecastModal, forecastModalApi] = useVbenModal({
  connectedComponent: Forecast,
  destroyOnClose: true,
});

async function currentQuery() {
  return buildQuery(await gridApi.formApi.getValues());
}

async function loadCharts(params: StatisticsApi.StatisticsQuery) {
  chartLoading.value = true;
  try {
    chartData.value = await getCustomerSalesCharts(params);
  } finally {
    chartLoading.value = false;
  }
}

async function handleRowClick({
  row,
}: {
  row: StatisticsApi.CustomerSalesStatVO;
}) {
  detailModalApi.setData({ params: await currentQuery(), row }).open();
}

async function handleForecast(row: StatisticsApi.CustomerSalesStatVO) {
  forecastModalApi
    .setData({ params: await currentQuery(), row, type: 'customer' })
    .open();
}

async function handleChartClick(payload: {
  item?: StatisticsApi.ChartItemVO;
  type: 'pie' | 'ranking' | 'trend';
  value?: string;
}) {
  if (payload.type === 'trend' && payload.value) {
    await gridApi.formApi.setValues({ dateRange: [payload.value, payload.value] });
  }
  if (payload.type === 'ranking' && payload.item?.id) {
    await gridApi.formApi.setValues({ customerId: payload.item.id });
  }
  await gridApi.query();
}

async function handleExport() {
  const data = await exportCustomerSalesStats(await currentQuery());
  downloadFileFromBlobPart({ fileName: '客户销售统计.xls', source: data });
}

const gridFormSchema: VbenFormSchema[] = [
  dateRangeSchema(),
  customerSchema(),
  salesmanSchema(),
  statusSchema('订单状态'),
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: gridFormSchema,
  },
  gridOptions: {
    columns: statisticsColumns([
      { field: 'customerName', title: '客户名称', minWidth: 180 },
      { field: 'orderCount', title: '订单数量', minWidth: 100 },
      { field: 'totalQuantity', title: '销售数量', minWidth: 120 },
      {
        field: 'totalAmount',
        formatter: ({ cellValue }) => formatCurrency(cellValue),
        minWidth: 130,
        title: '销售金额',
      },
      { field: 'returnQuantity', title: '退货数量', minWidth: 110 },
      {
        field: 'returnRate',
        formatter: ({ cellValue }) => formatPercent(cellValue),
        minWidth: 100,
        title: '退货率',
      },
      { field: 'lastOrderDate', title: '最近交易时间', minWidth: 130 },
      {
        fixed: 'right',
        slots: { default: 'actions' },
        title: '操作',
        width: 180,
      },
    ]),
    height: 'auto',
    keepSource: true,
    pagerConfig: { enabled: false },
    proxyConfig: {
      ajax: {
        query: async (_, formValues) => {
          const params = buildQuery(formValues);
          const data = await getCustomerSalesStats(params);
          await loadCharts(params);
          return data;
        },
      },
    },
    rowConfig: { isHover: true, keyField: 'customerId' },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<StatisticsApi.CustomerSalesStatVO>,
  gridEvents: {
    cellDblclick: handleRowClick,
  },
});
</script>

<template>
  <Page auto-content-height class="bg-gray-100">
    <DetailModal />
    <ForecastModal />
    <StatisticsDashboard
      :data="chartData"
      description="分析客户销售贡献、购买活跃度和退货风险，辅助识别重点客户与异常客户。"
      :kpis="[
        { label: '销售总额', field: 'totalAmount', type: 'amount' },
        { label: '订单数量', field: 'orderCount', type: 'quantity' },
        { label: '销售数量', field: 'totalQuantity', type: 'quantity' },
        { label: '客户数量', field: 'customerCount', type: 'quantity' },
        { label: '退货率', field: 'returnRate', type: 'percent' },
      ]"
      :loading="chartLoading"
      pie-title="客户销售额占比"
      ranking-title="客户销售 TOP10"
      title="客户销售统计"
      trend-title="销售趋势"
      @chart-click="handleChartClick"
      @export="handleExport"
      @refresh="() => gridApi.query()"
    />
    <Grid table-title="客户销售明细">
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '查看明细',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['statistics:customer-sales:query'],
              onClick: handleRowClick.bind(null, { row }),
            },
            {
              label: '预测',
              type: 'link',
              auth: ['statistics:customer-sales:query'],
              onClick: handleForecast.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

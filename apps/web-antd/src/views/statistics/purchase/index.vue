<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  exportPurchaseStats,
  getPurchaseCharts,
  getPurchaseStats,
} from '#/api/statistics';
import {
  buildQuery,
  dateRangeSchema,
  formatCurrency,
  modelSchema,
  productSchema,
  statisticsColumns,
  statusSchema,
  supplierSchema,
} from '#/views/statistics/common';
import StatisticsDashboard from '#/views/statistics/modules/statistics-dashboard.vue';

import Detail from './modules/detail.vue';

defineOptions({ name: 'StatisticsPurchase' });

const chartData = ref<StatisticsApi.StatisticsChartVO>();
const chartLoading = ref(false);

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
});

async function currentQuery() {
  return buildQuery(await gridApi.formApi.getValues());
}

async function loadCharts(params: StatisticsApi.StatisticsQuery) {
  chartLoading.value = true;
  try {
    chartData.value = await getPurchaseCharts(params);
  } finally {
    chartLoading.value = false;
  }
}

async function handleRowClick({ row }: { row: StatisticsApi.PurchaseStatVO }) {
  detailModalApi.setData({ params: await currentQuery(), row }).open();
}

async function handleChartClick(payload: {
  item?: StatisticsApi.ChartItemVO;
  type: 'pie' | 'ranking' | 'trend';
  value?: string;
}) {
  if (payload.type === 'trend' && payload.value) {
    await gridApi.formApi.setValues({ dateRange: [payload.value, payload.value] });
  }
  if ((payload.type === 'ranking' || payload.type === 'pie') && payload.item?.id) {
    await gridApi.formApi.setValues({ supplierId: payload.item.id });
  }
  await gridApi.query();
}

async function handleExport() {
  const data = await exportPurchaseStats(await currentQuery());
  downloadFileFromBlobPart({ fileName: '采购统计.xls', source: data });
}

const gridFormSchema: VbenFormSchema[] = [
  dateRangeSchema(),
  supplierSchema(),
  productSchema(),
  modelSchema(),
  statusSchema('采购状态'),
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: gridFormSchema },
  gridOptions: {
    columns: statisticsColumns([
      { field: 'supplierName', title: '供应商名称', minWidth: 190 },
      { field: 'orderCount', title: '采购订单数', minWidth: 110 },
      { field: 'totalQuantity', title: '采购数量', minWidth: 120 },
      {
        field: 'totalAmount',
        formatter: ({ cellValue }) => formatCurrency(cellValue),
        minWidth: 130,
        title: '采购金额',
      },
      {
        field: 'averageUnitPrice',
        formatter: ({ cellValue }) => formatCurrency(cellValue),
        minWidth: 130,
        title: '平均采购单价',
      },
      { field: 'lastOrderDate', title: '最近采购时间', minWidth: 130 },
      { fixed: 'right', slots: { default: 'actions' }, title: '操作', width: 180 },
    ]),
    height: 'auto',
    keepSource: true,
    pagerConfig: { enabled: false },
    proxyConfig: {
      ajax: {
        query: async (_, formValues) => {
          const params = buildQuery(formValues);
          const data = await getPurchaseStats(params);
          await loadCharts(params);
          return data;
        },
      },
    },
    rowConfig: { isHover: true, keyField: 'supplierId' },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<StatisticsApi.PurchaseStatVO>,
  gridEvents: { cellDblclick: handleRowClick },
});
</script>

<template>
  <Page auto-content-height class="bg-gray-100">
    <DetailModal />
    <StatisticsDashboard
      :data="chartData"
      description="分析采购成本、供应商集中度和采购趋势，帮助快速识别主要采购来源。"
      :kpis="[
        { label: '采购总额', field: 'totalAmount', type: 'amount' },
        { label: '采购订单数', field: 'orderCount', type: 'quantity' },
        { label: '采购数量', field: 'totalQuantity', type: 'quantity' },
        { label: '供应商数量', field: 'supplierCount', type: 'quantity' },
        { label: '平均采购单价', field: 'averageUnitPrice', type: 'amount' },
      ]"
      :loading="chartLoading"
      pie-title="供应商采购占比"
      ranking-title="供应商采购 TOP10"
      title="采购统计"
      trend-title="采购金额趋势"
      @chart-click="handleChartClick"
      @export="handleExport"
      @refresh="() => gridApi.query()"
    />
    <Grid table-title="采购明细">
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '查看明细',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['statistics:purchase:query'],
              onClick: handleRowClick.bind(null, { row }),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

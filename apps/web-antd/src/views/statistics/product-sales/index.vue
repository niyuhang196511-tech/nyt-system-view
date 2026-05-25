<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  exportProductSalesStats,
  getProductSalesCharts,
  getProductSalesStats,
} from '#/api/statistics';
import {
  buildQuery,
  customerSchema,
  dateRangeSchema,
  formatCurrency,
  formatPercent,
  modelSchema,
  productCategorySchema,
  productSchema,
  statisticsColumns,
} from '#/views/statistics/common';
import Forecast from '#/views/statistics/modules/forecast.vue';
import StatisticsDashboard from '#/views/statistics/modules/statistics-dashboard.vue';

import Detail from './modules/detail.vue';
import InventoryAnalysis from './modules/inventory-analysis.vue';

defineOptions({ name: 'StatisticsProductSales' });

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
const [InventoryModal, inventoryModalApi] = useVbenModal({
  connectedComponent: InventoryAnalysis,
  destroyOnClose: true,
});

async function currentQuery() {
  return buildQuery(await gridApi.formApi.getValues());
}

async function loadCharts(params: StatisticsApi.StatisticsQuery) {
  chartLoading.value = true;
  try {
    chartData.value = await getProductSalesCharts(params);
  } finally {
    chartLoading.value = false;
  }
}

async function handleRowClick({
  row,
}: {
  row: StatisticsApi.ProductSalesStatVO;
}) {
  detailModalApi.setData({ params: await currentQuery(), row }).open();
}

async function handleForecast(row: StatisticsApi.ProductSalesStatVO) {
  forecastModalApi
    .setData({ params: await currentQuery(), row, type: 'product' })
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
    await gridApi.formApi.setValues({ modelId: payload.item.id });
  }
  if (payload.type === 'pie' && payload.item?.id) {
    await gridApi.formApi.setValues({ productCategoryId: payload.item.id });
  }
  await gridApi.query();
}

async function handleExport() {
  const data = await exportProductSalesStats(await currentQuery());
  downloadFileFromBlobPart({ fileName: '产品销售统计.xls', source: data });
}

function handleInventoryAnalysis(row: StatisticsApi.ProductSalesStatVO) {
  inventoryModalApi.setData(row).open();
}

const gridFormSchema: VbenFormSchema[] = [
  dateRangeSchema(),
  productSchema(),
  productCategorySchema(),
  modelSchema(),
  customerSchema(),
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: gridFormSchema },
  gridOptions: {
    columns: statisticsColumns([
      { field: 'productName', title: '产品名称', minWidth: 170 },
      { field: 'modelName', title: '型号', minWidth: 140 },
      { field: 'productCategoryName', title: '分类', minWidth: 140 },
      { field: 'totalQuantity', title: '销售数量', minWidth: 120 },
      {
        field: 'totalAmount',
        formatter: ({ cellValue }) => formatCurrency(cellValue),
        minWidth: 130,
        title: '销售金额',
      },
      {
        field: 'averageUnitPrice',
        formatter: ({ cellValue }) => formatCurrency(cellValue),
        minWidth: 120,
        title: '平均单价',
      },
      { field: 'returnQuantity', title: '退货数量', minWidth: 110 },
      {
        field: 'returnRate',
        formatter: ({ cellValue }) => formatPercent(cellValue),
        minWidth: 100,
        title: '退货率',
      },
      { fixed: 'right', slots: { default: 'actions' }, title: '操作', width: 220 },
    ]),
    height: 'auto',
    keepSource: true,
    pagerConfig: { enabled: false },
    proxyConfig: {
      ajax: {
        query: async (_, formValues) => {
          const params = buildQuery(formValues);
          const data = await getProductSalesStats(params);
          await loadCharts(params);
          return data;
        },
      },
    },
    rowConfig: { isHover: true, keyField: 'modelId' },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<StatisticsApi.ProductSalesStatVO>,
  gridEvents: { cellDblclick: handleRowClick },
});
</script>

<template>
  <Page auto-content-height class="bg-gray-100">
    <DetailModal />
    <ForecastModal />
    <InventoryModal />
    <StatisticsDashboard
      :data="chartData"
      description="分析产品销售表现、分类贡献和异常退货情况，帮助识别畅销型号与质量反馈风险。"
      :kpis="[
        { label: '销售总额', field: 'totalAmount', type: 'amount' },
        { label: '销售数量', field: 'totalQuantity', type: 'quantity' },
        { label: '产品种类数', field: 'productCount', type: 'quantity' },
        { label: '平均单价', field: 'averageUnitPrice', type: 'amount' },
        { label: '退货率', field: 'returnRate', type: 'percent' },
      ]"
      :loading="chartLoading"
      pie-title="产品分类销售占比"
      ranking-title="产品销售 TOP10"
      title="产品销售统计"
      trend-title="产品销售趋势"
      @chart-click="handleChartClick"
      @export="handleExport"
      @refresh="() => gridApi.query()"
    />
    <Grid table-title="产品销售明细">
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '查看明细',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['statistics:product-sales:query'],
              onClick: handleRowClick.bind(null, { row }),
            },
            {
              label: '预测',
              type: 'link',
              auth: ['statistics:product-sales:query'],
              onClick: handleForecast.bind(null, row),
            },
            {
              label: '库存分析',
              type: 'link',
              auth: ['statistics:product-sales:query'],
              onClick: handleInventoryAnalysis.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

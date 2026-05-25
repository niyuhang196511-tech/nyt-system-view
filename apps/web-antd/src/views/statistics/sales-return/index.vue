<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';
import { Tabs } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  exportSalesReturnStats,
  getSalesReturnCharts,
  getSalesReturnProductStats,
  getSalesReturnStats,
} from '#/api/statistics';
import {
  buildQuery,
  customerSchema,
  dateRangeSchema,
  formatCurrency,
  formatPercent,
  modelSchema,
  productSchema,
  reasonSchema,
  statisticsColumns,
  statusSchema,
} from '#/views/statistics/common';
import StatisticsDashboard from '#/views/statistics/modules/statistics-dashboard.vue';

import Detail from './modules/detail.vue';

defineOptions({ name: 'StatisticsSalesReturn' });

const activeTab = ref<'customer' | 'product'>('customer');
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
    chartData.value = await getSalesReturnCharts(params);
  } finally {
    chartLoading.value = false;
  }
}

async function handleRowClick({ row }: { row: StatisticsApi.ReturnStatVO }) {
  detailModalApi
    .setData({ mode: activeTab.value, params: await currentQuery(), row })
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
  if (payload.type === 'pie' && payload.value) {
    await gridApi.formApi.setValues({ reasonKeyword: payload.value });
  }
  await gridApi.query();
}

async function handleExport() {
  const data = await exportSalesReturnStats(await currentQuery());
  downloadFileFromBlobPart({ fileName: '销售退货统计.xls', source: data });
}

async function handleTabChange() {
  await gridApi.query();
}

const gridFormSchema: VbenFormSchema[] = [
  dateRangeSchema(),
  customerSchema(),
  productSchema(),
  modelSchema(),
  reasonSchema(),
  statusSchema('退货状态'),
];

const customerColumns = statisticsColumns([
  { field: 'partnerName', title: '客户名称', minWidth: 180 },
  { field: 'totalQuantity', title: '退货数量', minWidth: 120 },
  {
    field: 'totalAmount',
    formatter: ({ cellValue }) => formatCurrency(cellValue),
    minWidth: 130,
    title: '退货金额',
  },
  { field: 'reason', title: '退货原因', minWidth: 160 },
  {
    field: 'returnRate',
    formatter: ({ cellValue }) => formatPercent(cellValue),
    minWidth: 100,
    title: '退货率',
  },
  { field: 'lastOrderDate', title: '最近退货时间', minWidth: 130 },
  { fixed: 'right', slots: { default: 'actions' }, title: '操作', width: 130 },
]);

const productColumns = statisticsColumns([
  { field: 'productName', title: '产品名称', minWidth: 170 },
  { field: 'modelName', title: '型号', minWidth: 140 },
  { field: 'totalQuantity', title: '退货数量', minWidth: 120 },
  {
    field: 'totalAmount',
    formatter: ({ cellValue }) => formatCurrency(cellValue),
    minWidth: 130,
    title: '退货金额',
  },
  { field: 'reason', title: '退货原因', minWidth: 160 },
  {
    field: 'returnRate',
    formatter: ({ cellValue }) => formatPercent(cellValue),
    minWidth: 100,
    title: '退货率',
  },
  { field: 'lastOrderDate', title: '最近退货时间', minWidth: 130 },
  { fixed: 'right', slots: { default: 'actions' }, title: '操作', width: 130 },
]);

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: gridFormSchema },
  gridOptions: {
    columns: customerColumns,
    height: 'auto',
    keepSource: true,
    pagerConfig: { enabled: false },
    proxyConfig: {
      ajax: {
        query: async (_, formValues) => {
          const params = buildQuery(formValues);
          const data =
            activeTab.value === 'product'
              ? await getSalesReturnProductStats(params)
              : await getSalesReturnStats(params);
          await loadCharts(params);
          gridApi.setGridOptions({
            columns: activeTab.value === 'product' ? productColumns : customerColumns,
            rowConfig: {
              isHover: true,
              keyField: activeTab.value === 'product' ? 'modelId' : 'partnerId',
            },
          });
          return data;
        },
      },
    },
    rowConfig: { isHover: true, keyField: 'partnerId' },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<StatisticsApi.ReturnStatVO>,
  gridEvents: { cellDblclick: handleRowClick },
});
</script>

<template>
  <Page auto-content-height class="bg-gray-100">
    <DetailModal />
    <StatisticsDashboard
      :data="chartData"
      description="分析销售后的退货情况，识别高退货客户、异常产品和主要质量反馈原因。"
      :kpis="[
        { label: '销售退货金额', field: 'returnAmount', type: 'amount' },
        { label: '销售退货数量', field: 'returnQuantity', type: 'quantity' },
        { label: '退货单数', field: 'orderCount', type: 'quantity' },
        { label: '涉及客户数', field: 'customerCount', type: 'quantity' },
        { label: '销售退货率', field: 'returnRate', type: 'percent' },
      ]"
      :loading="chartLoading"
      pie-title="退货原因占比"
      ranking-title="客户退货 TOP10"
      title="销售退货统计"
      trend-title="销售退货趋势"
      @chart-click="handleChartClick"
      @export="handleExport"
      @refresh="() => gridApi.query()"
    />
    <Tabs v-model:active-key="activeTab" class="mb-3" @change="handleTabChange">
      <Tabs.TabPane key="customer" tab="客户退货风险" />
      <Tabs.TabPane key="product" tab="产品退货异常" />
    </Tabs>
    <Grid table-title="销售退货明细">
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '查看明细',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['statistics:sales-return:query'],
              onClick: handleRowClick.bind(null, { row }),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

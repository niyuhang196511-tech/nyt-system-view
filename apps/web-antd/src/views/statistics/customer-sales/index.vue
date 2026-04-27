<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { Page, useVbenModal } from '@vben/common-ui';

import dayjs from 'dayjs';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { getCustomerSalesStats } from '#/api/statistics';
import { getRangePickerDefaultProps } from '#/utils';

import Detail from './modules/detail.vue';

defineOptions({ name: 'StatisticsCustomerSales' });

const [DetailModal, detailModalApi] = useVbenModal({
  connectedComponent: Detail,
  destroyOnClose: true,
});

function getDateRange(formValues: Record<string, any>) {
  const { dateRange } = formValues;
  const startDate = dateRange?.[0]
    ? dayjs(dateRange[0]).format('YYYY-MM-DD')
    : dayjs().subtract(30, 'day').format('YYYY-MM-DD');
  const endDate = dateRange?.[1]
    ? dayjs(dateRange[1]).format('YYYY-MM-DD')
    : dayjs().format('YYYY-MM-DD');
  return { startDate, endDate };
}

async function handleRowClick({
  row,
}: {
  row: StatisticsApi.CustomerSalesStatVO;
}) {
  const formValues = await gridApi.formApi.getValues();
  const { startDate, endDate } = getDateRange(formValues);
  detailModalApi.setData({ row, startDate, endDate }).open();
}

const gridFormSchema: VbenFormSchema[] = [
  {
    fieldName: 'dateRange',
    label: '日期范围',
    component: 'RangePicker',
    defaultValue: [
      dayjs().subtract(30, 'day').startOf('day').format('YYYY-MM-DD HH:mm:ss'),
      dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss'),
    ],
    componentProps: {
      ...getRangePickerDefaultProps(),
      allowClear: true,
    },
  },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: gridFormSchema,
  },
  gridOptions: {
    columns: [
      {
        field: 'customerName',
        title: '客户名称',
        minWidth: 160,
      },
      {
        field: 'orderCount',
        title: '订单数量',
        minWidth: 100,
        align: 'right',
      },
      {
        field: 'totalSalesQty',
        title: '累计销售数量',
        minWidth: 120,
        align: 'right',
      },
      {
        field: 'totalSalesAmount',
        title: '累计销售金额',
        minWidth: 140,
        align: 'right',
        formatter: 'formatAmount2',
      },
      {
        title: '操作',
        width: 100,
        fixed: 'right',
        slots: { default: 'actions' },
      },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async (_, formValues) => {
          const { startDate, endDate } = getDateRange(formValues);
          const data = await getCustomerSalesStats(startDate, endDate);
          return { items: data, total: data.length };
        },
      },
    },
    rowConfig: {
      keyField: 'customerId',
      isHover: true,
    },
    toolbarConfig: {
      refresh: true,
      search: true,
    },
    pagerConfig: {
      enabled: false,
    },
  } as VxeTableGridOptions<StatisticsApi.CustomerSalesStatVO>,
  gridEvents: {
    cellDblclick: handleRowClick,
  },
});
</script>

<template>
  <Page auto-content-height>
    <DetailModal />
    <Grid table-title="客户销售统计">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '刷新',
              type: 'primary',
              icon: ACTION_ICON.REFRESH,
              auth: ['statistics:customer-sales:query'],
              onClick: () => gridApi.query(),
            },
          ]"
        />
      </template>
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
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

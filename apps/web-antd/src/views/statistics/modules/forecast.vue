<script lang="ts" setup>
import type { Dayjs } from 'dayjs';

import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { DatePicker } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getCustomerSalesForecast,
  getProductSalesForecast,
  getPurchaseForecast,
} from '#/api/statistics';

import { statisticsColumns } from '../common';

defineOptions({ name: 'StatisticsForecastModal' });

const forecastList = ref<StatisticsApi.StatisticsForecastVO[]>([]);
const loading = ref(false);
const targetDate = ref<Dayjs>();
const title = ref('预测');

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    autoResize: true,
    border: true,
    columns: statisticsColumns([
      { field: 'productName', title: '产品名称', minWidth: 160 },
      { field: 'modelName', title: '型号名称', minWidth: 140 },
      { field: 'customerName', title: '客户', minWidth: 180 },
      { field: 'supplierName', title: '供应商', minWidth: 180 },
      { field: 'lastOrderDate', title: '最近交易日', minWidth: 120 },
      { field: 'averageCycleDays', title: '平均周期(天)', minWidth: 120 },
      { field: 'forecastDate', title: '预测日期', minWidth: 120 },
      { field: 'forecastQuantity', title: '预测数量', minWidth: 120 },
      { field: 'confidence', title: '置信度', minWidth: 100 },
      { field: 'reason', title: '说明', minWidth: 220 },
    ]),
    data: [],
    maxHeight: 520,
    pagerConfig: { enabled: false },
    rowConfig: { isHover: true },
    stripe: true,
    toolbarConfig: { enabled: false },
  } as VxeTableGridOptions<StatisticsApi.StatisticsForecastVO>,
});

const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const data = modalApi.getData<{
      params: StatisticsApi.StatisticsQuery;
      row: any;
      type: 'customer' | 'product' | 'purchase';
    }>();
    targetDate.value = undefined;
    title.value = buildTitle(data);
    await loadForecast();
  },
});

function buildTitle(data: { row: any; type: string }) {
  if (data.type === 'customer') return `${data.row.customerName} - 购买预测`;
  if (data.type === 'product')
    return `${data.row.productName} ${data.row.modelName} - 销售预测`;
  return `${data.row.productName} ${data.row.modelName} - 采购预测`;
}

async function loadForecast() {
  const data = modalApi.getData<{
    params: StatisticsApi.StatisticsQuery;
    row: any;
    type: 'customer' | 'product' | 'purchase';
  }>();
  const params = {
    ...data.params,
    targetDate: targetDate.value
      ? dayjs(targetDate.value).format('YYYY-MM-DD')
      : undefined,
  };
  loading.value = true;
  gridApi.setGridOptions({ loading: true });
  try {
    if (data.type === 'customer') {
      forecastList.value = await getCustomerSalesForecast(
        data.row.customerId,
        params,
      );
    } else if (data.type === 'product') {
      forecastList.value = await getProductSalesForecast(
        data.row.modelId,
        params,
      );
    } else {
      forecastList.value = await getPurchaseForecast(data.row.modelId, params);
    }
  } finally {
    loading.value = false;
    gridApi.setGridOptions({ loading: false, data: forecastList.value });
  }
}
</script>

<template>
  <Modal
    :title="title"
    class="w-[1000px]"
    :show-confirm-button="false"
    cancel-text="关闭"
  >
    <div class="mb-3 flex justify-end">
      <DatePicker
        v-model:value="targetDate"
        allow-clear
        format="YYYY-MM-DD"
        placeholder="目标日期"
        @change="loadForecast"
      />
    </div>
    <Grid />
  </Modal>
</template>

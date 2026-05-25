<script lang="ts" setup>
import type { EchartsUIType } from '@vben/plugins/echarts';

import type { StatisticsApi } from '#/api/statistics';

import { computed, nextTick, ref, watch } from 'vue';

import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import { Alert, Empty, Skeleton } from 'ant-design-vue';

import { formatCurrency, formatPercent, formatQuantity } from '../common';

type KpiConfig = {
  field: keyof StatisticsApi.StatisticsChartVO['overview'];
  label: string;
  type?: 'amount' | 'percent' | 'quantity';
};

const props = defineProps<{
  data?: StatisticsApi.StatisticsChartVO;
  description: string;
  kpis: KpiConfig[];
  loading?: boolean;
  pieTitle: string;
  rankingTitle: string;
  title: string;
  trendTitle: string;
}>();

const emit = defineEmits<{
  chartClick: [payload: { item?: StatisticsApi.ChartItemVO; type: 'pie' | 'ranking' | 'trend'; value?: string }];
  export: [];
  refresh: [];
}>();

const rankingRef = ref<EchartsUIType>();
const trendRef = ref<EchartsUIType>();
const pieRef = ref<EchartsUIType>();

const rankingChart = useEcharts(rankingRef);
const trendChart = useEcharts(trendRef);
const pieChart = useEcharts(pieRef);

const overview = computed(() => props.data?.overview);
const alerts = computed(() => props.data?.alerts ?? []);
const hasTrend = computed(() => (props.data?.trend?.length ?? 0) > 0);
const hasPie = computed(() => (props.data?.pie?.length ?? 0) > 0);
const hasRanking = computed(() => (props.data?.ranking?.length ?? 0) > 0);

function kpiValue(kpi: KpiConfig) {
  const value = overview.value?.[kpi.field] as number | undefined;
  if (kpi.type === 'amount') return formatCurrency(value);
  if (kpi.type === 'percent') return formatPercent(value);
  return formatQuantity(value);
}

async function renderCharts() {
  const chartData = props.data;
  if (!chartData) return;

  await trendChart.renderEcharts({
    color: ['#2563eb', '#16a34a'],
    grid: { bottom: 16, containLabel: true, left: 16, right: 24, top: 34 },
    legend: { top: 0 },
    series: [
      {
        data: chartData.trend.map((item) => Number(item.amount ?? 0)),
        name: '金额',
        smooth: true,
        type: 'line',
      },
      {
        data: chartData.trend.map((item) => Number(item.quantity ?? 0)),
        name: '数量',
        smooth: true,
        type: 'line',
      },
    ],
    tooltip: { trigger: 'axis' },
    xAxis: {
      boundaryGap: false,
      data: chartData.trend.map((item) => item.date),
      type: 'category',
    },
    yAxis: { type: 'value' },
  });

  await pieChart.renderEcharts({
    color: ['#2563eb', '#0f766e', '#f59e0b', '#dc2626', '#7c3aed', '#475569'],
    legend: { bottom: 0, left: 'center', type: 'scroll' },
    series: [
      {
        data: chartData.pie.map((item) => ({
          name: item.name,
          value: Number(item.amount ?? item.quantity ?? 0),
        })),
        radius: ['48%', '68%'],
        type: 'pie',
      },
    ],
    tooltip: { trigger: 'item' },
  });

  await rankingChart.renderEcharts({
    color: ['#2563eb'],
    grid: { bottom: 18, containLabel: true, left: 20, right: 28, top: 12 },
    series: [
      {
        data: chartData.ranking.map((item) => Number(item.quantity ?? 0)),
        type: 'bar',
      },
    ],
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value) => formatQuantity(value as number),
    },
    xAxis: { type: 'value' },
    yAxis: {
      data: chartData.ranking.map((item) => item.name),
      type: 'category',
    },
  });

  const trendInstance = trendChart.getChartInstance();
  const pieInstance = pieChart.getChartInstance();
  const rankingInstance = rankingChart.getChartInstance();

  trendInstance?.off('click');
  pieInstance?.off('click');
  rankingInstance?.off('click');
  trendInstance?.on('click', (params: any) => {
    emit('chartClick', { type: 'trend', value: String(params.name) });
  });
  pieInstance?.on('click', (params: any) => {
    emit('chartClick', {
      item: chartData.pie.find((item) => item.name === params.name),
      type: 'pie',
      value: String(params.name),
    });
  });
  rankingInstance?.on('click', (params: any) => {
    emit('chartClick', {
      item: chartData.ranking.find((item) => item.name === params.name),
      type: 'ranking',
      value: String(params.name),
    });
  });
}

watch(
  () => props.data,
  async () => {
    await nextTick();
    renderCharts();
  },
  { deep: true, immediate: true },
);
</script>

<template>
  <div class="statistics-page">
    <div class="page-head">
      <div>
        <h2>{{ title }}</h2>
        <p>{{ description }}</p>
      </div>
      <div class="head-actions">
        <button type="button" @click="emit('refresh')">刷新</button>
        <button type="button" class="primary" @click="emit('export')">导出</button>
      </div>
    </div>

    <Skeleton v-if="loading && !data" active />
    <template v-else>
      <div class="kpi-grid">
        <div v-for="item in kpis" :key="item.field" class="stat-card">
          <div class="stat-label">{{ item.label }}</div>
          <div class="stat-value">{{ kpiValue(item) }}</div>
        </div>
      </div>

      <div class="chart-grid">
        <div class="chart-panel trend-panel">
          <div class="chart-title">{{ trendTitle }}</div>
          <EchartsUI v-if="hasTrend" ref="trendRef" class="chart-main" />
          <Empty v-else class="chart-empty" description="暂无趋势数据" />
        </div>
        <div class="chart-panel">
          <div class="chart-title">{{ pieTitle }}</div>
          <EchartsUI v-if="hasPie" ref="pieRef" class="chart-main" />
          <Empty v-else class="chart-empty" description="暂无占比数据" />
        </div>
      </div>

      <div class="chart-panel">
        <div class="chart-title">{{ rankingTitle }}</div>
        <EchartsUI v-if="hasRanking" ref="rankingRef" class="chart-rank" />
        <Empty v-else class="chart-empty" description="暂无排行数据" />
      </div>

      <div v-if="alerts.length > 0" class="alert-grid">
        <Alert
          v-for="item in alerts"
          :key="`${item.type}-${item.content}`"
          :message="item.title"
          :description="item.content"
          show-icon
          type="warning"
        />
      </div>
    </template>
  </div>
</template>

<style scoped>
.statistics-page {
  margin-bottom: 16px;
}

.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.page-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.page-head p {
  margin: 4px 0 0;
  color: hsl(var(--muted-foreground));
  font-size: 13px;
}

.head-actions {
  display: flex;
  gap: 8px;
}

.head-actions button {
  height: 32px;
  border: 1px solid hsl(var(--border));
  border-radius: 6px;
  background: #fff;
  padding: 0 14px;
  cursor: pointer;
}

.head-actions .primary {
  border-color: #2563eb;
  background: #2563eb;
  color: #fff;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.stat-card,
.chart-panel {
  border: 1px solid #edf0f5;
  border-radius: 6px;
  background: #fff;
  padding: 14px;
}

.stat-label,
.chart-title {
  color: #64748b;
  font-size: 13px;
}

.stat-value {
  margin-top: 6px;
  color: #0f172a;
  font-size: 22px;
  font-weight: 650;
}

.chart-grid {
  display: grid;
  grid-template-columns: minmax(0, 65fr) minmax(320px, 35fr);
  gap: 12px;
  margin-bottom: 12px;
}

.chart-title {
  margin-bottom: 10px;
  font-weight: 500;
}

.chart-main {
  height: 300px;
}

.chart-rank {
  height: 280px;
}

.chart-empty {
  height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alert-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
}

@media (max-width: 1100px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .chart-grid,
  .alert-grid {
    grid-template-columns: 1fr;
  }
}
</style>

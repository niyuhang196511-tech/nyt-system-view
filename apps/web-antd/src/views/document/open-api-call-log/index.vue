<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref } from 'vue';

import {
  Button,
  Card,
  Col,
  Descriptions,
  DescriptionsItem,
  Drawer,
  Form,
  FormItem,
  Input,
  InputNumber,
  RangePicker,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
} from 'ant-design-vue';

import {
  downloadDocumentGenerateRecord,
  getDocumentGenerateRecord,
  getDocumentOpenApiCallLogPage,
  getDocumentOpenApiCallLogStatistics,
} from '#/api/document';
import { getRangePickerDefaultProps } from '#/utils';

const loading = ref(false);
const statisticsLoading = ref(false);
const detailLoading = ref(false);
const detailOpen = ref(false);
const detail = ref<DocumentApi.GenerateRecord>();
const rows = ref<DocumentApi.OpenApiCallLog[]>([]);
const statistics = ref<DocumentApi.OpenApiCallLogStatistics>({
  avgDurationMs: 0,
  byApiPath: [],
  byDate: [],
  byStatus: [],
  failCount: 0,
  successCount: 0,
  totalCount: 0,
});
const total = ref(0);
const query = reactive<DocumentApi.OpenApiCallLogPageParam>({
  pageNo: 1,
  pageSize: 10,
});
const timeRange = ref<[string, string]>();

function buildStatisticsParams(): DocumentApi.OpenApiCallLogStatisticsParam {
  const [startTime, endTime] = timeRange.value || [];
  return {
    appId: query.appId,
    appKey: query.appKey,
    endTime,
    startTime,
    status: query.status,
  };
}

function syncTimeRange() {
  const [startTime, endTime] = timeRange.value || [];
  query.startTime = startTime;
  query.endTime = endTime;
}

async function fetchRows() {
  syncTimeRange();
  loading.value = true;
  try {
    const result = await getDocumentOpenApiCallLogPage(query);
    rows.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

async function fetchStatistics() {
  syncTimeRange();
  statisticsLoading.value = true;
  try {
    statistics.value = await getDocumentOpenApiCallLogStatistics(
      buildStatisticsParams(),
    );
  } finally {
    statisticsLoading.value = false;
  }
}

function handleQuery() {
  query.pageNo = 1;
  Promise.all([fetchRows(), fetchStatistics()]);
}

function handleTableChange(pagination: any) {
  query.pageNo = pagination.current;
  query.pageSize = pagination.pageSize;
  fetchRows();
}

async function openGenerateRecord(recordId?: number) {
  if (!recordId) {
    return;
  }
  detailOpen.value = true;
  detailLoading.value = true;
  try {
    detail.value = await getDocumentGenerateRecord(recordId);
  } finally {
    detailLoading.value = false;
  }
}

async function downloadGenerateRecord(recordId?: number) {
  if (!recordId) {
    return;
  }
  const url = await downloadDocumentGenerateRecord(recordId);
  if (url) {
    window.open(url, '_blank');
  }
}

onMounted(fetchRows);
onMounted(fetchStatistics);
</script>

<template>
  <div>
    <Card>
      <Form layout="inline" :model="query">
        <FormItem label="应用 ID">
          <InputNumber v-model:value="query.appId" class="w-32" />
        </FormItem>
        <FormItem label="App Key">
          <Input v-model:value="query.appKey" allow-clear />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="query.status"
            allow-clear
            class="w-32"
            :options="[
              { label: '成功', value: 10 },
              { label: '失败', value: 20 },
            ]"
          />
        </FormItem>
        <FormItem label="创建时间">
          <RangePicker
            v-model:value="timeRange"
            v-bind="getRangePickerDefaultProps()"
            class="w-80"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="handleQuery">查询</Button>
        </FormItem>
      </Form>
    </Card>

    <Card class="mt-4" :loading="statisticsLoading">
      <Row :gutter="[16, 16]">
        <Col :lg="6" :md="12" :xs="24">
          <Statistic title="调用总数" :value="statistics.totalCount" />
        </Col>
        <Col :lg="6" :md="12" :xs="24">
          <Statistic title="成功次数" :value="statistics.successCount" />
        </Col>
        <Col :lg="6" :md="12" :xs="24">
          <Statistic title="失败次数" :value="statistics.failCount" />
        </Col>
        <Col :lg="6" :md="12" :xs="24">
          <Statistic
            title="平均耗时"
            :precision="2"
            suffix="ms"
            :value="statistics.avgDurationMs || 0"
          />
        </Col>
      </Row>
    </Card>

    <Card class="mt-4" title="统计明细">
      <Row :gutter="[16, 16]">
        <Col :lg="8" :xs="24">
          <Table
            row-key="status"
            size="small"
            :columns="[
              { title: '状态', dataIndex: 'status' },
              { title: '数量', dataIndex: 'count', width: 120 },
            ]"
            :data-source="statistics.byStatus"
            :loading="statisticsLoading"
            :pagination="false"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'status'">
                <Tag :color="record.status === 10 ? 'green' : 'red'">
                  {{ record.status === 10 ? '成功' : '失败' }}
                </Tag>
              </template>
            </template>
          </Table>
        </Col>
        <Col :lg="8" :xs="24">
          <Table
            row-key="apiPath"
            size="small"
            :columns="[
              { title: '接口', dataIndex: 'apiPath' },
              { title: '总数', dataIndex: 'totalCount', width: 90 },
              { title: '成功', dataIndex: 'successCount', width: 90 },
              { title: '失败', dataIndex: 'failCount', width: 90 },
              { title: '平均耗时(ms)', dataIndex: 'avgDurationMs', width: 130 },
            ]"
            :data-source="statistics.byApiPath"
            :loading="statisticsLoading"
            :pagination="false"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'avgDurationMs'">
                {{ record.avgDurationMs?.toFixed(2) || '-' }}
              </template>
            </template>
          </Table>
        </Col>
        <Col :lg="8" :xs="24">
          <Table
            row-key="date"
            size="small"
            :columns="[
              { title: '日期', dataIndex: 'date' },
              { title: '总数', dataIndex: 'totalCount', width: 90 },
              { title: '成功', dataIndex: 'successCount', width: 90 },
              { title: '失败', dataIndex: 'failCount', width: 90 },
              { title: '平均耗时(ms)', dataIndex: 'avgDurationMs', width: 130 },
            ]"
            :data-source="statistics.byDate"
            :loading="statisticsLoading"
            :pagination="false"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'avgDurationMs'">
                {{ record.avgDurationMs?.toFixed(2) || '-' }}
              </template>
            </template>
          </Table>
        </Col>
        <Col :lg="8" :xs="24">
          <Table
            row-key="templateId"
            size="small"
            :columns="[
              { title: '模板 ID', dataIndex: 'templateId' },
              { title: '总数', dataIndex: 'totalCount', width: 90 },
              { title: '成功', dataIndex: 'successCount', width: 90 },
              { title: '失败', dataIndex: 'failCount', width: 90 },
              { title: '平均耗时(ms)', dataIndex: 'avgDurationMs', width: 130 },
            ]"
            :data-source="statistics.byTemplate || []"
            :loading="statisticsLoading"
            :pagination="false"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'avgDurationMs'">
                {{ record.avgDurationMs?.toFixed(2) || '-' }}
              </template>
            </template>
          </Table>
        </Col>
      </Row>
    </Card>

    <Card class="mt-4">
      <Table
        row-key="id"
        :columns="[
          { title: 'App Key', dataIndex: 'appKey' },
          { title: '接口', dataIndex: 'apiPath' },
          { title: '模板 ID', dataIndex: 'templateId', width: 100 },
          { title: '客户端 IP', dataIndex: 'clientIp', width: 140 },
          { title: '请求号', dataIndex: 'requestNo' },
          { title: '状态', dataIndex: 'status', width: 100 },
          { title: '耗时(ms)', dataIndex: 'durationMs', width: 110 },
          { title: '生成记录', dataIndex: 'generateRecordId', width: 160 },
          { title: '错误信息', dataIndex: 'errorMessage' },
          { title: '创建时间', dataIndex: 'createTime', width: 180 },
        ]"
        :data-source="rows"
        :loading="loading"
        :pagination="{ current: query.pageNo, pageSize: query.pageSize, total }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'status'">
            <Tag :color="record.status === 10 ? 'green' : 'red'">
              {{ record.status === 10 ? '成功' : '失败' }}
            </Tag>
          </template>
          <template v-if="column.dataIndex === 'generateRecordId'">
            <Space v-if="record.generateRecordId">
              <Button
                size="small"
                type="link"
                @click="openGenerateRecord(record.generateRecordId)"
              >
                详情
              </Button>
              <Button
                size="small"
                type="link"
                @click="downloadGenerateRecord(record.generateRecordId)"
              >
                下载
              </Button>
            </Space>
            <span v-else>-</span>
          </template>
        </template>
      </Table>
    </Card>

    <Drawer v-model:open="detailOpen" title="生成记录详情" width="720">
      <Descriptions
        v-if="detail"
        bordered
        :column="1"
        size="small"
        :loading="detailLoading"
      >
        <DescriptionsItem label="模板名称">{{
          detail.templateName
        }}</DescriptionsItem>
        <DescriptionsItem label="模板编码">{{
          detail.templateCode
        }}</DescriptionsItem>
        <DescriptionsItem label="版本编号">{{
          detail.versionId
        }}</DescriptionsItem>
        <DescriptionsItem label="输出格式">{{
          detail.outputFormat
        }}</DescriptionsItem>
        <DescriptionsItem label="状态">
          <Tag :color="detail.status === 10 ? 'green' : 'red'">
            {{ detail.status === 10 ? '成功' : '失败' }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="文件名">{{
          detail.fileName || '-'
        }}</DescriptionsItem>
        <DescriptionsItem label="文件地址">{{
          detail.fileUrl || '-'
        }}</DescriptionsItem>
        <DescriptionsItem label="错误信息">{{
          detail.errorMessage || '-'
        }}</DescriptionsItem>
        <DescriptionsItem label="输入数据">
          <pre class="m-0 whitespace-pre-wrap break-all">{{
            detail.inputData || '{}'
          }}</pre>
        </DescriptionsItem>
        <DescriptionsItem label="创建时间">{{
          detail.createTime || '-'
        }}</DescriptionsItem>
      </Descriptions>
    </Drawer>
  </div>
</template>

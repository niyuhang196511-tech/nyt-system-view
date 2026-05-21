<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref } from 'vue';

import {
  Button,
  Card,
  Descriptions,
  DescriptionsItem,
  Drawer,
  Form,
  FormItem,
  Input,
  Select,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import {
  downloadDocumentGenerateRecord,
  getDocumentGenerateRecord,
  getDocumentGenerateRecordPage,
} from '#/api/document';

const loading = ref(false);
const detailLoading = ref(false);
const detailOpen = ref(false);
const detail = ref<DocumentApi.GenerateRecord>();
const records = ref<DocumentApi.GenerateRecord[]>([]);
const total = ref(0);
const query = reactive<DocumentApi.GenerateRecordPageParam>({
  pageNo: 1,
  pageSize: 10,
});

async function fetchRecords() {
  loading.value = true;
  try {
    const result = await getDocumentGenerateRecordPage(query);
    records.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

async function download(id: number) {
  const url = await downloadDocumentGenerateRecord(id);
  if (url) {
    window.open(url, '_blank');
  }
}

async function openDetail(id: number) {
  detailOpen.value = true;
  detailLoading.value = true;
  try {
    detail.value = await getDocumentGenerateRecord(id);
  } finally {
    detailLoading.value = false;
  }
}

function handleTableChange(pagination: any) {
  query.pageNo = pagination.current;
  query.pageSize = pagination.pageSize;
  fetchRecords();
}

onMounted(fetchRecords);
</script>

<template>
  <div>
    <Card>
      <Form layout="inline" :model="query">
        <FormItem label="模板名称">
          <Input v-model:value="query.templateName" allow-clear />
        </FormItem>
        <FormItem label="模板编码">
          <Input v-model:value="query.templateCode" allow-clear />
        </FormItem>
        <FormItem label="格式">
          <Select
            v-model:value="query.outputFormat"
            allow-clear
            class="w-32"
            :options="[
              { label: 'DOCX', value: 'DOCX' },
              { label: 'PDF', value: 'PDF' },
            ]"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="fetchRecords">查询</Button>
        </FormItem>
      </Form>
    </Card>

    <Card class="mt-4">
      <Table
        row-key="id"
        :columns="[
          { title: '模板名称', dataIndex: 'templateName' },
          { title: '模板编码', dataIndex: 'templateCode' },
          { title: '格式', dataIndex: 'outputFormat', width: 100 },
          { title: '状态', dataIndex: 'status', width: 100 },
          { title: '文件名', dataIndex: 'fileName' },
          { title: '创建时间', dataIndex: 'createTime', width: 180 },
          { title: '操作', key: 'action', width: 160 },
        ]"
        :data-source="records"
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
          <template v-if="column.key === 'action'">
            <Space>
              <Button size="small" type="link" @click="openDetail(record.id)">
                详情
              </Button>
              <Button
                v-if="record.fileUrl"
                size="small"
                type="link"
                @click="download(record.id)"
              >
                下载
              </Button>
            </Space>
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

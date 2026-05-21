<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref } from 'vue';

import {
  Button,
  Card,
  Form,
  FormItem,
  InputNumber,
  Select,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import { getDocumentArchiveRecordPage } from '#/api/document';

const loading = ref(false);
const records = ref<DocumentApi.ArchiveRecord[]>([]);
const total = ref(0);
const query = reactive<DocumentApi.ArchiveRecordPageParam>({
  pageNo: 1,
  pageSize: 10,
});

async function fetchRecords() {
  loading.value = true;
  try {
    const result = await getDocumentArchiveRecordPage(query);
    records.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function openFile(url?: string) {
  if (url) {
    window.open(url, '_blank');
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
        <FormItem label="归档规则 ID">
          <InputNumber v-model:value="query.archiveRuleId" class="w-40" />
        </FormItem>
        <FormItem label="批量任务 ID">
          <InputNumber v-model:value="query.batchTaskId" class="w-40" />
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
        <FormItem>
          <Button type="primary" @click="fetchRecords">查询</Button>
        </FormItem>
      </Form>
    </Card>

    <Card class="mt-4">
      <Table
        row-key="id"
        :columns="[
          { title: '文件名', dataIndex: 'fileName' },
          { title: '归档路径', dataIndex: 'archivePath' },
          { title: '批量任务', dataIndex: 'batchTaskId', width: 110 },
          { title: '生成记录', dataIndex: 'generateRecordId', width: 110 },
          { title: '状态', dataIndex: 'status', width: 100 },
          { title: '创建时间', dataIndex: 'createTime', width: 180 },
          { title: '操作', key: 'action', width: 100 },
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
              <Button
                v-if="record.fileUrl"
                size="small"
                type="link"
                @click="openFile(record.fileUrl)"
              >
                下载
              </Button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>
  </div>
</template>

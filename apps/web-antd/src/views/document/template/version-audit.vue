<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';

import {
  Button,
  Card,
  Form,
  FormItem,
  InputNumber,
  Select,
  Table,
  Tag,
} from 'ant-design-vue';

import { getDocumentTemplateVersionAuditPage } from '#/api/document';

const route = useRoute();
const loading = ref(false);
const rows = ref<DocumentApi.TemplateVersionAudit[]>([]);
const total = ref(0);
const query = reactive<DocumentApi.TemplateVersionAuditPageParam>({
  pageNo: 1,
  pageSize: 10,
  templateId: route.query.templateId
    ? Number(route.query.templateId)
    : undefined,
});

async function fetchRows() {
  loading.value = true;
  try {
    const result = await getDocumentTemplateVersionAuditPage(query);
    rows.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function handleTableChange(pagination: any) {
  query.pageNo = pagination.current;
  query.pageSize = pagination.pageSize;
  fetchRows();
}

onMounted(fetchRows);
</script>

<template>
  <div>
    <Card>
      <Form layout="inline" :model="query">
        <FormItem label="模板 ID">
          <InputNumber v-model:value="query.templateId" class="w-36" />
        </FormItem>
        <FormItem label="动作">
          <Select
            v-model:value="query.action"
            allow-clear
            class="w-36"
            :options="[
              { label: '上传', value: 'UPLOAD' },
              { label: '发布', value: 'PUBLISH' },
              { label: '回滚', value: 'ROLLBACK' },
            ]"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="fetchRows">查询</Button>
        </FormItem>
      </Form>
    </Card>

    <Card class="mt-4">
      <Table
        row-key="id"
        :columns="[
          { title: '模板 ID', dataIndex: 'templateId', width: 100 },
          { title: '原版本', dataIndex: 'fromVersionId', width: 110 },
          { title: '目标版本', dataIndex: 'toVersionId', width: 110 },
          { title: '动作', dataIndex: 'action', width: 110 },
          { title: '操作人', dataIndex: 'operatorUserId', width: 110 },
          { title: '备注', dataIndex: 'remark' },
          { title: '创建时间', dataIndex: 'createTime', width: 180 },
        ]"
        :data-source="rows"
        :loading="loading"
        :pagination="{ current: query.pageNo, pageSize: query.pageSize, total }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'action'">
            <Tag :color="record.action === 'ROLLBACK' ? 'orange' : 'green'">
              {{ record.action }}
            </Tag>
          </template>
        </template>
      </Table>
    </Card>
  </div>
</template>

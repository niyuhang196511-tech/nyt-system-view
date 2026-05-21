<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  message,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import {
  approveDocumentTemplate,
  archiveDocumentTemplate,
  deleteDocumentTemplate,
  deprecateDocumentTemplate,
  getDocumentTemplatePage,
  rejectDocumentTemplate,
  submitDocumentTemplateApproval,
} from '#/api/document';

const router = useRouter();
const loading = ref(false);
const templates = ref<DocumentApi.Template[]>([]);
const total = ref(0);
const statusText: Record<number, string> = {
  0: '草稿',
  1: '停用',
  10: '待审批',
  20: '已发布',
  30: '已驳回',
  40: '已废弃',
  50: '已归档',
};
const statusColor: Record<number, string> = {
  0: 'default',
  1: 'default',
  10: 'processing',
  20: 'green',
  30: 'red',
  40: 'orange',
  50: 'default',
};
const query = reactive<DocumentApi.TemplatePageParam>({
  pageNo: 1,
  pageSize: 10,
});

async function fetchTemplates() {
  loading.value = true;
  try {
    const result = await getDocumentTemplatePage(query);
    templates.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function handleTableChange(pagination: any) {
  query.pageNo = pagination.current;
  query.pageSize = pagination.pageSize;
  fetchTemplates();
}

async function deleteTemplate(record: DocumentApi.Template) {
  await deleteDocumentTemplate(record.id);
  message.success('删除成功');
  await fetchTemplates();
}

async function governTemplate(
  record: DocumentApi.Template,
  action: 'approve' | 'archive' | 'deprecate' | 'reject' | 'submit',
) {
  const remark = `${statusText[record.status] || '模板'} -> ${action}`;
  const data = { remark, templateId: record.id };
  if (action === 'submit') {
    await submitDocumentTemplateApproval(data);
  } else if (action === 'approve') {
    await approveDocumentTemplate(data);
  } else if (action === 'reject') {
    await rejectDocumentTemplate(data);
  } else if (action === 'deprecate') {
    await deprecateDocumentTemplate(data);
  } else {
    await archiveDocumentTemplate(data);
  }
  message.success('模板状态已更新');
  await fetchTemplates();
}

function showGovernInfo(record: DocumentApi.Template) {
  Modal.info({
    content: [
      `模板名称：${record.name}`,
      `模板编码：${record.code}`,
      `当前状态：${statusText[record.status] || record.status}`,
      `审批备注：${record.approvalRemark || '-'}`,
      `废弃时间：${record.deprecatedTime || '-'}`,
      `归档时间：${record.archiveTime || '-'}`,
    ].join('\n'),
    title: '模板治理信息',
    width: 620,
  });
}

onMounted(fetchTemplates);
</script>

<template>
  <div>
    <Card>
      <Form layout="inline" :model="query">
        <FormItem label="模板名称">
          <Input
            v-model:value="query.name"
            allow-clear
            placeholder="请输入模板名称"
          />
        </FormItem>
        <FormItem label="模板编码">
          <Input
            v-model:value="query.code"
            allow-clear
            placeholder="请输入模板编码"
          />
        </FormItem>
        <FormItem>
          <Space>
            <Button type="primary" @click="fetchTemplates">查询</Button>
            <Button @click="router.push('/document/template/upload')"
              >上传模板</Button
            >
          </Space>
        </FormItem>
      </Form>
    </Card>

    <Card class="mt-4">
      <Table
        row-key="id"
        :columns="[
          { title: '模板名称', dataIndex: 'name' },
          { title: '模板编码', dataIndex: 'code' },
          { title: '当前版本', dataIndex: 'currentVersionNo' },
          { title: '文件名', dataIndex: 'fileName' },
          { title: '状态', dataIndex: 'status' },
          { title: '操作', key: 'action', width: 560 },
        ]"
        :data-source="templates"
        :loading="loading"
        :pagination="{ current: query.pageNo, pageSize: query.pageSize, total }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'status'">
            <Tag :color="statusColor[record.status]">
              {{ statusText[record.status] || record.status }}
            </Tag>
          </template>
          <template v-if="column.key === 'action'">
            <Space>
              <Button
                size="small"
                type="link"
                @click="
                  router.push(`/document/template/variables?id=${record.id}`)
                "
              >
                变量配置
              </Button>
              <Button
                size="small"
                type="link"
                @click="
                  router.push(`/document/template/versions?id=${record.id}`)
                "
              >
                版本
              </Button>
              <Button
                size="small"
                type="link"
                @click="
                  router.push(`/document/generate?templateId=${record.id}`)
                "
              >
                生成
              </Button>
              <Button
                size="small"
                type="link"
                @click="showGovernInfo(record as DocumentApi.Template)"
              >
                治理
              </Button>
              <Button
                size="small"
                type="link"
                @click="
                  governTemplate(record as DocumentApi.Template, 'submit')
                "
              >
                提审
              </Button>
              <Button
                size="small"
                type="link"
                @click="
                  governTemplate(record as DocumentApi.Template, 'approve')
                "
              >
                通过
              </Button>
              <Button
                size="small"
                type="link"
                @click="
                  governTemplate(record as DocumentApi.Template, 'reject')
                "
              >
                驳回
              </Button>
              <Button
                size="small"
                type="link"
                @click="
                  governTemplate(record as DocumentApi.Template, 'deprecate')
                "
              >
                废弃
              </Button>
              <Button
                size="small"
                type="link"
                @click="
                  governTemplate(record as DocumentApi.Template, 'archive')
                "
              >
                归档
              </Button>
              <Popconfirm
                title="确认删除该模板？变量配置和版本记录将一并删除。"
                @confirm="deleteTemplate(record as DocumentApi.Template)"
              >
                <Button danger size="small" type="link">删除</Button>
              </Popconfirm>
            </Space>
          </template>
        </template>
      </Table>
    </Card>
  </div>
</template>

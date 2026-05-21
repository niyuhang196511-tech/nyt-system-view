<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref } from 'vue';

import {
  Button,
  Card,
  Drawer,
  Form,
  FormItem,
  Input,
  message,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import {
  createDocumentOpenApp,
  deleteDocumentOpenApp,
  getDocumentOpenAppPage,
  resetDocumentOpenAppSecret,
  updateDocumentOpenApp,
} from '#/api/document';

const loading = ref(false);
const saving = ref(false);
const open = ref(false);
const rows = ref<DocumentApi.OpenApp[]>([]);
const total = ref(0);
const query = reactive<DocumentApi.OpenAppPageParam>({
  pageNo: 1,
  pageSize: 10,
});
const form = reactive<DocumentApi.OpenApp>({
  name: '',
  status: 0,
});

async function fetchRows() {
  loading.value = true;
  try {
    const result = await getDocumentOpenAppPage(query);
    rows.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function resetForm(record?: DocumentApi.OpenApp) {
  Object.keys(form).forEach(
    (key) => delete form[key as keyof DocumentApi.OpenApp],
  );
  Object.assign(form, record || { name: '', status: 0 });
}

function createRow() {
  resetForm();
  open.value = true;
}

function editRow(record: DocumentApi.OpenApp) {
  resetForm(record);
  open.value = true;
}

async function saveRow() {
  if (!form.name) {
    message.warning('请输入应用名称');
    return;
  }
  saving.value = true;
  try {
    if (form.id) {
      await updateDocumentOpenApp(form);
      message.success('更新成功');
    } else {
      await createDocumentOpenApp(form);
      message.success('创建成功');
    }
    open.value = false;
    await fetchRows();
  } finally {
    saving.value = false;
  }
}

async function deleteRow(record: DocumentApi.OpenApp) {
  if (!record.id) {
    return;
  }
  await deleteDocumentOpenApp(record.id);
  message.success('删除成功');
  await fetchRows();
}

async function resetSecret(record: DocumentApi.OpenApp) {
  if (!record.id) {
    return;
  }
  const secret = await resetDocumentOpenAppSecret(record.id);
  message.success(`密钥已重置：${secret}`);
  await fetchRows();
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
        <FormItem label="应用名称">
          <Input v-model:value="query.name" allow-clear />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="query.status"
            allow-clear
            class="w-32"
            :options="[
              { label: '启用', value: 0 },
              { label: '停用', value: 1 },
            ]"
          />
        </FormItem>
        <FormItem>
          <Space>
            <Button type="primary" @click="fetchRows">查询</Button>
            <Button @click="createRow">新增应用</Button>
          </Space>
        </FormItem>
      </Form>
    </Card>

    <Card class="mt-4">
      <Table
        row-key="id"
        :columns="[
          { title: '应用名称', dataIndex: 'name' },
          { title: 'App Key', dataIndex: 'appKey' },
          { title: 'App Secret', dataIndex: 'appSecret' },
          { title: '密钥版本', dataIndex: 'secretVersion', width: 100 },
          { title: '状态', dataIndex: 'status', width: 100 },
          { title: '创建时间', dataIndex: 'createTime', width: 180 },
          { title: '操作', key: 'action', width: 220 },
        ]"
        :data-source="rows"
        :loading="loading"
        :pagination="{ current: query.pageNo, pageSize: query.pageSize, total }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'status'">
            <Tag :color="record.status === 0 ? 'green' : 'default'">
              {{ record.status === 0 ? '启用' : '停用' }}
            </Tag>
          </template>
          <template v-if="column.key === 'action'">
            <Space>
              <Button
                size="small"
                type="link"
                @click="editRow(record as DocumentApi.OpenApp)"
              >
                编辑
              </Button>
              <Popconfirm
                title="确认重置该开放 API 应用密钥？"
                @confirm="resetSecret(record as DocumentApi.OpenApp)"
              >
                <Button size="small" type="link">重置密钥</Button>
              </Popconfirm>
              <Popconfirm
                title="确认删除该开放 API 应用？"
                @confirm="deleteRow(record as DocumentApi.OpenApp)"
              >
                <Button danger size="small" type="link">删除</Button>
              </Popconfirm>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <Drawer v-model:open="open" title="开放 API 应用" width="560">
      <Form :model="form" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <FormItem label="应用名称" required>
          <Input v-model:value="form.name" />
        </FormItem>
        <FormItem label="App Key">
          <Input v-model:value="form.appKey" />
        </FormItem>
        <FormItem label="App Secret">
          <Input v-model:value="form.appSecret" />
        </FormItem>
        <FormItem label="IP 白名单">
          <Input
            v-model:value="form.ipWhitelist"
            placeholder="多个 IP 用英文逗号分隔，留空表示不限制"
          />
        </FormItem>
        <FormItem label="接口授权">
          <Input
            v-model:value="form.allowedApiPaths"
            placeholder="多个接口路径用英文逗号分隔，留空表示默认生成接口"
          />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="form.status"
            :options="[
              { label: '启用', value: 0 },
              { label: '停用', value: 1 },
            ]"
          />
        </FormItem>
        <FormItem label="备注">
          <Input v-model:value="form.remark" />
        </FormItem>
      </Form>
      <template #footer>
        <Space>
          <Button @click="open = false">取消</Button>
          <Button type="primary" :loading="saving" @click="saveRow"
            >保存</Button
          >
        </Space>
      </template>
    </Drawer>
  </div>
</template>

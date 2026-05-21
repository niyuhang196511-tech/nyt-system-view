<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref } from 'vue';

import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import {
  createDocumentRule,
  deleteDocumentRule,
  getDocumentRulePage,
  updateDocumentRule,
} from '#/api/document';
import { ImageUpload } from '#/components/upload';

interface FieldOption {
  label: string;
  value: number | string;
}

export interface FieldConfig {
  component?: 'imageUpload' | 'input' | 'number' | 'select';
  key: keyof DocumentApi.Rule;
  label: string;
  options?: readonly FieldOption[];
}

const props = defineProps<{
  fields: readonly FieldConfig[];
  ruleType: 'archive' | 'code' | 'number' | 'seal' | 'watermark';
  title: string;
}>();

const loading = ref(false);
const saving = ref(false);
const open = ref(false);
const rows = ref<DocumentApi.Rule[]>([]);
const total = ref(0);
const query = reactive<DocumentApi.RulePageParam>({
  pageNo: 1,
  pageSize: 10,
});
const form = reactive<DocumentApi.Rule>({
  name: '',
  status: 0,
});

async function fetchRows() {
  loading.value = true;
  try {
    const result = await getDocumentRulePage(props.ruleType, query);
    rows.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function resetForm(record?: DocumentApi.Rule) {
  Object.keys(form).forEach(
    (key) => delete form[key as keyof DocumentApi.Rule],
  );
  Object.assign(form, record || { name: '', status: 0 });
}

function createRow() {
  resetForm();
  open.value = true;
}

function editRow(record: DocumentApi.Rule) {
  resetForm(record);
  open.value = true;
}

async function saveRow() {
  if (!form.name) {
    message.warning('请输入名称');
    return;
  }
  saving.value = true;
  try {
    if (form.id) {
      await updateDocumentRule(props.ruleType, form);
      message.success('更新成功');
    } else {
      await createDocumentRule(props.ruleType, form);
      message.success('创建成功');
    }
    open.value = false;
    await fetchRows();
  } finally {
    saving.value = false;
  }
}

async function deleteRow(record: DocumentApi.Rule) {
  if (!record.id) {
    return;
  }
  await deleteDocumentRule(props.ruleType, record.id);
  message.success('删除成功');
  await fetchRows();
}

function handleTableChange(pagination: any) {
  query.pageNo = pagination.current;
  query.pageSize = pagination.pageSize;
  fetchRows();
}

function getFieldOptions(field: FieldConfig) {
  return field.options ? [...field.options] : undefined;
}

function getStringFieldValue(key: keyof DocumentApi.Rule) {
  const value = form[key];
  return typeof value === 'string' ? value : '';
}

function setStringFieldValue(
  key: keyof DocumentApi.Rule,
  value: string | string[],
) {
  form[key] = (Array.isArray(value) ? value.join(',') : value) as never;
}

onMounted(fetchRows);
</script>

<template>
  <div>
    <Card>
      <Form layout="inline" :model="query">
        <FormItem label="名称">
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
            <Button @click="createRow">新增</Button>
          </Space>
        </FormItem>
      </Form>
    </Card>

    <Card class="mt-4">
      <Table
        row-key="id"
        :columns="[
          { title: '名称', dataIndex: 'name' },
          { title: '状态', dataIndex: 'status', width: 100 },
          { title: '说明', dataIndex: 'description' },
          { title: '创建时间', dataIndex: 'createTime', width: 180 },
          { title: '操作', key: 'action', width: 150 },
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
                @click="editRow(record as DocumentApi.Rule)"
                >编辑</Button
              >
              <Popconfirm
                title="确认删除该规则？"
                @confirm="deleteRow(record as DocumentApi.Rule)"
              >
                <Button danger size="small" type="link">删除</Button>
              </Popconfirm>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <Modal
      v-model:open="open"
      :confirm-loading="saving"
      :title="form.id ? `编辑${title}` : `新增${title}`"
      @ok="saveRow"
    >
      <Form :model="form" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <FormItem label="名称" required>
          <Input v-model:value="form.name" />
        </FormItem>
        <FormItem v-for="field in fields" :key="field.key" :label="field.label">
          <Select
            v-if="field.component === 'select'"
            v-model:value="form[field.key]"
            allow-clear
            :options="getFieldOptions(field)"
          />
          <InputNumber
            v-else-if="field.component === 'number'"
            v-model:value="form[field.key]"
            class="w-full"
          />
          <ImageUpload
            v-else-if="field.component === 'imageUpload'"
            directory="document/rule"
            :max-size="5"
            :value="getStringFieldValue(field.key)"
            :show-description="true"
            @update:value="setStringFieldValue(field.key, $event)"
          />
          <Input v-else v-model:value="form[field.key]" />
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
        <FormItem label="说明">
          <Input v-model:value="form.description" />
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

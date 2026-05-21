<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  Button,
  Card,
  Checkbox,
  Input,
  InputNumber,
  message,
  Select,
  Space,
  Table,
} from 'ant-design-vue';

import {
  getDocumentTemplateVariables,
  saveDocumentTemplateVariables,
} from '#/api/document';

const route = useRoute();
const router = useRouter();
const templateId = Number(route.query.id);
const loading = ref(false);
const variables = ref<DocumentApi.TemplateVariable[]>([]);
const typeOptions = [
  { label: '文本', value: 'STRING' },
  { label: '数字', value: 'NUMBER' },
  { label: '日期', value: 'DATE' },
  { label: '布尔', value: 'BOOLEAN' },
];

async function fetchVariables() {
  loading.value = true;
  try {
    variables.value = await getDocumentTemplateVariables(templateId);
  } finally {
    loading.value = false;
  }
}

async function submit() {
  await saveDocumentTemplateVariables(templateId, variables.value);
  message.success('变量配置已保存');
}

onMounted(fetchVariables);
</script>

<template>
  <Card title="变量配置">
    <Table
      row-key="variableName"
      :columns="[
        { title: '变量名', dataIndex: 'variableName', width: 180 },
        { title: '显示名称', dataIndex: 'label', width: 180 },
        { title: '类型', dataIndex: 'variableType', width: 150 },
        { title: '必填', dataIndex: 'required', width: 90 },
        { title: '默认值', dataIndex: 'defaultValue', width: 180 },
        { title: '正则校验', dataIndex: 'validationRegex' },
        { title: '排序', dataIndex: 'sort', width: 100 },
      ]"
      :data-source="variables"
      :loading="loading"
      :pagination="false"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'label'">
          <Input v-model:value="record.label" />
        </template>
        <template v-else-if="column.dataIndex === 'variableType'">
          <Select
            v-model:value="record.variableType"
            :options="typeOptions"
            class="w-full"
          />
        </template>
        <template v-else-if="column.dataIndex === 'required'">
          <Checkbox v-model:checked="record.required" />
        </template>
        <template v-else-if="column.dataIndex === 'defaultValue'">
          <Input v-model:value="record.defaultValue" />
        </template>
        <template v-else-if="column.dataIndex === 'validationRegex'">
          <Input v-model:value="record.validationRegex" />
        </template>
        <template v-else-if="column.dataIndex === 'sort'">
          <InputNumber v-model:value="record.sort" :min="0" />
        </template>
      </template>
    </Table>
    <Space class="mt-4">
      <Button type="primary" @click="submit">保存</Button>
      <Button @click="router.back()">返回</Button>
    </Space>
  </Card>
</template>

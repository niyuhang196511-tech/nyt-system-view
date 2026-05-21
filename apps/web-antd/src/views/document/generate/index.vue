<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  message,
  Select,
  Space,
} from 'ant-design-vue';

import {
  generateDocument,
  getDocumentRulePage,
  getDocumentTemplatePage,
  getDocumentTemplateVariables,
  previewDocument,
} from '#/api/document';

const route = useRoute();
const templates = ref<DocumentApi.Template[]>([]);
const variables = ref<DocumentApi.TemplateVariable[]>([]);
const watermarkRules = ref<DocumentApi.Rule[]>([]);
const seals = ref<DocumentApi.Rule[]>([]);
const codeRules = ref<DocumentApi.Rule[]>([]);
const loading = ref(false);
const form = reactive<DocumentApi.GenerateData>({
  templateId: Number(route.query.templateId || 0),
  outputFormat: 'DOCX',
  data: {},
});

async function fetchTemplates() {
  const result = await getDocumentTemplatePage({ pageNo: 1, pageSize: 100 });
  templates.value = result.list;
  const firstTemplate = templates.value[0];
  if (!form.templateId && firstTemplate) {
    form.templateId = firstTemplate.id;
  }
}

async function fetchRules() {
  const [watermarkResult, sealResult, codeResult] = await Promise.all([
    getDocumentRulePage('watermark', { pageNo: 1, pageSize: 100, status: 0 }),
    getDocumentRulePage('seal', { pageNo: 1, pageSize: 100, status: 0 }),
    getDocumentRulePage('code', { pageNo: 1, pageSize: 100, status: 0 }),
  ]);
  watermarkRules.value = watermarkResult.list;
  seals.value = sealResult.list;
  codeRules.value = codeResult.list;
}

async function fetchVariables() {
  if (!form.templateId) {
    variables.value = [];
    return;
  }
  variables.value = await getDocumentTemplateVariables(form.templateId);
  const nextData: Record<string, any> = {};
  for (const variable of variables.value) {
    nextData[variable.variableName] =
      form.data[variable.variableName] ?? variable.defaultValue ?? '';
  }
  form.data = nextData;
}

async function submit(preview: boolean) {
  if (!form.templateId) {
    message.warning('请选择模板');
    return;
  }
  loading.value = true;
  try {
    const result = preview
      ? await previewDocument(form)
      : await generateDocument(form);
    message.success(preview ? '预览生成成功' : '文档生成成功');
    if (result.fileUrl) {
      window.open(result.fileUrl, '_blank');
    }
  } finally {
    loading.value = false;
  }
}

watch(() => form.templateId, fetchVariables);

onMounted(async () => {
  await Promise.all([fetchTemplates(), fetchRules()]);
  await fetchVariables();
});
</script>

<template>
  <Card title="文件生成">
    <Form :model="form" :label-col="{ span: 4 }" :wrapper-col="{ span: 12 }">
      <FormItem label="模板" required>
        <Select
          v-model:value="form.templateId"
          :options="templates.map((item) => ({ label: `${item.name}（${item.code}）`, value: item.id }))"
        />
      </FormItem>
      <FormItem label="输出格式" required>
        <Select
          v-model:value="form.outputFormat"
          :options="[
            { label: 'Word（DOCX）', value: 'DOCX' },
            { label: 'PDF', value: 'PDF' },
          ]"
        />
      </FormItem>
      <FormItem label="水印规则">
        <Select
          v-model:value="form.watermarkRuleId"
          allow-clear
          :options="watermarkRules.map((item) => ({ label: item.name, value: item.id }))"
        />
      </FormItem>
      <FormItem label="印章配置">
        <Select
          v-model:value="form.sealId"
          allow-clear
          :options="seals.map((item) => ({ label: item.name, value: item.id }))"
        />
      </FormItem>
      <FormItem label="编码规则">
        <Select
          v-model:value="form.codeRuleId"
          allow-clear
          :options="codeRules.map((item) => ({ label: item.name, value: item.id }))"
        />
      </FormItem>
      <FormItem
        v-for="variable in variables"
        :key="variable.variableName"
        :label="variable.label || variable.variableName"
        :required="variable.required"
      >
        <Input
          v-model:value="form.data[variable.variableName]"
          :placeholder="variable.variableName"
        />
      </FormItem>
      <FormItem :wrapper-col="{ offset: 4, span: 12 }">
        <Space>
          <Button :loading="loading" @click="submit(true)">预览</Button>
          <Button type="primary" :loading="loading" @click="submit(false)">
            生成
          </Button>
        </Space>
      </FormItem>
    </Form>
  </Card>
</template>

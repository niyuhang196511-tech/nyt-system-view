<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { computed, onMounted, reactive, ref } from 'vue';

import {
  Button,
  Card,
  Drawer,
  Form,
  FormItem,
  Input,
  InputNumber,
  message,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Textarea,
  TypographyText,
} from 'ant-design-vue';

import {
  createDocumentDesignerTemplate,
  deleteDocumentDesignerTemplate,
  exportDocumentDesignerTemplateImage,
  generateDocumentDesignerTemplate,
  getDocumentDesignerTemplatePage,
  previewDocumentDesignerTemplate,
  updateDocumentDesignerTemplate,
} from '#/api/document';

const props = defineProps<{
  templateType: 'CERTIFICATE' | 'HTML' | 'LABEL';
  title: string;
}>();

const loading = ref(false);
const saving = ref(false);
const generating = ref(false);
const exporting = ref(false);
const open = ref(false);
const previewing = ref(false);
const previewHtml = ref('');
const sampleDataJson = ref('');
const canvasWidth = ref<number>();
const canvasHeight = ref<number>();
const backgroundImageUrl = ref('');
const rows = ref<DocumentApi.DesignerTemplate[]>([]);
const total = ref(0);
const query = reactive<DocumentApi.DesignerTemplatePageParam>({
  pageNo: 1,
  pageSize: 10,
  templateType: props.templateType,
});
const form = reactive<DocumentApi.DesignerTemplate>({
  code: '',
  name: '',
  status: 0,
  templateType: props.templateType,
});

const defaultSampleData = {
  date: '2026-05-20',
  documentNo: 'DOC-20260520-001',
  name: '张三',
};

const templateExamples: Record<
  DocumentApi.DesignerTemplate['templateType'],
  Pick<DocumentApi.DesignerTemplate, 'content' | 'schemaJson'>
> = {
  CERTIFICATE: {
    content: `<section class="certificate">
  <h1>荣誉证书</h1>
  <p>授予：\${name}</p>
  <p>证书编号：\${documentNo}</p>
  <p class="date">\${date}</p>
</section>`,
    schemaJson: JSON.stringify(
      {
        fields: [
          { label: '姓名', name: 'name', type: 'string' },
          { label: '日期', name: 'date', type: 'date' },
          { label: '证书编号', name: 'documentNo', type: 'string' },
        ],
        page: { height: 842, width: 595 },
        title: '荣誉证书',
      },
      null,
      2,
    ),
  },
  HTML: {
    content: `<article>
  <h1>\${name} 的文档</h1>
  <p>编号：\${documentNo}</p>
  <p>日期：\${date}</p>
</article>`,
    schemaJson: JSON.stringify(
      {
        fields: [
          { label: '名称', name: 'name', type: 'string' },
          { label: '日期', name: 'date', type: 'date' },
          { label: '文档编号', name: 'documentNo', type: 'string' },
        ],
        layout: 'article',
      },
      null,
      2,
    ),
  },
  LABEL: {
    content: `<div class="label">
  <strong>\${name}</strong>
  <span>\${documentNo}</span>
  <small>\${date}</small>
</div>`,
    schemaJson: JSON.stringify(
      {
        fields: [
          { label: '名称', name: 'name', type: 'string' },
          { label: '日期', name: 'date', type: 'date' },
          { label: '标签编号', name: 'documentNo', type: 'string' },
        ],
        size: { height: 60, unit: 'mm', width: 90 },
      },
      null,
      2,
    ),
  },
};

const previewEmptyText = computed(() =>
  previewing.value ? '正在生成预览...' : '点击“预览”查看后端渲染结果',
);

async function fetchRows() {
  loading.value = true;
  try {
    query.templateType = props.templateType;
    const result = await getDocumentDesignerTemplatePage(query);
    rows.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

function resetForm(record?: DocumentApi.DesignerTemplate) {
  Object.keys(form).forEach(
    (key) => delete form[key as keyof DocumentApi.DesignerTemplate],
  );
  const example = templateExamples[props.templateType];
  Object.assign(
    form,
    record || {
      code: '',
      name: '',
      status: 0,
      templateType: props.templateType,
      ...example,
    },
  );
  sampleDataJson.value = JSON.stringify(defaultSampleData, null, 2);
  canvasWidth.value = undefined;
  canvasHeight.value = undefined;
  backgroundImageUrl.value = '';
  previewHtml.value = '';
}

function createRow() {
  resetForm();
  open.value = true;
}

function editRow(record: DocumentApi.DesignerTemplate) {
  resetForm(record);
  open.value = true;
}

async function saveRow() {
  if (!form.name || !form.code) {
    message.warning('请输入模板名称和编码');
    return;
  }
  saving.value = true;
  try {
    form.templateType = props.templateType;
    if (form.id) {
      await updateDocumentDesignerTemplate(form);
      message.success('更新成功');
    } else {
      await createDocumentDesignerTemplate(form);
      message.success('创建成功');
    }
    open.value = false;
    await fetchRows();
  } finally {
    saving.value = false;
  }
}

async function previewRow() {
  const data = parseSampleData();
  if (!data) {
    return;
  }
  previewing.value = true;
  try {
    form.templateType = props.templateType;
    const result = await previewDocumentDesignerTemplate({
      content: form.content,
      data,
      schemaJson: form.schemaJson,
      templateType: form.templateType,
    });
    previewHtml.value = result.html || '';
  } finally {
    previewing.value = false;
  }
}

function parseSampleData() {
  let data: Record<string, any>;
  try {
    data = sampleDataJson.value ? JSON.parse(sampleDataJson.value) : {};
  } catch {
    message.warning('示例 data 不是合法 JSON');
    return undefined;
  }
  return data;
}

async function generateRow(outputFormat: 'PDF' | 'PNG') {
  if (!form.id) {
    message.warning('请先保存模板后再生成文件');
    return;
  }
  const data = parseSampleData();
  if (!data) {
    return;
  }
  const loadingRef = outputFormat === 'PDF' ? generating : exporting;
  loadingRef.value = true;
  try {
    const payload: DocumentApi.DesignerTemplateGenerateData = {
      backgroundImageUrl: backgroundImageUrl.value || undefined,
      height: canvasHeight.value,
      outputFormat,
      data,
      templateId: form.id,
      width: canvasWidth.value,
    };
    const result =
      outputFormat === 'PDF'
        ? await generateDocumentDesignerTemplate(payload)
        : await exportDocumentDesignerTemplateImage(payload);
    if (result.fileUrl) {
      window.open(result.fileUrl, '_blank');
    }
    message.success(`${outputFormat} 文件已生成`);
  } finally {
    loadingRef.value = false;
  }
}

async function deleteRow(record: DocumentApi.DesignerTemplate) {
  if (!record.id) {
    return;
  }
  await deleteDocumentDesignerTemplate(record.id);
  message.success('删除成功');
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
        <FormItem label="模板名称">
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
            <Button @click="createRow">新增{{ title }}</Button>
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
                @click="editRow(record as DocumentApi.DesignerTemplate)"
              >
                编辑
              </Button>
              <Popconfirm
                title="确认删除该设计器模板？"
                @confirm="deleteRow(record as DocumentApi.DesignerTemplate)"
              >
                <Button danger size="small" type="link">删除</Button>
              </Popconfirm>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <Drawer v-model:open="open" :title="title" width="1180">
      <div class="designer-editor">
        <div class="designer-editor__form">
          <Form :model="form" layout="vertical">
            <div class="designer-editor__row">
              <FormItem label="模板名称" required>
                <Input v-model:value="form.name" />
              </FormItem>
              <FormItem label="模板编码" required>
                <Input v-model:value="form.code" />
              </FormItem>
            </div>
            <FormItem label="内容">
              <Textarea v-model:value="form.content" :rows="10" />
            </FormItem>
            <FormItem label="结构 JSON">
              <Textarea v-model:value="form.schemaJson" :rows="8" />
            </FormItem>
            <FormItem label="示例 data">
              <Textarea v-model:value="sampleDataJson" :rows="6" />
            </FormItem>
            <div class="designer-editor__row">
              <FormItem label="画布宽度">
                <InputNumber v-model:value="canvasWidth" class="w-full" />
              </FormItem>
              <FormItem label="画布高度">
                <InputNumber v-model:value="canvasHeight" class="w-full" />
              </FormItem>
            </div>
            <FormItem label="背景图 URL">
              <Input v-model:value="backgroundImageUrl" allow-clear />
            </FormItem>
            <div class="designer-editor__row">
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
            </div>
          </Form>
        </div>
        <div class="designer-editor__preview">
          <div class="designer-editor__preview-header">
            <div>
              <div class="designer-editor__preview-title">预览面板</div>
              <TypographyText type="secondary">
                使用当前 content、schemaJson 和示例 data 渲染
              </TypographyText>
            </div>
            <Button :loading="previewing" type="primary" @click="previewRow">
              预览
            </Button>
          </div>
          <div class="designer-editor__preview-body">
            <iframe
              v-if="previewHtml"
              class="designer-editor__iframe"
              sandbox=""
              :srcdoc="previewHtml"
              title="设计器模板预览"
            />
            <div v-else class="designer-editor__empty">
              {{ previewEmptyText }}
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Space>
          <Button :loading="previewing" @click="previewRow">预览</Button>
          <Button :loading="generating" @click="generateRow('PDF')"
            >生成 PDF</Button
          >
          <Button :loading="exporting" @click="generateRow('PNG')"
            >导出图片</Button
          >
          <Button @click="open = false">取消</Button>
          <Button type="primary" :loading="saving" @click="saveRow"
            >保存</Button
          >
        </Space>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
.designer-editor {
  display: grid;
  grid-template-columns: minmax(420px, 1fr) minmax(420px, 1fr);
  gap: 16px;
}

.designer-editor__form,
.designer-editor__preview {
  min-width: 0;
}

.designer-editor__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.designer-editor__preview {
  display: flex;
  min-height: 680px;
  flex-direction: column;
  border: 1px solid hsl(214deg 20% 90%);
  border-radius: 8px;
  background: hsl(210deg 20% 98%);
}

.designer-editor__preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid hsl(214deg 20% 90%);
  background: #fff;
}

.designer-editor__preview-title {
  font-size: 15px;
  font-weight: 600;
  line-height: 24px;
}

.designer-editor__preview-body {
  position: relative;
  flex: 1;
  min-height: 0;
  padding: 12px;
}

.designer-editor__iframe {
  width: 100%;
  height: 100%;
  min-height: 620px;
  border: 1px solid hsl(214deg 20% 88%);
  border-radius: 6px;
  background: #fff;
}

.designer-editor__empty {
  display: flex;
  height: 100%;
  min-height: 620px;
  align-items: center;
  justify-content: center;
  border: 1px dashed hsl(214deg 20% 82%);
  border-radius: 6px;
  color: hsl(215deg 16% 47%);
  background: #fff;
}

@media (max-width: 1180px) {
  .designer-editor {
    grid-template-columns: 1fr;
  }
}
</style>

<script setup lang="ts">
import type { DocumentBusinessTemplateApi } from '#/api/document/business-template';

import { computed, nextTick, reactive, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import {
  Form,
  FormItem,
  Input,
  message,
  Select,
  Space,
  Switch,
  Textarea,
  Tooltip,
} from 'ant-design-vue';

import {
  previewBusinessTemplate,
  updateBusinessTemplate,
} from '#/api/document/business-template';

import {
  defaultDesignerContent,
  defaultWatermarkState,
  sampleData,
  templateStatusOptions,
} from '../data';

interface WatermarkState {
  enabled: boolean;
  text: string;
}

const emit = defineEmits(['success']);
const saving = ref(false);
const previewLoading = ref(false);
const previewError = ref('');
const isModalOpen = ref(false);
const sampleDataJson = ref(JSON.stringify(sampleData, null, 2));
const previewHtml = ref('');
const watermark = reactive<WatermarkState>({ ...defaultWatermarkState });
let previewTimer: ReturnType<typeof setTimeout> | undefined;

const form = reactive<DocumentBusinessTemplateApi.BusinessTemplate>({
  id: 0,
  name: '',
  code: '',
  templateType: 'HTML',
  scene: 'SALES_CONTRACT',
  templateKey: 'SALES_CONTRACT_PRODUCTION',
  outputFormat: 'PDF',
  designMode: 'HTML',
  fixed: true,
  content: '',
  schemaJson: '',
  sealConfig: '',
  watermarkConfig: '',
  status: 0,
  description: '',
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    await saveTemplate();
  },
  onOpenChange(isOpen: boolean) {
    isModalOpen.value = isOpen;
    if (!isOpen) {
      previewHtml.value = '';
      previewError.value = '';
      clearPreviewTimer();
      return;
    }
    const data =
      modalApi.getData<DocumentBusinessTemplateApi.BusinessTemplate>();
    if (!data) {
      return;
    }
    Object.assign(form, data, {
      designMode: 'HTML',
      outputFormat: 'PDF',
      sealConfig: '{}',
      templateType: 'HTML',
    });
    parseWatermarkConfig(data.watermarkConfig);
    sampleDataJson.value = JSON.stringify(sampleData, null, 2);
    nextTick(() => schedulePreview(0));
  },
});

const previewStatusText = computed(() => {
  if (previewLoading.value) {
    return '实时预览生成中';
  }
  if (previewError.value) {
    return previewError.value;
  }
  return previewHtml.value ? '实时预览已同步' : '等待模板内容';
});

watch(
  () => [form.content, sampleDataJson.value, watermark.enabled, watermark.text],
  () => schedulePreview(),
);

async function saveTemplate() {
  saving.value = true;
  modalApi.lock();
  try {
    await updateBusinessTemplate(buildTemplatePayload());
    await modalApi.close();
    emit('success');
    message.success('保存成功');
  } finally {
    saving.value = false;
    modalApi.unlock();
  }
}

function parseSampleData(showMessage = true) {
  try {
    return JSON.parse(sampleDataJson.value || '{}');
  } catch {
    previewError.value = '预览数据不是合法 JSON';
    previewHtml.value = '';
    if (showMessage) {
      message.error('预览数据不是合法 JSON');
    }
    return undefined;
  }
}

async function previewTemplate() {
  if (!isModalOpen.value) {
    return;
  }
  const data = parseSampleData(false);
  if (!data) {
    return;
  }
  previewError.value = '';
  previewLoading.value = true;
  try {
    const result = await previewBusinessTemplate({
      content: form.content,
      data,
      designMode: 'HTML',
      schemaJson: '{}',
      sealConfig: '{}',
      templateType: 'HTML',
      watermarkConfig: buildWatermarkConfig(),
    });
    previewHtml.value = result.html;
  } catch (error: any) {
    previewError.value = error?.message || '预览生成失败';
  } finally {
    previewLoading.value = false;
  }
}

function schedulePreview(delay = 500) {
  if (!isModalOpen.value) {
    return;
  }
  clearPreviewTimer();
  previewTimer = setTimeout(() => {
    previewTemplate();
  }, delay);
}

function clearPreviewTimer() {
  if (!previewTimer) {
    return;
  }
  clearTimeout(previewTimer);
  previewTimer = undefined;
}

function applyDefaultDesignerContent() {
  form.content = defaultDesignerContent;
  if (!form.watermarkConfig) {
    Object.assign(watermark, defaultWatermarkState);
  }
}

function buildTemplatePayload(): DocumentBusinessTemplateApi.BusinessTemplate {
  return {
    ...form,
    designMode: 'HTML',
    schemaJson: '{}',
    sealConfig: '{}',
    templateType: 'HTML',
    watermarkConfig: buildWatermarkConfig(),
  };
}

function buildWatermarkConfig() {
  return JSON.stringify({
    enabled: watermark.enabled,
    text: watermark.text,
  });
}

function parseWatermarkConfig(config?: string) {
  Object.assign(watermark, defaultWatermarkState);
  if (!config) {
    return;
  }
  try {
    const parsed = JSON.parse(config);
    watermark.enabled = Boolean(parsed.enabled);
    watermark.text = parsed.text || defaultWatermarkState.text;
  } catch {
    watermark.enabled = false;
    watermark.text = defaultWatermarkState.text;
  }
}
</script>

<template>
  <Modal
    title="业务模板设计"
    class="business-template-designer-modal"
    :confirm-loading="saving"
  >
    <div class="designer-shell">
      <section class="editor-panel">
        <div class="template-strip">
          <div class="template-title-group">
            <span class="template-label">固定业务模板</span>
            <strong>{{ form.name }}</strong>
          </div>
          <div class="template-meta">
            <span>{{ form.templateKey }}</span>
            <span>{{ form.scene }}</span>
            <span>{{ form.outputFormat }}</span>
            <span>HTML</span>
          </div>
        </div>

        <Form class="editor-form" layout="vertical" :model="form">
          <div class="config-row">
            <FormItem label="状态">
              <Select
                v-model:value="form.status"
                :options="templateStatusOptions"
              />
            </FormItem>
            <FormItem label="说明">
              <Input v-model:value="form.description" allow-clear />
            </FormItem>
          </div>

          <div class="watermark-inline">
            <div class="watermark-switch">
              <span>水印</span>
              <Switch v-model:checked="watermark.enabled" />
            </div>
            <Input
              v-model:value="watermark.text"
              :disabled="!watermark.enabled"
              allow-clear
              placeholder="水印文本，可使用 ${companyName}"
            />
          </div>
        </Form>

        <div class="panel-head">
          <div>
            <div class="panel-title">HTML / CSS</div>
            <div class="panel-subtitle" v-pre>
              支持 ${customerName} 和 {{#each lines}} 明细列表渲染
            </div>
          </div>
          <Tooltip title="填入默认合同模板">
            <button
              class="tool-button"
              type="button"
              @click="applyDefaultDesignerContent"
            >
              <IconifyIcon icon="lucide:file-code-2" />
            </button>
          </Tooltip>
        </div>

        <Textarea
          v-model:value="form.content"
          class="code-editor"
          placeholder="在这里编辑合同 HTML/CSS，可使用 ${companySeal} 放置印章图片"
        />
      </section>

      <section class="preview-panel">
        <div class="preview-toolbar">
          <div>
            <div class="panel-title">A4 实时预览</div>
            <div
              class="panel-subtitle"
              :class="{ error: Boolean(previewError) }"
            >
              {{ previewStatusText }}
            </div>
          </div>
          <Space>
            <span class="preview-badge">210 x 297 mm</span>
            <IconifyIcon
              v-if="previewLoading"
              class="preview-spin"
              icon="lucide:loader-circle"
            />
          </Space>
        </div>

        <details class="sample-data-panel">
          <summary>预览数据</summary>
          <Textarea v-model:value="sampleDataJson" :rows="8" />
        </details>

        <div class="preview-stage">
          <div class="paper-stack">
            <div class="a4-page" :class="{ loading: previewLoading }">
              <iframe
                v-if="previewHtml"
                :srcdoc="previewHtml"
                title="模板预览"
              ></iframe>
              <div v-else class="preview-empty">
                {{ previewError || '正在准备实时预览' }}
              </div>
            </div>
            <div class="a4-page ghost-page" aria-hidden="true"></div>
          </div>
        </div>
      </section>
    </div>
  </Modal>
</template>

<style scoped>
.designer-shell {
  display: grid;
  grid-template-columns: minmax(430px, 0.82fr) minmax(720px, 1.18fr);
  gap: 16px;
  height: calc(100vh - 148px);
  min-height: 680px;
  padding: 2px;
  overflow: hidden;
}

.editor-panel,
.preview-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 16px;
  overflow: hidden;
  background: #f8fafc;
  border: 1px solid #d8e1ea;
}

.template-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 14px;
  margin-bottom: 14px;
  background:
    linear-gradient(90deg, rgb(15 23 42 / 4%) 1px, transparent 1px),
    linear-gradient(#fff, #f8fbff);
  background-size:
    18px 18px,
    auto;
  border: 1px solid #dbe4ee;
  border-left: 3px solid #2563eb;
}

.template-title-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.template-title-group strong {
  overflow: hidden;
  color: #0f172a;
  font-size: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.template-label {
  color: #64748b;
  font-size: 12px;
}

.template-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
  max-width: 52%;
}

.template-meta span,
.preview-badge {
  padding: 3px 8px;
  color: #475569;
  font-size: 12px;
  line-height: 18px;
  background: #fff;
  border: 1px solid #d8e1ea;
}

.editor-form {
  flex: 0 0 auto;
}

.config-row {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  gap: 12px;
}

.watermark-inline {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr);
  gap: 12px;
  padding: 10px 12px;
  margin-bottom: 14px;
  background: #fff;
  border: 1px solid #dbe4ee;
}

.watermark-switch,
.panel-head,
.preview-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.watermark-switch {
  justify-content: flex-start;
  color: #334155;
  white-space: nowrap;
}

.panel-head {
  flex: 0 0 auto;
  padding-top: 2px;
  margin-bottom: 10px;
}

.panel-title {
  color: #0f172a;
  font-size: 14px;
  font-weight: 700;
}

.panel-subtitle {
  margin-top: 3px;
  color: #64748b;
  font-size: 12px;
}

.panel-subtitle.error {
  color: #d4380d;
}

.code-editor {
  flex: 1 1 auto;
  min-height: 0;
  font-family: Consolas, Monaco, monospace;
  font-size: 12px;
  line-height: 1.55;
}

.code-editor :deep(textarea) {
  height: 100% !important;
  min-height: 100% !important;
  resize: none;
}

.tool-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: #334155;
  cursor: pointer;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}

.tool-button:hover {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.preview-toolbar {
  flex: 0 0 auto;
  padding: 2px 2px 12px;
}

.preview-spin {
  color: #2563eb;
  animation: spin 1s linear infinite;
}

.sample-data-panel {
  flex: 0 0 auto;
  margin-bottom: 12px;
  background: #fff;
  border: 1px solid #dbe4ee;
}

.sample-data-panel summary {
  padding: 9px 12px;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  user-select: none;
}

.sample-data-panel :deep(.ant-input) {
  border-right: 0;
  border-bottom: 0;
  border-left: 0;
  border-radius: 0;
  box-shadow: none;
}

.preview-stage {
  display: flex;
  flex: 1 1 auto;
  align-items: flex-start;
  justify-content: center;
  min-height: 0;
  padding: 18px 18px 36px;
  overflow: auto;
  background:
    linear-gradient(90deg, rgb(148 163 184 / 14%) 1px, transparent 1px),
    linear-gradient(rgb(148 163 184 / 14%) 1px, transparent 1px), #eef2f7;
  background-size: 18px 18px;
  border: 1px solid #cbd5e1;
}

.paper-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(100%, 760px);
  gap: 24px;
}

.a4-page {
  position: relative;
  width: min(100%, 720px);
  aspect-ratio: 210 / 297;
  overflow: auto;
  background: #fff;
  border: 1px solid #d7dde5;
  box-shadow:
    0 18px 42px rgb(15 23 42 / 16%),
    0 1px 0 rgb(255 255 255 / 90%) inset;
}

.a4-page::before {
  position: sticky;
  top: 0;
  z-index: 2;
  display: block;
  height: 12px;
  content: '';
  background: linear-gradient(#fff, rgb(255 255 255 / 0%));
}

.a4-page.loading {
  opacity: 0.78;
}

.a4-page iframe {
  width: 100%;
  height: calc(100% - 12px);
  border: 0;
  background: #fff;
}

.ghost-page {
  min-height: 240px;
  pointer-events: none;
  opacity: 0.72;
}

.ghost-page::after {
  position: absolute;
  top: 28px;
  left: 50%;
  color: #94a3b8;
  font-size: 12px;
  content: '下一页';
  transform: translateX(-50%);
}

.preview-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 24px;
  color: #64748b;
  text-align: center;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

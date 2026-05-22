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
  defaultWatermarkState,
  getDefaultDesignerContent,
  getSampleData,
  getVariableGroups,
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
const sampleDataJson = ref(JSON.stringify(getSampleData(), null, 2));
const previewHtml = ref('');
const previewPageHtmls = ref<string[]>([]);
const previewPageHeight = ref(0);
const previewPageWidth = ref(0);
const previewFrameKey = ref(0);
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
      previewPageHtmls.value = [];
      previewPageHeight.value = 0;
      previewPageWidth.value = 0;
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
    sampleDataJson.value = JSON.stringify(getSampleData(form.templateKey), null, 2);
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

const variableGroups = computed(() => getVariableGroups(form.templateKey));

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
    previewPageHtmls.value = [];
    previewPageHeight.value = 0;
    previewPageWidth.value = 0;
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
  previewHtml.value = '';
  previewPageHtmls.value = [];
  previewPageHeight.value = 0;
  previewPageWidth.value = 0;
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
    previewFrameKey.value += 1;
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
  form.content = getDefaultDesignerContent(form.templateKey);
  if (!form.watermarkConfig) {
    Object.assign(watermark, defaultWatermarkState);
  }
}

async function copyVariable(placeholder: string) {
  await navigator.clipboard.writeText(placeholder);
  message.success('变量已复制');
}

function handlePreviewLoad(event: Event) {
  const iframe = event.currentTarget as HTMLIFrameElement | null;
  window.requestAnimationFrame(() => {
    if (!iframe || !iframe.isConnected) {
      return;
    }
    const doc = iframe.contentDocument;
    if (!doc?.body) {
      previewPageHtmls.value = [];
      previewPageHeight.value = 0;
      previewPageWidth.value = 0;
      return;
    }
    const pageEl = document.querySelector(
      '.business-template-preview-stage .a4-page',
    ) as HTMLElement | null;
    const pageWidth = pageEl?.clientWidth || iframe.clientWidth;
    const pageHeight = pageEl?.clientHeight || pageWidth * (297 / 210);
    previewPageWidth.value = pageWidth;
    previewPageHeight.value = pageHeight;
    iframe.style.width = `${pageWidth}px`;
    iframe.style.height = `${pageHeight}px`;
    previewPageHtmls.value = buildPaginatedPreviewHtml(doc, pageHeight);
  });
}

function buildPaginatedPreviewHtml(sourceDoc: Document, pageHeight: number) {
  const headHtml = sourceDoc.head?.innerHTML || '';
  const bodyAttrs = Array.from(sourceDoc.body?.attributes || [])
    .map((attr) => `${attr.name}="${escapeAttribute(attr.value)}"`)
    .join(' ');
  const measureDoc = sourceDoc;
  const measureBody = measureDoc.body;
  const sourceNodes = Array.from(measureBody?.childNodes || []).filter(
    (node) => !isIgnorablePreviewNode(node),
  );
  const persistentStyleHtml = sourceNodes
    .filter((node) => isPersistentPreviewStyleNode(node))
    .map((node) => serializePreviewNode(node))
    .join('');
  const units = sourceNodes
    .filter((node) => !isPersistentPreviewStyleNode(node))
    .flatMap((node) => collectPreviewUnits(node));
  resetMeasureBody();
  const pages: string[] = [];

  function pageHeightUsed() {
    const bodyRect = measureBody.getBoundingClientRect();
    const range = measureDoc.createRange();
    range.selectNodeContents(measureBody);
    let bottom = bodyRect.top;
    Array.from(range.getClientRects()).forEach((rect) => {
      bottom = Math.max(bottom, rect.bottom);
    });
    range.detach();
    measureBody.querySelectorAll('*').forEach((element) => {
      const rect = element.getBoundingClientRect();
      if (rect.width || rect.height) {
        bottom = Math.max(bottom, rect.bottom);
      }
    });
    return Math.ceil(Math.max(0, bottom - bodyRect.top));
  }

  function commitPage() {
    const html = getMeasureContentHtml();
    if (html.trim()) {
      pages.push(
        wrapPreviewPageHtml(headHtml, persistentStyleHtml, html, bodyAttrs),
      );
      resetMeasureBody();
    }
  }

  function appendUnit(unit: Node) {
    const clone = unit.cloneNode(true);
    measureBody.appendChild(clone);
    if (pageHeightUsed() <= pageHeight || !measureBody.childNodes.length) {
      return;
    }
    measureBody.removeChild(clone);
    commitPage();
    measureBody.appendChild(unit.cloneNode(true));
    if (pageHeightUsed() > pageHeight) {
      commitPage();
    }
  }

  units.forEach(appendUnit);
  commitPage();
  return pages.length
    ? pages
    : [wrapPreviewPageHtml(headHtml, persistentStyleHtml, '', bodyAttrs)];

  function resetMeasureBody() {
    measureBody.innerHTML = persistentStyleHtml;
  }

  function getMeasureContentHtml() {
    return Array.from(measureBody.childNodes)
      .filter((node) => !isPersistentPreviewStyleNode(node))
      .map((node) => serializePreviewNode(node))
      .join('');
  }
}

function collectPreviewUnits(node: Node, ancestors: Element[] = []): Node[] {
  if (isIgnorablePreviewNode(node)) {
    return [];
  }
  if (node.nodeType === Node.TEXT_NODE) {
    const ownerDocument = node.ownerDocument;
    if (!ownerDocument) {
      return [];
    }
    return splitPreviewText(node.textContent || '').map((text) =>
      wrapPreviewUnit(ancestors, ownerDocument.createTextNode(text)),
    );
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return [wrapPreviewUnit(ancestors, node)];
  }
  const element = node as Element;
  if (!canSplitPreviewElement(element)) {
    return [wrapPreviewUnit(ancestors, element)];
  }
  const nextAncestors = [...ancestors, element];
  const childUnits = Array.from(element.childNodes).flatMap((child) =>
    collectPreviewUnits(child, nextAncestors),
  );
  return childUnits.length ? childUnits : [wrapPreviewUnit(ancestors, element)];
}

function canSplitPreviewElement(element: Element) {
  const tagName = element.tagName.toLowerCase();
  if (
    [
      'br',
      'canvas',
      'iframe',
      'img',
      'input',
      'style',
      'svg',
      'table',
      'tbody',
      'td',
      'tfoot',
      'th',
      'thead',
      'tr',
    ].includes(tagName)
  ) {
    return false;
  }
  if (
    element.classList.contains('avoid-break') ||
    element.getAttribute('style')?.includes('break-inside: avoid') ||
    element.getAttribute('style')?.includes('page-break-inside: avoid')
  ) {
    return false;
  }
  const children = Array.from(element.childNodes).filter(
    (child) => !isIgnorablePreviewNode(child),
  );
  if (children.length <= 1) {
    return false;
  }
  const display =
    element.ownerDocument.defaultView?.getComputedStyle(element).display || '';
  if (
    display.includes('flex') ||
    display.includes('grid') ||
    display.startsWith('inline') ||
    display.startsWith('table')
  ) {
    return false;
  }
  if (['article', 'main', 'ol', 'section', 'ul'].includes(tagName)) {
    return true;
  }
  if (tagName === 'div') {
    return children.some((child) => isBlockPreviewElement(child));
  }
  return false;
}

function isBlockPreviewElement(node: Node) {
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return false;
  }
  const element = node as Element;
  const display =
    element.ownerDocument.defaultView?.getComputedStyle(element).display || '';
  return display === 'block' || display === 'list-item' || display === 'table';
}

function wrapPreviewUnit(ancestors: Element[], node: Node) {
  if (!ancestors.length) {
    return node.cloneNode(true);
  }
  const root = ancestors[0]!.cloneNode(false);
  let current = root;
  ancestors.slice(1).forEach((ancestor) => {
    const next = ancestor.cloneNode(false);
    current.appendChild(next);
    current = next;
  });
  current.appendChild(node.cloneNode(true));
  return root;
}

function splitPreviewText(text: string) {
  const lines = text.split(/\r?\n/);
  if (lines.length <= 1) {
    return [text];
  }
  return lines
    .map((line, index) => (index < lines.length - 1 ? `${line}\n` : line))
    .filter((line) => line.trim());
}

function isIgnorablePreviewNode(node: Node) {
  return node.nodeType === Node.TEXT_NODE && !node.textContent?.trim();
}

function isPersistentPreviewStyleNode(node: Node) {
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return false;
  }
  const element = node as Element;
  const tagName = element.tagName.toLowerCase();
  if (tagName === 'style') {
    return true;
  }
  return (
    tagName === 'link' &&
    element.getAttribute('rel')?.toLowerCase() === 'stylesheet'
  );
}

function serializePreviewNode(node: Node) {
  if (node.nodeType === Node.ELEMENT_NODE) {
    return (node as Element).outerHTML;
  }
  const container = node.ownerDocument?.createElement('div');
  if (!container) {
    return '';
  }
  container.appendChild(node.cloneNode(true));
  return container.innerHTML;
}

function wrapPreviewPageHtml(
  headHtml: string,
  persistentStyleHtml: string,
  bodyHtml: string,
  bodyAttrs: string,
) {
  return `<!doctype html><html><head>${headHtml}${persistentStyleHtml}<style id="document-preview-page-style">html,body{width:100%;min-height:0;overflow:hidden!important;scrollbar-width:none!important;}body::-webkit-scrollbar{display:none!important;}</style></head><body ${bodyAttrs}>${bodyHtml}</body></html>`;
}

function escapeAttribute(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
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

      <aside class="variable-panel">
        <div class="panel-title">可用变量</div>
        <div class="panel-subtitle">点击变量即可复制占位符</div>
        <div class="variable-scroll">
          <section
            v-for="group in variableGroups"
            :key="group.title"
            class="variable-group"
          >
            <div class="variable-group-title">{{ group.title }}</div>
            <button
              v-for="item in group.items"
              :key="`${group.title}-${item.placeholder}-${item.label}`"
              class="variable-chip"
              type="button"
              @click="copyVariable(item.placeholder)"
            >
              <span>{{ item.label }}</span>
              <code>{{ item.placeholder }}</code>
            </button>
          </section>
        </div>
      </aside>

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

        <iframe
          v-if="previewHtml"
          :key="`measure-${previewFrameKey}`"
          class="preview-measure-frame"
          :style="{
            width: previewPageWidth ? `${previewPageWidth}px` : undefined,
            height: previewPageHeight ? `${previewPageHeight}px` : undefined,
          }"
          :srcdoc="previewHtml"
          title="模板预览测量"
          tabindex="-1"
          @load="handlePreviewLoad"
        ></iframe>

        <div class="preview-stage business-template-preview-stage">
          <div class="paper-stack">
            <div
              v-for="(pageHtml, pageIndex) in previewPageHtmls.length
                ? previewPageHtmls
                : ['']"
              :key="pageIndex"
              class="a4-page"
              :class="{ loading: previewLoading }"
            >
              <iframe
                v-if="previewHtml && pageHtml"
                :key="`page-${pageIndex}-${previewFrameKey}`"
                :style="{
                  height: previewPageHeight ? `${previewPageHeight}px` : undefined,
                }"
                :srcdoc="pageHtml"
                scrolling="no"
                title="模板预览"
                tabindex="-1"
              ></iframe>
              <div v-else class="preview-empty">
                {{ previewError || '正在准备实时预览' }}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </Modal>
</template>

<style scoped>
.designer-shell {
  display: grid;
  grid-template-columns: minmax(420px, 0.78fr) 250px minmax(820px, 1.38fr);
  gap: 16px;
  height: calc(100vh - 148px);
  min-height: 680px;
  padding: 2px;
  overflow: hidden;
}

.editor-panel,
.variable-panel,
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

.variable-panel {
  padding: 14px;
  background: #fff;
}

.variable-scroll {
  flex: 1 1 auto;
  min-height: 0;
  padding-right: 4px;
  margin-top: 12px;
  overflow: auto;
}

.variable-group {
  padding: 10px;
  margin-bottom: 10px;
  background: #f8fafc;
  border: 1px solid #dde6ef;
}

.variable-group-title {
  margin-bottom: 8px;
  color: #1e293b;
  font-size: 13px;
  font-weight: 700;
}

.variable-chip {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 7px 8px;
  margin-bottom: 6px;
  color: #334155;
  text-align: left;
  cursor: pointer;
  background: #fff;
  border: 1px solid #d7e0ea;
  border-radius: 4px;
}

.variable-chip:hover {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgb(37 99 235 / 8%);
}

.variable-chip code {
  margin-top: 3px;
  color: #2563eb;
  font-size: 12px;
  white-space: normal;
  word-break: break-all;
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
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(100%, 900px);
  gap: 24px;
}

.preview-measure-frame {
  position: fixed;
  top: 0;
  left: -10000px;
  z-index: -1;
  width: min(100%, 840px);
  pointer-events: none;
  visibility: hidden;
  border: 0;
}

.a4-page {
  position: relative;
  width: min(100%, 840px);
  aspect-ratio: 210 / 297;
  overflow: hidden;
  background: #fff;
  border: 1px solid #d7dde5;
  box-shadow:
    0 18px 42px rgb(15 23 42 / 16%),
    0 1px 0 rgb(255 255 255 / 90%) inset;
}

.a4-page.loading {
  opacity: 0.78;
}

.a4-page iframe {
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
  overflow: hidden;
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

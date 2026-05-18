<script lang="ts" setup>
import type { SalesSalesDeliveryApi } from '#/api/sales/sales-delivery';

import { nextTick, ref, watch } from 'vue';

import { Button, message, Modal, Radio, Spin } from 'ant-design-vue';

import {
  getSalesDeliveryNotePreview,
  markSalesDeliveryNotePreviewed,
} from '#/api/sales/sales-delivery';

const props = withDefaults(
  defineProps<{
    deliveryId?: number;
    loadPreviewApi?: (id: number) => Promise<any>;
    markPreviewed?: boolean;
    open?: boolean;
    title?: string;
  }>(),
  {
    deliveryId: undefined,
    loadPreviewApi: undefined,
    markPreviewed: true,
    open: false,
    title: '随货单预览',
  },
);

const emit = defineEmits<{
  previewed: [];
  'update:open': [open: boolean];
}>();

const loading = ref(false);
const selectedTemplate = ref<1 | 2 | 3 | 4>(1);
const preview = ref<SalesSalesDeliveryApi.DeliveryNotePreview>();
const pages = ref<SalesSalesDeliveryApi.DeliveryNoteLine[][]>([]);
const printAreaRef = ref<HTMLElement>();
const measureAreaRef = ref<HTMLElement>();
const measuringLines = ref<SalesSalesDeliveryApi.DeliveryNoteLine[]>([]);
const measuringPages = ref<SalesSalesDeliveryApi.DeliveryNoteLine[][]>([]);
let rebuildSeq = 0;
const defaultRemark =
  '1. 一式三联：白联客户记账联，粉联随货同行联，黄联本公司商务留存。2. 收到货物后，请及时安排验收，如有数量、质量问题，请于2天内联系本公司客服人员。';

function toNumber(value?: number) {
  return Number(value ?? 0);
}

function calcQuantity(lines: SalesSalesDeliveryApi.DeliveryNoteLine[]) {
  return lines.reduce((sum, line) => sum + toNumber(line.unitQuantity), 0);
}

function calcAmount(lines: SalesSalesDeliveryApi.DeliveryNoteLine[]) {
  return lines.reduce((sum, line) => sum + toNumber(line.amount), 0).toFixed(2);
}

function allLines() {
  return preview.value?.lines ?? [];
}

function hasPriceColumn() {
  return selectedTemplate.value === 1 || selectedTemplate.value === 2;
}

function showBottomInfo() {
  return selectedTemplate.value !== 4;
}

function tableColspan() {
  return hasPriceColumn() ? 13 : 11;
}

function getTitle() {
  if (selectedTemplate.value === 4) {
    return '货物详单';
  }
  return preview.value?.title || '出库单';
}

function templateTopClass() {
  return selectedTemplate.value === 4 ? 'top top-simple' : 'top';
}

function productNameWidth() {
  return hasPriceColumn() ? '15%' : '20%';
}

function manufacturerWidth() {
  return hasPriceColumn() ? '15%' : '20%';
}

function registrationWidth() {
  return hasPriceColumn() ? '11%' : '15%';
}

async function rebuildPages() {
  const seq = (rebuildSeq += 1);
  pages.value = [[]];
  await nextTick();
  if (seq !== rebuildSeq) return;
  await buildPages(preview.value?.lines ?? []);
  if (seq !== rebuildSeq) return;
  await shrinkOverflowPages();
}

function getHeight(element?: Element | null) {
  if (!(element instanceof HTMLElement)) {
    return 0;
  }
  return Math.ceil(Math.max(element.offsetHeight, element.scrollHeight));
}

function getPageLimitHeight() {
  return getHeight(measureAreaRef.value?.querySelector('.measure-limit'));
}

async function buildPages(lines: SalesSalesDeliveryApi.DeliveryNoteLine[]) {
  if (lines.length === 0) {
    pages.value = [[]];
    return;
  }
  const pageLimitHeight = getPageLimitHeight();
  if (pageLimitHeight <= 0) {
    pages.value = [lines];
    return;
  }
  const result: SalesSalesDeliveryApi.DeliveryNoteLine[][] = [];
  let currentPage: SalesSalesDeliveryApi.DeliveryNoteLine[] = [];

  for (const line of lines) {
    const candidatePage = [...currentPage, line];
    measuringPages.value = [candidatePage];
    await nextTick();
    const candidateElement = measureAreaRef.value?.querySelector(
      '.measure-pages .page',
    );
    const candidateHeight = getHeight(candidateElement);
    const canFit = candidateHeight <= pageLimitHeight;

    if (canFit || currentPage.length === 0) {
      currentPage = candidatePage;
      continue;
    }

    if (currentPage.length > 0) {
      result.push(currentPage);
    }
    currentPage = [line];
  }

  if (currentPage.length > 0) {
    result.push(currentPage);
  }
  measuringLines.value = [];
  measuringPages.value = [];
  pages.value = result.length > 0 ? result : [[]];
}

async function shrinkOverflowPages() {
  await nextTick();
  const normalized = pages.value.map((page) => [...page]);
  let changed = false;
  let guard = 0;
  while (guard < 100) {
    guard += 1;
    measuringPages.value = normalized.map((page) => [...page]);
    await nextTick();
    const pageElements = [
      ...(measureAreaRef.value?.querySelectorAll('.measure-pages .page') ?? []),
    ] as HTMLElement[];
    const pageLimitHeight = getPageLimitHeight();
    const overflowIndex = pageElements.findIndex(
      (page) => getHeight(page) > pageLimitHeight,
    );
    if (overflowIndex === -1) {
      break;
    }
    const overflowPage = normalized[overflowIndex];
    if (!overflowPage || overflowPage.length <= 1) {
      break;
    }
    const movedLine = overflowPage.pop()!;
    if (!normalized[overflowIndex + 1]) {
      normalized[overflowIndex + 1] = [];
    }
    normalized[overflowIndex + 1]!.unshift(movedLine);
    pages.value = normalized.map((page) => [...page]);
    changed = true;
  }
  if (changed) {
    pages.value = normalized.filter((page) => page.length > 0);
  }
}

async function loadPreview() {
  if (!props.deliveryId) return;
  loading.value = true;
  try {
    const loadApi = props.loadPreviewApi ?? getSalesDeliveryNotePreview;
    preview.value = await loadApi(props.deliveryId);
    await rebuildPages();
    await nextTick();
  } finally {
    loading.value = false;
  }
}

function close() {
  emit('update:open', false);
}

async function markPreviewedAfterPrint() {
  if (
    !props.markPreviewed ||
    !props.deliveryId ||
    preview.value?.deliveryNotePreviewed
  ) {
    return;
  }
  await markSalesDeliveryNotePreviewed(props.deliveryId);
  if (preview.value) {
    preview.value.deliveryNotePreviewed = true;
  }
  emit('previewed');
}

async function printWithLodop() {
  const lodop = (window as any).LODOP || (window as any).getLodop?.();
  const printContainer = printAreaRef.value?.querySelector(
    '#print-container',
  ) as HTMLElement | null;
  if (!lodop || !printContainer || printContainer.innerHTML.trim() === '') {
    message.warning('未检测到 C-Lodop 插件');
    return;
  }
  const cloneContainer = printContainer.cloneNode(true) as HTMLElement;
  cloneContainer.querySelectorAll('.preview-page').forEach((wrapper) => {
    const page = wrapper.querySelector('.page');
    if (page) {
      wrapper.replaceWith(page.cloneNode(true));
    }
  });
  const style =
    '<style>@charset "UTF-8";.print-container{width:740px;font-family:"Microsoft YaHei",sans-serif;font-size:10px;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}.page{page-break-after:always;position:relative;color:#000}.page .header{text-align:center;font-weight:bold;font-size:1.5em}.page .top{display:flex;flex-wrap:wrap}.page .top .item{width:50%}.page .top .item span{font-weight:bold}.page .float-item{position:absolute;right:25px;top:15px}.page .product{width:100%;border-collapse:collapse;text-align:center;table-layout:fixed}.page .product thead td{height:28px;padding:0 2px;font-weight:bold;line-height:1.2;vertical-align:middle}.page .product tfoot .total{display:flex;justify-content:space-around;align-items:center}.page .product td{border:1px solid #000;word-wrap:break-word;white-space:normal}.page .bottom .information{display:flex}.page .bottom .information .item{flex:1;text-align:center}.page .bottom .information .item .label{font-weight:bold}.page .bottom .desc{word-wrap:break-word;white-space:normal}</style>';
  const printContent = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>销货单-出库单打印</title>${style}</head><body>${cloneContainer.outerHTML}</body></html>`;
  lodop.PRINT_INIT('销货随货单');
  lodop.SET_PRINT_PAGESIZE(1, '210mm', '140mm', '出库单21.5');
  lodop.ADD_PRINT_HTM('5mm', '5mm', '210mm', '130mm', printContent);
  const printed = lodop.PREVIEW();
  if (printed !== false) {
    await markPreviewedAfterPrint();
  }
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      void loadPreview();
    } else {
      preview.value = undefined;
      pages.value = [];
    }
  },
);

watch(selectedTemplate, () => {
  if (preview.value) {
    void rebuildPages();
  }
});
</script>

<template>
  <Modal
    :open="open"
    :title="title"
    width="1160px"
    wrap-class-name="delivery-note-preview-modal"
    @cancel="close"
  >
    <Spin :spinning="loading">
      <div class="template-toolbar">
        <span>随货单模板：</span>
        <Radio.Group v-model:value="selectedTemplate" button-style="solid">
          <Radio.Button :value="1">模板一</Radio.Button>
          <Radio.Button :value="2">模板二</Radio.Button>
          <Radio.Button :value="3">模板三</Radio.Button>
          <Radio.Button :value="4">模板四</Radio.Button>
        </Radio.Group>
      </div>
      <div ref="printAreaRef" class="delivery-note-print-area">
        <div id="print-container" class="print-container">
          <div
            v-for="(pageLines, pageIndex) in pages"
            :key="pageIndex"
            class="preview-page"
          >
            <div class="page">
              <div class="header">{{ getTitle() }}</div>
              <div class="float-item">
                第{{ pageIndex + 1 }}页共{{ pages.length }}页
              </div>

              <div :class="templateTopClass()">
                <template v-if="selectedTemplate === 1">
                  <div class="item">
                    <span>客户名称：</span>
                    {{ preview?.customerName || '-' }}
                  </div>
                  <div class="item">
                    <span>单据日期：</span>
                    {{ preview?.orderDate || '-' }}
                  </div>
                  <div class="item">
                    <span>仓库地址：</span>
                    {{ preview?.warehouseAddress || '-' }}
                  </div>
                  <div class="item">
                    <span>电话：</span>
                    {{ preview?.customerPhone || '-' }}
                  </div>
                  <div class="item">
                    <span>客户地址：</span>
                    {{ preview?.customerAddress || '-' }}
                  </div>
                  <div class="item">
                    <span>单据编号：</span>
                    {{ preview?.orderNumber || '-' }}
                  </div>
                </template>
                <template
                  v-else-if="selectedTemplate === 2 || selectedTemplate === 3"
                >
                  <div class="item">
                    <span>客户名称：</span>
                    {{ preview?.customerName || '-' }}
                  </div>
                  <div class="item">
                    <span>单据日期：</span>
                    {{ preview?.orderDate || '-' }}
                  </div>
                  <div class="item">
                    <span>电话：</span>
                    {{ preview?.customerPhone || '-' }}
                  </div>
                  <div class="item">
                    <span>客户地址：</span>
                    {{ preview?.customerAddress || '-' }}
                  </div>
                  <div class="item">
                    <span>单据编号：</span>
                    {{ preview?.orderNumber || '-' }}
                  </div>
                </template>
                <template v-else>
                  <div class="item">
                    <span>单据日期：</span>
                    {{ preview?.orderDate || '-' }}
                  </div>
                  <div class="item">
                    <span>单据编号：</span>
                    {{ preview?.orderNumber || '-' }}
                  </div>
                </template>
              </div>

              <div class="product-body">
                <table class="product">
                  <thead>
                    <tr>
                      <td style="width: 2%">序号</td>
                      <td :style="{ width: productNameWidth() }">货品名称</td>
                      <td style="width: 8%">型号规格</td>
                      <td :style="{ width: manufacturerWidth() }">
                        生产厂家/许可证
                      </td>
                      <td style="width: 6%">数量</td>
                      <td style="width: 5%">单位</td>
                      <template v-if="hasPriceColumn()">
                        <td style="width: 7%">单价(RMB)</td>
                        <td style="width: 7%">金额(RMB)</td>
                      </template>
                      <td style="width: 7%">批号</td>
                      <td style="width: 9%">
                        <div>生产日期</div>
                        <div>失效日期</div>
                      </td>
                      <td :style="{ width: registrationWidth() }">注册证号</td>
                      <td style="width: 4%">储运条件</td>
                      <td style="width: 4%">质量状况</td>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="line in pageLines" :key="line.seq">
                      <td>{{ line.seq }}</td>
                      <td>{{ line.productName || '-' }}</td>
                      <td>{{ line.modelName || '-' }}</td>
                      <td>{{ line.manufacturerName || '-' }}</td>
                      <td>{{ line.unitQuantity || 0 }}</td>
                      <td>{{ line.unitName || '-' }}</td>
                      <template v-if="hasPriceColumn()">
                        <td>{{ line.unitPrice || 0 }}</td>
                        <td>{{ line.amount || 0 }}</td>
                      </template>
                      <td>{{ line.batchNumber || '-' }}</td>
                      <td>
                        <div>{{ line.productionDate || '-' }}</div>
                        <div>{{ line.expiryDate || '-' }}</div>
                      </td>
                      <td>{{ line.regNumber || '-' }}</td>
                      <td>{{ line.storageCondition || '-' }}</td>
                      <td>{{ line.qualityStatus || '-' }}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td :colspan="tableColspan()">
                        <div class="total">
                          <span>
                            总件数：{{ calcQuantity(pageLines) }}/{{
                              calcQuantity(allLines())
                            }}
                          </span>
                          <span v-if="hasPriceColumn()">
                            总金额：{{ calcAmount(pageLines) }}/{{
                              calcAmount(allLines())
                            }}
                          </span>
                        </div>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div v-if="showBottomInfo()" class="bottom">
                <div class="information">
                  <div class="item">
                    <span>制单人：</span>
                    {{ preview?.makerName || '-' }}
                  </div>
                  <div class="item">
                    <span>出库复核：{{ preview?.makerName || '-' }}</span>
                  </div>
                  <div class="item"><span>收货人：________________</span></div>
                  <div class="item"><span>收货人签章：</span></div>
                </div>
                <div class="desc">
                  {{ preview?.remark || defaultRemark }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div ref="measureAreaRef" class="delivery-note-measure">
        <div class="measure-limit"></div>
        <div class="measure-page print-container">
          <div class="page">
            <div class="header">{{ getTitle() }}</div>
            <div class="float-item">第1页共1页</div>
            <div :class="templateTopClass()">
              <template v-if="selectedTemplate === 1">
                <div class="item">
                  <span>客户名称：</span>
                  {{ preview?.customerName || '-' }}
                </div>
                <div class="item">
                  <span>单据日期：</span>
                  {{ preview?.orderDate || '-' }}
                </div>
                <div class="item">
                  <span>仓库地址：</span>
                  {{ preview?.warehouseAddress || '-' }}
                </div>
                <div class="item">
                  <span>电话：</span>
                  {{ preview?.customerPhone || '-' }}
                </div>
                <div class="item">
                  <span>客户地址：</span>
                  {{ preview?.customerAddress || '-' }}
                </div>
                <div class="item">
                  <span>单据编号：</span>
                  {{ preview?.orderNumber || '-' }}
                </div>
              </template>
              <template
                v-else-if="selectedTemplate === 2 || selectedTemplate === 3"
              >
                <div class="item">
                  <span>客户名称：</span>
                  {{ preview?.customerName || '-' }}
                </div>
                <div class="item">
                  <span>单据日期：</span>
                  {{ preview?.orderDate || '-' }}
                </div>
                <div class="item">
                  <span>电话：</span>
                  {{ preview?.customerPhone || '-' }}
                </div>
                <div class="item">
                  <span>客户地址：</span>
                  {{ preview?.customerAddress || '-' }}
                </div>
                <div class="item">
                  <span>单据编号：</span>
                  {{ preview?.orderNumber || '-' }}
                </div>
              </template>
              <template v-else>
                <div class="item">
                  <span>单据日期：</span>
                  {{ preview?.orderDate || '-' }}
                </div>
                <div class="item">
                  <span>单据编号：</span>
                  {{ preview?.orderNumber || '-' }}
                </div>
              </template>
            </div>
            <table class="product">
              <thead>
                <tr>
                  <td style="width: 2%">序号</td>
                  <td :style="{ width: productNameWidth() }">货品名称</td>
                  <td style="width: 8%">型号规格</td>
                  <td :style="{ width: manufacturerWidth() }">
                    生产厂家/许可证
                  </td>
                  <td style="width: 6%">数量</td>
                  <td style="width: 5%">单位</td>
                  <template v-if="hasPriceColumn()">
                    <td style="width: 7%">单价(RMB)</td>
                    <td style="width: 7%">金额(RMB)</td>
                  </template>
                  <td style="width: 7%">批号</td>
                  <td style="width: 9%">
                    <div>生产日期</div>
                    <div>失效日期</div>
                  </td>
                  <td :style="{ width: registrationWidth() }">注册证号</td>
                  <td style="width: 4%">储运条件</td>
                  <td style="width: 4%">质量状况</td>
                </tr>
              </thead>
              <tfoot>
                <tr>
                  <td :colspan="tableColspan()">
                    <div class="total">
                      <span>总件数：0/0</span>
                      <span v-if="hasPriceColumn()">总金额：0.00/0.00</span>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
            <div v-if="showBottomInfo()" class="bottom">
              <div class="information">
                <div class="item">
                  <span>制单人：</span>
                  {{ preview?.makerName || '-' }}
                </div>
                <div class="item">
                  <span>出库复核：{{ preview?.makerName || '-' }}</span>
                </div>
                <div class="item"><span>收货人：________________</span></div>
                <div class="item"><span>收货人签章：</span></div>
              </div>
              <div class="desc">
                {{ preview?.remark || defaultRemark }}
              </div>
            </div>
          </div>
        </div>
        <table class="measure-rows product">
          <thead>
            <tr>
              <td style="width: 2%">序号</td>
              <td :style="{ width: productNameWidth() }">货品名称</td>
              <td style="width: 8%">型号规格</td>
              <td :style="{ width: manufacturerWidth() }">生产厂家/许可证</td>
              <td style="width: 6%">数量</td>
              <td style="width: 5%">单位</td>
              <template v-if="hasPriceColumn()">
                <td style="width: 7%">单价(RMB)</td>
                <td style="width: 7%">金额(RMB)</td>
              </template>
              <td style="width: 7%">批号</td>
              <td style="width: 9%">
                <div>生产日期</div>
                <div>失效日期</div>
              </td>
              <td :style="{ width: registrationWidth() }">注册证号</td>
              <td style="width: 4%">储运条件</td>
              <td style="width: 4%">质量状况</td>
            </tr>
          </thead>
          <tbody>
            <tr v-for="line in measuringLines" :key="line.seq">
              <td>{{ line.seq }}</td>
              <td>{{ line.productName || '-' }}</td>
              <td>{{ line.modelName || '-' }}</td>
              <td>{{ line.manufacturerName || '-' }}</td>
              <td>{{ line.unitQuantity || 0 }}</td>
              <td>{{ line.unitName || '-' }}</td>
              <template v-if="hasPriceColumn()">
                <td>{{ line.unitPrice || 0 }}</td>
                <td>{{ line.amount || 0 }}</td>
              </template>
              <td>{{ line.batchNumber || '-' }}</td>
              <td>
                <div>{{ line.productionDate || '-' }}</div>
                <div>{{ line.expiryDate || '-' }}</div>
              </td>
              <td>{{ line.regNumber || '-' }}</td>
              <td>{{ line.storageCondition || '-' }}</td>
              <td>{{ line.qualityStatus || '-' }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td :colspan="tableColspan()">
                <div class="total">
                  <span>总件数：0/0</span>
                  <span v-if="hasPriceColumn()">总金额：0.00/0.00</span>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
        <div class="measure-pages print-container">
          <div
            v-for="(pageLines, pageIndex) in measuringPages"
            :key="pageIndex"
            class="page"
          >
            <div class="header">{{ getTitle() }}</div>
            <div class="float-item">
              第{{ pageIndex + 1 }}页共{{ measuringPages.length }}页
            </div>
            <div :class="templateTopClass()">
              <template v-if="selectedTemplate === 1">
                <div class="item">
                  <span>客户名称：</span>
                  {{ preview?.customerName || '-' }}
                </div>
                <div class="item">
                  <span>单据日期：</span>
                  {{ preview?.orderDate || '-' }}
                </div>
                <div class="item">
                  <span>仓库地址：</span>
                  {{ preview?.warehouseAddress || '-' }}
                </div>
                <div class="item">
                  <span>电话：</span>
                  {{ preview?.customerPhone || '-' }}
                </div>
                <div class="item">
                  <span>客户地址：</span>
                  {{ preview?.customerAddress || '-' }}
                </div>
                <div class="item">
                  <span>单据编号：</span>
                  {{ preview?.orderNumber || '-' }}
                </div>
              </template>
              <template
                v-else-if="selectedTemplate === 2 || selectedTemplate === 3"
              >
                <div class="item">
                  <span>客户名称：</span>
                  {{ preview?.customerName || '-' }}
                </div>
                <div class="item">
                  <span>单据日期：</span>
                  {{ preview?.orderDate || '-' }}
                </div>
                <div class="item">
                  <span>电话：</span>
                  {{ preview?.customerPhone || '-' }}
                </div>
                <div class="item">
                  <span>客户地址：</span>
                  {{ preview?.customerAddress || '-' }}
                </div>
                <div class="item">
                  <span>单据编号：</span>
                  {{ preview?.orderNumber || '-' }}
                </div>
              </template>
              <template v-else>
                <div class="item">
                  <span>单据日期：</span>
                  {{ preview?.orderDate || '-' }}
                </div>
                <div class="item">
                  <span>单据编号：</span>
                  {{ preview?.orderNumber || '-' }}
                </div>
              </template>
            </div>
            <table class="product">
              <thead>
                <tr>
                  <td style="width: 2%">序号</td>
                  <td :style="{ width: productNameWidth() }">货品名称</td>
                  <td style="width: 8%">型号规格</td>
                  <td :style="{ width: manufacturerWidth() }">
                    生产厂家/许可证
                  </td>
                  <td style="width: 6%">数量</td>
                  <td style="width: 5%">单位</td>
                  <template v-if="hasPriceColumn()">
                    <td style="width: 7%">单价(RMB)</td>
                    <td style="width: 7%">金额(RMB)</td>
                  </template>
                  <td style="width: 7%">批号</td>
                  <td style="width: 9%">
                    <div>生产日期</div>
                    <div>失效日期</div>
                  </td>
                  <td :style="{ width: registrationWidth() }">注册证号</td>
                  <td style="width: 4%">储运条件</td>
                  <td style="width: 4%">质量状况</td>
                </tr>
              </thead>
              <tbody>
                <tr v-for="line in pageLines" :key="line.seq">
                  <td>{{ line.seq }}</td>
                  <td>{{ line.productName || '-' }}</td>
                  <td>{{ line.modelName || '-' }}</td>
                  <td>{{ line.manufacturerName || '-' }}</td>
                  <td>{{ line.unitQuantity || 0 }}</td>
                  <td>{{ line.unitName || '-' }}</td>
                  <template v-if="hasPriceColumn()">
                    <td>{{ line.unitPrice || 0 }}</td>
                    <td>{{ line.amount || 0 }}</td>
                  </template>
                  <td>{{ line.batchNumber || '-' }}</td>
                  <td>
                    <div>{{ line.productionDate || '-' }}</div>
                    <div>{{ line.expiryDate || '-' }}</div>
                  </td>
                  <td>{{ line.regNumber || '-' }}</td>
                  <td>{{ line.storageCondition || '-' }}</td>
                  <td>{{ line.qualityStatus || '-' }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td :colspan="tableColspan()">
                    <div class="total">
                      <span>总件数：0/0</span>
                      <span v-if="hasPriceColumn()">总金额：0.00/0.00</span>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
            <div v-if="showBottomInfo()" class="bottom">
              <div class="information">
                <div class="item">
                  <span>制单人：</span>
                  {{ preview?.makerName || '-' }}
                </div>
                <div class="item">
                  <span>出库复核：{{ preview?.makerName || '-' }}</span>
                </div>
                <div class="item"><span>收货人：________________</span></div>
                <div class="item"><span>收货人签章：</span></div>
              </div>
              <div class="desc">
                {{ preview?.remark || defaultRemark }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Spin>
    <template #footer>
      <Button @click="close">关闭</Button>
      <Button type="primary" @click="printWithLodop">C-Lodop 打印</Button>
    </template>
  </Modal>
</template>

<style scoped>
.delivery-note-print-area {
  display: flex;
  max-height: 70vh;
  flex-direction: column;
  gap: 16px;
  overflow: auto;
  background: #f3f4f6;
  padding: 12px;
}

.template-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.print-container {
  width: 740px;
  margin: 0 auto;
  font-family: 'Microsoft YaHei', sans-serif;
  font-size: 10px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.delivery-note-print-area > .print-container {
  width: calc(740px + 10mm);
}

.preview-page {
  box-sizing: border-box;
  width: calc(740px + 10mm);
  min-height: 140mm;
  margin: 0 auto 16px;
  background: #fff;
  padding: 5mm;
}

.page {
  position: relative;
  box-sizing: border-box;
  width: 740px;
  break-after: always;
  color: #000;
}

.header {
  text-align: center;
  font-size: 1.5em;
  font-weight: bold;
}

.top {
  display: flex;
  flex-wrap: wrap;
}

.top .item {
  width: 50%;
}

.top-simple {
  justify-content: center;
}

.top-simple .item {
  width: auto;
  min-width: 180px;
}

.top .item span {
  font-weight: bold;
}

.float-item {
  position: absolute;
  top: 15px;
  right: 25px;
}

.product-body {
  overflow: hidden;
}

.product {
  width: 100%;
  border-collapse: collapse;
  text-align: center;
  table-layout: fixed;
}

.product thead td {
  height: 28px;
  padding: 0 2px;
  font-weight: bold;
  line-height: 1.2;
  vertical-align: middle;
}

.product tfoot .total {
  display: flex;
  align-items: center;
  justify-content: space-around;
}

.product td {
  border: 1px solid #000;
  overflow-wrap: break-word;
  white-space: normal;
}

.bottom .information {
  display: flex;
}

.bottom .information .item {
  flex: 1;
  text-align: center;
}

.bottom .information .item .label {
  font-weight: bold;
}

.bottom .desc {
  overflow-wrap: break-word;
  white-space: normal;
}

.delivery-note-measure {
  position: fixed;
  top: -10000px;
  left: -10000px;
  width: 740px;
  font-family: 'Microsoft YaHei', sans-serif;
  font-size: 10px;
  zoom: 1;
  visibility: hidden;
  pointer-events: none;
}

.measure-limit {
  height: 140mm;
}
</style>

<script lang="ts" setup>
import type { SalesSalesOrderApi } from '#/api/sales/sales-order';

import { computed, ref, watch } from 'vue';

import {
  Button,
  Empty,
  Input,
  message,
  Modal,
  Pagination,
  Spin,
  Table,
} from 'ant-design-vue';

import {
  getSourcePurchaseCompanies,
  getSourcePurchaseOrder,
  getSourcePurchaseOrderPage,
} from '#/api/sales/sales-order';

const props = withDefaults(
  defineProps<{
    open?: boolean;
  }>(),
  {
    open: false,
  },
);

const emit = defineEmits<{
  confirm: [order: SalesSalesOrderApi.SourcePurchaseOrder];
  'update:open': [open: boolean];
}>();

const companyLoading = ref(false);
const loading = ref(false);
const detailLoading = ref(false);
const pageNo = ref(1);
const pageSize = ref(10);
const total = ref(0);
const companyKeyword = ref('');
const companies = ref<SalesSalesOrderApi.SourcePurchaseCompany[]>([]);
const selectedCompany = ref<SalesSalesOrderApi.SourcePurchaseCompany>();
const orders = ref<SalesSalesOrderApi.SourcePurchaseOrder[]>([]);
const selectedOrder = ref<SalesSalesOrderApi.SourcePurchaseOrder>();
const selectedLineKeys = ref<number[]>([]);
const LINE_SELECTION_COLUMN_WIDTH = 52;
const LINE_TABLE_SCROLL_X = 1192;
const LINE_TABLE_SCROLL_Y = 'max(180px, calc(100vh - 560px))';

const lineColumns = [
  {
    align: 'center' as const,
    dataIndex: 'productName',
    ellipsis: true,
    title: '产品名称',
    width: 180,
  },
  {
    align: 'center' as const,
    dataIndex: 'modelName',
    ellipsis: true,
    title: '产品型号',
    width: 190,
  },
  {
    align: 'center' as const,
    dataIndex: 'modelCode',
    ellipsis: true,
    title: '型号唯一码',
    width: 160,
  },
  { align: 'center' as const, dataIndex: 'unitName', title: '单位', width: 90 },
  {
    align: 'center' as const,
    dataIndex: 'unitQuantity',
    title: '采购数量',
    width: 110,
  },
  {
    align: 'center' as const,
    dataIndex: 'processedQuantity',
    title: '已处理',
    width: 100,
  },
  {
    align: 'center' as const,
    dataIndex: 'remainingQuantity',
    title: '剩余',
    width: 100,
  },
  {
    align: 'center' as const,
    dataIndex: 'unitPrice',
    title: '单价',
    width: 100,
  },
  {
    align: 'center' as const,
    dataIndex: 'totalPrice',
    title: '总价',
    width: 110,
  },
];

const selectedLines = computed(() => selectedOrder.value?.lines ?? []);
const selectedLineCount = computed(() => selectedLineKeys.value.length);
const filteredCompanies = computed(() => {
  const searchText = companyKeyword.value.trim().toLowerCase();
  if (!searchText) {
    return companies.value;
  }
  return companies.value.filter((company) =>
    `${company.companyName ?? ''} ${company.companyId ?? ''}`
      .toLowerCase()
      .includes(searchText),
  );
});
const rowSelection = computed(() => ({
  selectedRowKeys: selectedLineKeys.value,
  onChange: (keys: (number | string)[]) => {
    selectedLineKeys.value = keys.map(Number);
  },
  getCheckboxProps: (record: SalesSalesOrderApi.SourcePurchaseOrderLine) => ({
    disabled:
      Number(
        record.remainingQuantity ?? record.baseQuantity ?? record.quantity ?? 0,
      ) <= 0,
  }),
}));

function getDefaultSelectedLineKeys(
  lines: SalesSalesOrderApi.SourcePurchaseOrderLine[] = [],
) {
  return lines
    .filter(
      (line) =>
        Number(
          line.remainingQuantity ?? line.baseQuantity ?? line.quantity ?? 0,
        ) > 0,
    )
    .map((line) => Number(line.id))
    .filter((id) => Number.isFinite(id));
}

async function loadCompanies() {
  companyLoading.value = true;
  try {
    companies.value = await getSourcePurchaseCompanies();
    selectedCompany.value = undefined;
    orders.value = [];
    selectedOrder.value = undefined;
    selectedLineKeys.value = [];
    total.value = 0;
  } finally {
    companyLoading.value = false;
  }
}

async function loadOrders() {
  if (!selectedCompany.value?.companyId) {
    orders.value = [];
    selectedOrder.value = undefined;
    selectedLineKeys.value = [];
    total.value = 0;
    return;
  }
  loading.value = true;
  try {
    const result = await getSourcePurchaseOrderPage({
      companyId: selectedCompany.value.companyId,
      pageNo: pageNo.value,
      pageSize: pageSize.value,
    });
    orders.value = result.list ?? [];
    total.value = Number(result.total ?? 0);
    if (orders.value.length > 0) {
      const firstOrder = orders.value[0];
      if (firstOrder) {
        await selectOrder(firstOrder);
      }
    } else {
      selectedOrder.value = undefined;
      selectedLineKeys.value = [];
    }
  } finally {
    loading.value = false;
  }
}

async function selectCompany(
  company: SalesSalesOrderApi.SourcePurchaseCompany,
) {
  selectedCompany.value = company;
  selectedOrder.value = undefined;
  selectedLineKeys.value = [];
  pageNo.value = 1;
  await loadOrders();
}

async function selectOrder(order: SalesSalesOrderApi.SourcePurchaseOrder) {
  if (!order.id) {
    selectedOrder.value = order;
    selectedLineKeys.value = getDefaultSelectedLineKeys(order.lines);
    return;
  }
  detailLoading.value = true;
  try {
    const detail = await getSourcePurchaseOrder(order.id);
    selectedOrder.value = detail;
    selectedLineKeys.value = getDefaultSelectedLineKeys(detail?.lines);
  } finally {
    detailLoading.value = false;
  }
}

function handlePageChange(nextPageNo: number, nextPageSize: number) {
  pageNo.value = nextPageNo;
  pageSize.value = nextPageSize;
  void loadOrders();
}

function close() {
  emit('update:open', false);
}

function confirm() {
  if (!selectedOrder.value) {
    message.warning('请选择采购订单');
    return;
  }
  if (selectedLineKeys.value.length === 0) {
    message.warning('请选择采购订单明细行');
    return;
  }
  const selectedKeySet = new Set(selectedLineKeys.value.map(Number));
  emit('confirm', {
    ...selectedOrder.value,
    lines: selectedLines.value.filter(
      (line) =>
        line.id !== null &&
        line.id !== undefined &&
        selectedKeySet.has(Number(line.id)),
    ),
  });
  close();
}

function getLineRowKey(row: SalesSalesOrderApi.SourcePurchaseOrderLine) {
  return row.id ?? row.modelId;
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      void loadCompanies();
    } else {
      companies.value = [];
      selectedCompany.value = undefined;
      orders.value = [];
      selectedOrder.value = undefined;
      selectedLineKeys.value = [];
      total.value = 0;
      pageNo.value = 1;
      companyKeyword.value = '';
    }
  },
);
</script>

<template>
  <Modal
    :open="open"
    title="选择来源采购订单"
    wrap-class-name="source-order-picker-modal"
    width="calc(100vw - 48px)"
    :style="{
      top: '16px',
      maxWidth: 'calc(100vw - 48px)',
      paddingBottom: '0',
    }"
    :body-style="{
      height: 'calc(100vh - 140px)',
      overflow: 'hidden',
      padding: '12px',
    }"
    :destroy-on-close="true"
    @cancel="close"
  >
    <div class="flex h-full min-h-0 flex-col gap-3 overflow-hidden md:flex-row">
      <div
        class="flex max-h-[26vh] min-h-[150px] w-full shrink-0 flex-col border-b border-slate-200 pb-3 md:max-h-none md:min-h-0 md:w-[300px] md:border-b-0 md:border-r md:pb-0 md:pr-3"
      >
        <div class="mb-2 text-sm font-medium text-slate-800">采购企业</div>
        <Input
          v-model:value="companyKeyword"
          class="mb-2"
          allow-clear
          placeholder="搜索采购企业"
        />
        <Spin
          :spinning="companyLoading"
          wrapper-class-name="flex-1 overflow-hidden"
        >
          <div class="h-full overflow-auto">
            <div
              v-for="company in filteredCompanies"
              :key="company.companyId"
              class="mb-2 cursor-pointer rounded border px-3 py-2 transition"
              :class="
                selectedCompany?.companyId === company.companyId
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 hover:border-blue-300'
              "
              @click="selectCompany(company)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="truncate font-medium text-slate-800">
                  {{ company.companyName || '-' }}
                </span>
                <span class="shrink-0 text-xs text-slate-500">
                  {{ company.orderCount }} 单
                </span>
              </div>
            </div>
            <Empty v-if="!companyLoading && filteredCompanies.length === 0" />
          </div>
        </Spin>
      </div>
      <div
        class="grid min-w-0 flex-1 grid-rows-[minmax(220px,32vh)_auto_minmax(0,1fr)] gap-3 overflow-hidden"
      >
        <div
          class="flex min-h-0 flex-col overflow-hidden rounded border border-slate-200"
        >
          <div
            class="border-b border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800"
          >
            采购订单
          </div>
          <Spin
            :spinning="loading"
            wrapper-class-name="source-order-list-spin min-h-0 flex-1 overflow-hidden"
          >
            <div class="min-h-0 flex-1 overflow-auto p-2">
              <div
                v-for="order in orders"
                :key="order.id"
                class="mb-2 cursor-pointer rounded border px-3 py-2 text-center transition"
                :class="
                  selectedOrder?.id === order.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-blue-300'
                "
                @click="selectOrder(order)"
              >
                <div
                  class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1"
                >
                  <span class="font-medium text-slate-800">{{
                    order.orderNumber || '-'
                  }}</span>
                  <span class="text-xs text-slate-500">{{
                    order.orderDate
                  }}</span>
                  <span class="text-xs text-slate-500">
                    总价：{{ order.totalAmount ?? 0 }}
                  </span>
                </div>
              </div>
              <Empty v-if="!loading && orders.length === 0" />
            </div>
          </Spin>
          <Pagination
            class="shrink-0 self-end px-2 pb-2"
            size="small"
            :current="pageNo"
            :page-size="pageSize"
            :total="total"
            show-size-changer
            @change="handlePageChange"
          />
        </div>
        <div
          class="min-h-0 overflow-hidden rounded border border-slate-200 bg-slate-50 p-3 text-center"
        >
          <template v-if="selectedOrder">
            <div class="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
              <div>
                <div class="text-xs text-slate-500">采购订单</div>
                <div class="font-medium text-slate-800">
                  {{ selectedOrder.orderNumber || '-' }}
                </div>
              </div>
              <div>
                <div class="text-xs text-slate-500">采购公司</div>
                <div class="font-medium text-slate-800">
                  {{ selectedOrder.customerName || '-' }}
                </div>
              </div>
              <div>
                <div class="text-xs text-slate-500">订单日期</div>
                <div class="font-medium text-slate-800">
                  {{ selectedOrder.orderDate || '-' }}
                </div>
              </div>
              <div>
                <div class="text-xs text-slate-500">订单总价</div>
                <div class="font-medium text-slate-800">
                  {{ selectedOrder.totalAmount ?? 0 }}
                </div>
              </div>
            </div>
          </template>
          <span v-else class="text-sm text-slate-500">
            请选择左侧采购企业后再选择采购订单
          </span>
        </div>
        <Spin
          :spinning="detailLoading"
          wrapper-class-name="min-h-0 overflow-hidden"
        >
          <Table
            class="source-purchase-line-table"
            :columns="lineColumns"
            :data-source="selectedLines"
            :pagination="false"
            :row-key="getLineRowKey"
            :row-selection="rowSelection"
            bordered
            size="small"
            table-layout="fixed"
            :scroll="{ x: LINE_TABLE_SCROLL_X, y: LINE_TABLE_SCROLL_Y }"
            :selection-column-width="LINE_SELECTION_COLUMN_WIDTH"
          />
        </Spin>
      </div>
    </div>
    <template #footer>
      <Button @click="close">取消</Button>
      <Button
        type="primary"
        :disabled="!selectedOrder || selectedLineCount === 0"
        @click="confirm"
      >
        确认带入{{ selectedLineCount ? `(${selectedLineCount})` : '' }}
      </Button>
    </template>
  </Modal>
</template>

<style scoped>
:global(.source-order-picker-modal .ant-modal) {
  max-width: calc(100vw - 48px);
}

:global(.source-order-picker-modal .ant-modal-content) {
  overflow: hidden;
}

:deep(.source-order-list-spin .ant-spin-container) {
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
}

:deep(.source-purchase-line-table .ant-table-cell) {
  vertical-align: middle;
  text-align: center;
}
</style>

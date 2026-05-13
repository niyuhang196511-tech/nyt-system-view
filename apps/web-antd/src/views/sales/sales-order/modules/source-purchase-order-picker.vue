<script lang="ts" setup>
import type { SalesSalesOrderApi } from '#/api/sales/sales-order';

import { computed, ref, watch } from 'vue';

import {
  Button,
  Empty,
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
const companies = ref<SalesSalesOrderApi.SourcePurchaseCompany[]>([]);
const selectedCompany = ref<SalesSalesOrderApi.SourcePurchaseCompany>();
const orders = ref<SalesSalesOrderApi.SourcePurchaseOrder[]>([]);
const selectedOrder = ref<SalesSalesOrderApi.SourcePurchaseOrder>();
const selectedLineKeys = ref<number[]>([]);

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
    if (companies.value.length > 0) {
      await selectCompany(companies.value[0]);
    } else {
      selectedCompany.value = undefined;
      orders.value = [];
      selectedOrder.value = undefined;
      total.value = 0;
    }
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
      await selectOrder(orders.value[0]);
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
    selectedLineKeys.value = getDefaultSelectedLineKeys(detail.lines);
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
      (line) => line.id != null && selectedKeySet.has(Number(line.id)),
    ),
  });
  close();
}

function getLineRowKey(row: SalesSalesOrderApi.SourcePurchaseOrderLine) {
  return row.id;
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
    }
  },
);
</script>

<template>
  <Modal
    :open="open"
    title="选择来源采购订单"
    width="100vw"
    :style="{ top: '0', maxWidth: '100vw', paddingBottom: '0' }"
    :body-style="{
      height: 'calc(100vh - 110px)',
      overflow: 'hidden',
      padding: '16px',
    }"
    :destroy-on-close="true"
    @cancel="close"
  >
    <div class="flex h-full min-h-0 flex-col gap-4 overflow-hidden md:flex-row">
      <div
        class="flex max-h-[28vh] min-h-[160px] w-full shrink-0 flex-col border-b border-slate-200 pb-4 md:max-h-none md:min-h-0 md:w-[320px] md:border-b-0 md:border-r md:pb-0 md:pr-4"
      >
        <div class="mb-3 text-sm font-medium text-slate-800">采购企业</div>
        <Spin
          :spinning="companyLoading"
          wrapper-class-name="flex-1 overflow-hidden"
        >
          <div class="h-full overflow-auto">
            <div
              v-for="company in companies"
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
            <Empty v-if="!companyLoading && companies.length === 0" />
          </div>
        </Spin>
      </div>
      <div class="flex min-w-0 flex-1 flex-col">
        <div
          class="mb-3 flex min-h-0 flex-[0_0_220px] flex-col rounded border border-slate-200"
        >
          <div
            class="border-b border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800"
          >
            采购订单
          </div>
          <Spin
            :spinning="loading"
            wrapper-class-name="min-h-0 flex-1 overflow-hidden"
          >
            <div class="h-full overflow-auto p-2">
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
                  <span class="text-xs text-slate-500"
                    >总价：{{ order.totalAmount ?? 0 }}</span
                  >
                </div>
              </div>
              <Empty v-if="!loading && orders.length === 0" />
            </div>
          </Spin>
          <Pagination
            class="self-end px-2 pb-2"
            size="small"
            :current="pageNo"
            :page-size="pageSize"
            :total="total"
            show-size-changer
            @change="handlePageChange"
          />
        </div>
        <div
          class="mb-3 min-h-16 rounded border border-slate-200 bg-slate-50 p-3 text-center"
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
          <span v-else class="text-sm text-slate-500">请选择左侧采购订单</span>
        </div>
        <Spin
          :spinning="detailLoading"
          wrapper-class-name="min-h-0 flex-1 overflow-hidden"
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
            :scroll="{ x: 1240, y: 260 }"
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
:deep(.source-purchase-line-table .ant-table-cell) {
  vertical-align: middle;
  text-align: center;
}
</style>

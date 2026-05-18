<script lang="ts" setup>
import type { SalesSalesInvoiceApi } from '#/api/sales/sales-invoice';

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

import { getAvailableDeliveryOrders } from '#/api/sales/sales-invoice';

const props = withDefaults(
  defineProps<{
    currentInvoiceId?: number;
    open?: boolean;
  }>(),
  {
    currentInvoiceId: undefined,
    open: false,
  },
);

const emit = defineEmits<{
  confirm: [
    orders: SalesSalesInvoiceApi.AvailableDeliveryOrder[],
    lines: SalesSalesInvoiceApi.AvailableDeliveryLine[],
  ];
  'update:open': [open: boolean];
}>();

const loading = ref(false);
const pageNo = ref(1);
const pageSize = ref(10);
const keyword = ref('');
const customerKeyword = ref('');
const orders = ref<SalesSalesInvoiceApi.AvailableDeliveryOrder[]>([]);
const selectedCustomerId = ref<number>();
const selectedOrderIds = ref<number[]>([]);
const selectedLineKeys = ref<number[]>([]);
const LINE_TABLE_SCROLL_X = 980;
const LINE_TABLE_SCROLL_Y = 'max(180px, calc(100vh - 560px))';

const customers = computed(() => {
  const map = new Map<
    number,
    { customerId: number; customerName?: string; orderCount: number }
  >();
  for (const order of orders.value) {
    const customerId = Number(order.customerId ?? 0);
    if (!customerId) continue;
    const existing = map.get(customerId);
    map.set(customerId, {
      customerId,
      customerName: order.customerName ?? existing?.customerName,
      orderCount: (existing?.orderCount ?? 0) + 1,
    });
  }
  return [...map.values()];
});

const filteredCustomers = computed(() => {
  const value = customerKeyword.value.trim().toLowerCase();
  if (!value) return customers.value;
  return customers.value.filter((customer) =>
    `${customer.customerName ?? ''} ${customer.customerId}`
      .toLowerCase()
      .includes(value),
  );
});

const filteredOrders = computed(() => {
  const value = keyword.value.trim().toLowerCase();
  const customerOrders = selectedCustomerId.value
    ? orders.value.filter(
        (order) => Number(order.customerId ?? 0) === selectedCustomerId.value,
      )
    : [];
  if (!value) return customerOrders;
  return customerOrders.filter((order) =>
    `${order.deliveryOrderNumber ?? ''} ${order.deliveryOrderDate ?? ''} ${order.customerName ?? ''}`
      .toLowerCase()
      .includes(value),
  );
});

const total = computed(() => filteredOrders.value.length);
const pagedOrders = computed(() => {
  const start = (pageNo.value - 1) * pageSize.value;
  return filteredOrders.value.slice(start, start + pageSize.value);
});
const selectedOrders = computed(() => {
  const keySet = new Set(selectedOrderIds.value);
  return filteredOrders.value.filter((order) => keySet.has(order.deliveryId));
});
const visibleLines = computed(() =>
  selectedOrders.value.flatMap((order) => order.lines ?? []),
);
const selectedLines = computed(() => {
  const keySet = new Set(selectedLineKeys.value);
  return visibleLines.value.filter((line) => keySet.has(line.deliveryLineId));
});

const orderRowSelection = computed(() => ({
  selectedRowKeys: selectedOrderIds.value,
  onChange: (keys: Array<number | string>) => {
    selectedOrderIds.value = keys.map(Number);
    const visibleLineKeys = new Set(
      selectedOrders.value.flatMap((order) =>
        (order.lines ?? []).map((line) => line.deliveryLineId),
      ),
    );
    selectedLineKeys.value = selectedLineKeys.value.filter((key) =>
      visibleLineKeys.has(key),
    );
  },
}));
const lineRowSelection = computed(() => ({
  selectedRowKeys: selectedLineKeys.value,
  onChange: (keys: Array<number | string>) => {
    selectedLineKeys.value = keys.map(Number);
  },
}));

const orderColumns = [
  {
    align: 'center' as const,
    dataIndex: 'deliveryOrderNumber',
    ellipsis: true,
    title: '销货单号',
    width: 180,
  },
  {
    align: 'center' as const,
    dataIndex: 'deliveryOrderDate',
    title: '销货日期',
    width: 120,
  },
  {
    align: 'center' as const,
    dataIndex: 'totalAmount',
    title: '总价',
    width: 100,
  },
  {
    align: 'center' as const,
    customRender: ({
      record,
    }: {
      record: SalesSalesInvoiceApi.AvailableDeliveryOrder;
    }) => record.lines?.length ?? 0,
    title: '可开票明细',
    width: 110,
  },
];

const lineColumns = [
  {
    align: 'center' as const,
    dataIndex: 'deliveryOrderNumber',
    ellipsis: true,
    title: '销货单号',
    width: 170,
  },
  {
    align: 'center' as const,
    dataIndex: 'productName',
    ellipsis: true,
    title: '产品名称',
    width: 170,
  },
  {
    align: 'center' as const,
    dataIndex: 'modelName',
    ellipsis: true,
    title: '产品型号',
    width: 170,
  },
  {
    align: 'center' as const,
    dataIndex: 'batchNumber',
    ellipsis: true,
    title: '批号',
    width: 140,
  },
  { align: 'center' as const, dataIndex: 'unitName', title: '单位', width: 90 },
  {
    align: 'center' as const,
    dataIndex: 'quantity',
    title: '销货数量',
    width: 100,
  },
  {
    align: 'center' as const,
    dataIndex: 'availableQuantity',
    title: '可开票数量',
    width: 110,
  },
  {
    align: 'center' as const,
    dataIndex: 'unitPrice',
    title: '单价',
    width: 100,
  },
];

async function loadOrders() {
  loading.value = true;
  try {
    orders.value = await getAvailableDeliveryOrders(props.currentInvoiceId);
    pageNo.value = 1;
    selectedCustomerId.value = customers.value[0]?.customerId;
    selectedOrderIds.value = [];
    selectedLineKeys.value = [];
  } finally {
    loading.value = false;
  }
}

function selectCustomer(customerId: number) {
  selectedCustomerId.value = customerId;
  selectedOrderIds.value = [];
  selectedLineKeys.value = [];
  pageNo.value = 1;
}

function handlePageChange(nextPageNo: number, nextPageSize: number) {
  pageNo.value = nextPageNo;
  pageSize.value = nextPageSize;
}

function close() {
  emit('update:open', false);
}

function confirm() {
  if (!selectedCustomerId.value) {
    message.warning('请选择客户');
    return;
  }
  if (selectedOrders.value.length === 0) {
    message.warning('请选择销货单');
    return;
  }
  if (selectedLines.value.length === 0) {
    message.warning('请选择要开票的明细');
    return;
  }
  emit('confirm', selectedOrders.value, selectedLines.value);
  close();
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      void loadOrders();
    } else {
      keyword.value = '';
      customerKeyword.value = '';
      orders.value = [];
      selectedCustomerId.value = undefined;
      selectedOrderIds.value = [];
      selectedLineKeys.value = [];
      pageNo.value = 1;
    }
  },
);
</script>

<template>
  <Modal
    :open="open"
    title="选择来源销货单"
    wrap-class-name="source-delivery-picker-modal"
    width="calc(100vw - 48px)"
    :style="{ top: '16px', maxWidth: 'calc(100vw - 48px)', paddingBottom: '0' }"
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
        <div class="mb-2 text-sm font-medium text-slate-800">客户</div>
        <Input
          v-model:value="customerKeyword"
          class="mb-2"
          allow-clear
          placeholder="搜索客户"
        />
        <Spin :spinning="loading" wrapper-class-name="flex-1 overflow-hidden">
          <div class="h-full overflow-auto">
            <div
              v-for="customer in filteredCustomers"
              :key="customer.customerId"
              class="mb-2 cursor-pointer rounded border px-3 py-2 transition"
              :class="
                selectedCustomerId === customer.customerId
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 hover:border-blue-300'
              "
              @click="selectCustomer(customer.customerId)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="truncate font-medium text-slate-800">
                  {{ customer.customerName || '-' }}
                </span>
                <span class="shrink-0 text-xs text-slate-500">
                  {{ customer.orderCount ?? 0 }} 单
                </span>
              </div>
            </div>
            <Empty v-if="!loading && filteredCustomers.length === 0" />
          </div>
        </Spin>
      </div>
      <div
        class="grid min-w-0 flex-1 grid-rows-[minmax(220px,32vh)_minmax(0,1fr)] gap-3 overflow-hidden"
      >
        <div
          class="flex min-h-0 flex-col overflow-hidden rounded border border-slate-200"
        >
          <div
            class="border-b border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800"
          >
            销货单
          </div>
          <div class="border-b border-slate-100 p-2">
            <Input
              v-model:value="keyword"
              allow-clear
              placeholder="搜索销货单"
            />
          </div>
          <Spin
            :spinning="loading"
            wrapper-class-name="source-order-list-spin min-h-0 flex-1 overflow-hidden"
          >
            <Table
              :columns="orderColumns"
              :data-source="pagedOrders"
              :pagination="false"
              :row-key="(row) => row.deliveryId"
              :row-selection="orderRowSelection"
              bordered
              size="small"
              table-layout="fixed"
            />
            <Empty v-if="!loading && filteredOrders.length === 0" />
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
        <Spin :spinning="loading" wrapper-class-name="min-h-0 overflow-hidden">
          <Table
            :columns="lineColumns"
            :data-source="visibleLines"
            :pagination="false"
            :row-key="(row) => row.deliveryLineId"
            :row-selection="lineRowSelection"
            bordered
            size="small"
            table-layout="fixed"
            :scroll="{ x: LINE_TABLE_SCROLL_X, y: LINE_TABLE_SCROLL_Y }"
          />
        </Spin>
      </div>
    </div>
    <template #footer>
      <Button @click="close">取消</Button>
      <Button
        type="primary"
        :disabled="selectedOrders.length === 0 || selectedLines.length === 0"
        @click="confirm"
      >
        确认带入{{
          selectedLines.length > 0 ? `(${selectedLines.length})` : ''
        }}
      </Button>
    </template>
  </Modal>
</template>

<style scoped>
:global(.source-delivery-picker-modal .ant-modal) {
  max-width: calc(100vw - 48px);
}

:global(.source-delivery-picker-modal .ant-modal-content) {
  overflow: hidden;
}

:deep(.source-order-list-spin .ant-spin-container) {
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
}
</style>

<script lang="ts" setup>
import type { SalesSalesDeliveryApi } from '#/api/sales/sales-delivery';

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
  Tag,
} from 'ant-design-vue';

import {
  getSourceSalesOrder,
  getSourceSalesOrderCustomers,
  getSourceSalesOrderPage,
} from '#/api/sales/sales-delivery';

const props = withDefaults(
  defineProps<{
    open?: boolean;
  }>(),
  {
    open: false,
  },
);

const emit = defineEmits<{
  confirm: [orders: SalesSalesDeliveryApi.SourceSalesOrder[]];
  'update:open': [open: boolean];
}>();

const customerLoading = ref(false);
const loading = ref(false);
const detailLoading = ref(false);
const pageNo = ref(1);
const pageSize = ref(10);
const total = ref(0);
const keyword = ref('');
const customerKeyword = ref('');
const customers = ref<SalesSalesDeliveryApi.SourceSalesOrderCustomer[]>([]);
const selectedCustomer = ref<SalesSalesDeliveryApi.SourceSalesOrderCustomer>();
const orders = ref<SalesSalesDeliveryApi.SourceSalesOrder[]>([]);
const selectedOrderKeys = ref<number[]>([]);
const selectedOrders = ref<SalesSalesDeliveryApi.SourceSalesOrder[]>([]);
const selectedLineKeys = ref<number[]>([]);
const LINE_SELECTION_COLUMN_WIDTH = 52;
const LINE_TABLE_SCROLL_X = 1152;
const LINE_TABLE_SCROLL_Y = 'max(220px, calc(100vh - 430px))';

const selectedLines = computed(() =>
  selectedOrders.value.flatMap((order) => order.lines ?? []),
);
const selectedLineCount = computed(() => selectedLineKeys.value.length);
const selectedCustomerId = computed(() => selectedOrders.value[0]?.customerId);
const filteredCustomers = computed(() => {
  const searchText = customerKeyword.value.trim().toLowerCase();
  if (!searchText) {
    return customers.value;
  }
  return customers.value.filter((customer) =>
    `${customer.companyName ?? ''} ${customer.companyId ?? ''}`
      .toLowerCase()
      .includes(searchText),
  );
});

function getLineUnitQuantity(line: SalesSalesDeliveryApi.SourceSalesOrderLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const baseQuantity = Number(line.quantity ?? line.baseQuantity ?? 0);
  return Number(
    line.unitQuantity ?? toCurrentUnitFloor(baseQuantity, unitConversion),
  );
}

function toCurrentUnitFloor(baseQuantity: number, unitConversion: number) {
  if (unitConversion <= 0) {
    return Math.floor(baseQuantity);
  }
  return Math.floor(baseQuantity / unitConversion);
}

function getLineDeliveredUnitQuantity(
  line: SalesSalesDeliveryApi.SourceSalesOrderLine,
) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const deliveredBaseQuantity = Number(line.deliveredQuantity ?? 0);
  return toCurrentUnitFloor(deliveredBaseQuantity, unitConversion);
}

function getLineRemainingUnitQuantity(
  line: SalesSalesDeliveryApi.SourceSalesOrderLine,
) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const remainingBaseQuantity = Number(line.remainingQuantity ?? 0);
  return toCurrentUnitFloor(remainingBaseQuantity, unitConversion);
}

function getOrderRemainingUnitQuantity(
  order: SalesSalesDeliveryApi.SourceSalesOrder,
) {
  return (order.lines ?? []).reduce(
    (sum, line) => sum + getLineRemainingUnitQuantity(line),
    0,
  );
}

const lineColumns = [
  {
    align: 'center' as const,
    dataIndex: 'orderNumber',
    title: '销售订单',
    width: 170,
  },
  {
    align: 'center' as const,
    dataIndex: 'productName',
    title: '产品名称',
    width: 170,
  },
  {
    align: 'center' as const,
    dataIndex: 'modelName',
    title: '产品型号',
    width: 170,
  },
  {
    align: 'center' as const,
    dataIndex: 'modelCode',
    title: '型号编码',
    width: 140,
  },
  { align: 'center' as const, dataIndex: 'unitName', title: '单位', width: 90 },
  {
    align: 'center' as const,
    dataIndex: 'unitQuantity',
    title: '订单数量',
    width: 100,
    customRender: ({
      record,
    }: {
      record: SalesSalesDeliveryApi.SourceSalesOrderLine;
    }) => getLineUnitQuantity(record),
  },
  {
    align: 'center' as const,
    dataIndex: 'deliveredQuantity',
    title: '已销货',
    width: 100,
    customRender: ({
      record,
    }: {
      record: SalesSalesDeliveryApi.SourceSalesOrderLine;
    }) => getLineDeliveredUnitQuantity(record),
  },
  {
    align: 'center' as const,
    dataIndex: 'remainingQuantity',
    title: '剩余(订单单位)',
    width: 130,
    customRender: ({
      record,
    }: {
      record: SalesSalesDeliveryApi.SourceSalesOrderLine;
    }) => getLineRemainingUnitQuantity(record),
  },
  {
    align: 'center' as const,
    dataIndex: 'unitPrice',
    title: '单价',
    width: 100,
  },
];

const lineRowSelection = computed(() => ({
  selectedRowKeys: selectedLineKeys.value,
  onChange: (keys: (number | string)[]) => {
    selectedLineKeys.value = keys.map(Number);
  },
  getCheckboxProps: (record: SalesSalesDeliveryApi.SourceSalesOrderLine) => ({
    disabled: Number(record.remainingQuantity ?? 0) <= 0,
  }),
}));

async function loadCustomers() {
  customerLoading.value = true;
  try {
    customers.value = await getSourceSalesOrderCustomers();
    selectedCustomer.value = undefined;
    orders.value = [];
    selectedOrderKeys.value = [];
    selectedOrders.value = [];
    selectedLineKeys.value = [];
    total.value = 0;
  } finally {
    customerLoading.value = false;
  }
}

async function loadOrders() {
  if (!selectedCustomer.value?.companyId) {
    orders.value = [];
    selectedOrderKeys.value = [];
    selectedOrders.value = [];
    selectedLineKeys.value = [];
    total.value = 0;
    return;
  }
  loading.value = true;
  try {
    const result = await getSourceSalesOrderPage({
      customerId: selectedCustomer.value.companyId,
      orderNumber: keyword.value || undefined,
      pageNo: pageNo.value,
      pageSize: pageSize.value,
    });
    orders.value = result.list ?? [];
    total.value = Number(result.total ?? 0);
    selectedOrderKeys.value = [];
    selectedOrders.value = [];
    selectedLineKeys.value = [];
  } finally {
    loading.value = false;
  }
}

async function selectCustomer(
  customer: SalesSalesDeliveryApi.SourceSalesOrderCustomer,
) {
  selectedCustomer.value = customer;
  keyword.value = '';
  pageNo.value = 1;
  await loadOrders();
}

async function loadSelectedOrders() {
  detailLoading.value = true;
  try {
    selectedOrders.value = await Promise.all(
      selectedOrderKeys.value.map((id) => getSourceSalesOrder(id)),
    );
    selectedLineKeys.value = selectedLines.value
      .filter((line) => Number(line.remainingQuantity ?? 0) > 0)
      .map((line) => Number(line.id));
  } finally {
    detailLoading.value = false;
  }
}

async function toggleOrder(order: SalesSalesDeliveryApi.SourceSalesOrder) {
  if (Number(order.remainingQuantity ?? 0) <= 0) {
    return;
  }
  const exists = selectedOrderKeys.value.includes(order.id);
  if (exists) {
    selectedOrderKeys.value = selectedOrderKeys.value.filter(
      (id) => id !== order.id,
    );
    await loadSelectedOrders();
    return;
  }
  if (
    selectedCustomerId.value &&
    order.customerId !== selectedCustomerId.value
  ) {
    message.warning('销货单只能选择同一客户的销售订单');
    return;
  }
  selectedOrderKeys.value = [...selectedOrderKeys.value, order.id];
  await loadSelectedOrders();
}

function handleSearch() {
  pageNo.value = 1;
  void loadOrders();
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
  if (!selectedCustomer.value) {
    message.warning('请选择客户');
    return;
  }
  if (selectedLineKeys.value.length === 0) {
    message.warning('请选择销售订单明细行');
    return;
  }
  const selectedKeySet = new Set(selectedLineKeys.value.map(Number));
  emit(
    'confirm',
    selectedOrders.value
      .map((order) => ({
        ...order,
        lines: (order.lines ?? []).filter(
          (line) =>
            line.id !== null &&
            line.id !== undefined &&
            selectedKeySet.has(Number(line.id)),
        ),
      }))
      .filter((order) => (order.lines ?? []).length > 0),
  );
  close();
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      void loadCustomers();
    } else {
      customers.value = [];
      selectedCustomer.value = undefined;
      orders.value = [];
      selectedOrderKeys.value = [];
      selectedOrders.value = [];
      selectedLineKeys.value = [];
      total.value = 0;
      pageNo.value = 1;
      keyword.value = '';
      customerKeyword.value = '';
    }
  },
);
</script>

<template>
  <Modal
    :open="open"
    title="选择销售订单"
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
        <div class="mb-2 text-sm font-medium text-slate-800">客户</div>
        <Input
          v-model:value="customerKeyword"
          class="mb-2"
          allow-clear
          placeholder="搜索客户"
        />
        <Spin
          :spinning="customerLoading"
          wrapper-class-name="flex-1 overflow-hidden"
        >
          <div class="h-full overflow-auto">
            <div
              v-for="customer in filteredCustomers"
              :key="customer.companyId"
              class="mb-2 cursor-pointer rounded border px-3 py-2 transition"
              :class="
                selectedCustomer?.companyId === customer.companyId
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 hover:border-blue-300'
              "
              @click="selectCustomer(customer)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="truncate font-medium text-slate-800">
                  {{ customer.companyName || '-' }}
                </span>
                <span class="shrink-0 text-xs text-slate-500">
                  {{ customer.orderCount }} 单
                </span>
              </div>
            </div>
            <Empty v-if="!customerLoading && filteredCustomers.length === 0" />
          </div>
        </Spin>
      </div>
      <div
        class="grid min-w-0 flex-1 grid-rows-[minmax(220px,34vh)_minmax(0,1fr)] gap-3 overflow-hidden"
      >
        <div
          class="flex min-h-0 flex-col overflow-hidden rounded border border-slate-200"
        >
          <div
            class="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2"
          >
            <span class="text-sm font-medium text-slate-800">销售订单</span>
            <Input
              v-model:value="keyword"
              class="w-full sm:w-64 md:ml-auto"
              allow-clear
              :disabled="!selectedCustomer"
              placeholder="输入销售订单编号"
              @press-enter="handleSearch"
            />
            <Button
              type="primary"
              :disabled="!selectedCustomer"
              @click="handleSearch"
            >
              查询
            </Button>
          </div>
          <Spin
            :spinning="loading"
            wrapper-class-name="source-order-list-spin min-h-0 flex-1 overflow-hidden"
          >
            <div class="min-h-0 flex-1 overflow-auto p-2">
              <div
                v-for="order in orders"
                :key="order.id"
                class="mb-2 cursor-pointer rounded border px-3 py-2 transition"
                :class="
                  selectedOrderKeys.includes(order.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-blue-300'
                "
                @click="toggleOrder(order)"
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="truncate font-medium text-slate-800">
                      {{ order.orderNumber || '-' }}
                    </div>
                    <div class="mt-1 truncate text-xs text-slate-500">
                      {{ order.customerName || '-' }}
                    </div>
                  </div>
                  <Tag
                    :color="
                      selectedOrderKeys.includes(order.id) ? 'blue' : 'default'
                    "
                    class="shrink-0"
                  >
                    剩余(订单单位) {{ getOrderRemainingUnitQuantity(order) }}
                  </Tag>
                </div>
                <div
                  class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500"
                >
                  <span>{{ order.orderDate || '-' }}</span>
                  <span>总额：{{ order.totalAmount ?? 0 }}</span>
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
        <div class="min-h-0 overflow-hidden rounded border border-slate-200">
          <Spin
            :spinning="detailLoading"
            wrapper-class-name="h-full min-h-0 overflow-hidden"
          >
            <Table
              class="source-sales-line-table"
              :columns="lineColumns"
              :data-source="selectedLines"
              :pagination="false"
              :row-key="(row) => row.id"
              :row-selection="lineRowSelection"
              bordered
              size="small"
              table-layout="fixed"
              :scroll="{ x: LINE_TABLE_SCROLL_X, y: LINE_TABLE_SCROLL_Y }"
              :selection-column-width="LINE_SELECTION_COLUMN_WIDTH"
            />
          </Spin>
        </div>
      </div>
    </div>
    <template #footer>
      <Button @click="close">取消</Button>
      <Button type="primary" @click="confirm">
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

:deep(.source-sales-line-table .ant-table-cell) {
  vertical-align: middle;
  text-align: center;
}
</style>

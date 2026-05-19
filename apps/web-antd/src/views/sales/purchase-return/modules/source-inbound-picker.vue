<script lang="ts" setup>
import type { SalesPurchaseReturnApi } from '#/api/sales/purchase-return';

import { computed, ref, watch } from 'vue';

import {
  Alert,
  Button,
  Empty,
  Input,
  message,
  Modal,
  Pagination,
  Spin,
  Table,
} from 'ant-design-vue';

import { getAvailableInboundOrders } from '#/api/sales/purchase-return';

const props = withDefaults(
  defineProps<{
    currentReturnId?: number;
    open?: boolean;
  }>(),
  {
    currentReturnId: undefined,
    open: false,
  },
);

const emit = defineEmits<{
  confirm: [
    order: SalesPurchaseReturnApi.AvailableInboundOrder,
    lines: SalesPurchaseReturnApi.AvailableInboundLine[],
  ];
  'update:open': [open: boolean];
}>();

const loading = ref(false);
const detailLoading = ref(false);
const pageNo = ref(1);
const pageSize = ref(10);
const keyword = ref('');
const supplierKeyword = ref('');
const orders = ref<SalesPurchaseReturnApi.AvailableInboundOrder[]>([]);
const selectedSupplierId = ref<number>();
const selectedOrder = ref<SalesPurchaseReturnApi.AvailableInboundOrder>();
const selectedLineKeys = ref<number[]>([]);
const LINE_TABLE_SCROLL_X = 1030;
const LINE_TABLE_SCROLL_Y = 'max(180px, calc(100vh - 560px))';

const suppliers = computed(() => {
  const supplierMap = new Map<
    number,
    { orderCount: number; supplierId: number; supplierName?: string }
  >();
  for (const order of orders.value) {
    const supplierId = Number(order.supplierId ?? 0);
    if (!supplierId) {
      continue;
    }
    const existing = supplierMap.get(supplierId);
    supplierMap.set(supplierId, {
      orderCount: (existing?.orderCount ?? 0) + 1,
      supplierId,
      supplierName: order.supplierName ?? existing?.supplierName,
    });
  }
  return [...supplierMap.values()];
});
const filteredSuppliers = computed(() => {
  const value = supplierKeyword.value.trim().toLowerCase();
  if (!value) {
    return suppliers.value;
  }
  return suppliers.value.filter((supplier) =>
    `${supplier.supplierName ?? ''} ${supplier.supplierId}`
      .toLowerCase()
      .includes(value),
  );
});
const filteredOrders = computed(() => {
  const value = keyword.value.trim().toLowerCase();
  const supplierOrders = selectedSupplierId.value
    ? orders.value.filter(
        (order) => Number(order.supplierId ?? 0) === selectedSupplierId.value,
      )
    : [];
  if (!value) {
    return supplierOrders;
  }
  return supplierOrders.filter((order) =>
    `${order.inboundOrderNumber ?? ''} ${order.inboundOrderDate ?? ''} ${order.supplierName ?? ''}`
      .toLowerCase()
      .includes(value),
  );
});
const total = computed(() => filteredOrders.value.length);
const pagedOrders = computed(() => {
  const start = (pageNo.value - 1) * pageSize.value;
  return filteredOrders.value.slice(start, start + pageSize.value);
});
function getSelectableLineCount(
  lines: SalesPurchaseReturnApi.AvailableInboundLine[] = [],
) {
  return getSelectableLineKeys(lines).length;
}
const selectedLines = computed(() => {
  const keySet = new Set(selectedLineKeys.value);
  return (selectedOrder.value?.lines ?? []).filter(
    (line) => isLineSelectable(line) && keySet.has(line.inboundLineId),
  );
});
const selectedDisabledLines = computed(() =>
  (selectedOrder.value?.lines ?? []).filter((line) => !isLineSelectable(line)),
);
const rowSelection = computed(() => ({
  selectedRowKeys: selectedLineKeys.value,
  onChange: handleSelectionChange,
  getCheckboxProps: (record: SalesPurchaseReturnApi.AvailableInboundLine) => ({
    disabled: !isLineSelectable(record),
  }),
}));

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
    width: 180,
  },
  {
    align: 'center' as const,
    dataIndex: 'batchNumber',
    ellipsis: true,
    title: '批号',
    width: 150,
  },
  {
    align: 'center' as const,
    dataIndex: 'sourceSaleDeliveryOrderNumber',
    ellipsis: true,
    title: '来源销货单',
    width: 170,
  },
  {
    align: 'center' as const,
    dataIndex: 'quantity',
    title: '入库数量',
    width: 110,
  },
  {
    align: 'center' as const,
    dataIndex: 'availableQuantity',
    title: '可退数量',
    width: 120,
  },
  {
    align: 'center' as const,
    dataIndex: 'unitPrice',
    title: '单价',
    width: 100,
  },
];

function isLineSelectable(line: SalesPurchaseReturnApi.AvailableInboundLine) {
  return line.selectable !== false && !line.disabledReason;
}

function getSelectableLineKeys(
  lines: SalesPurchaseReturnApi.AvailableInboundLine[] = [],
) {
  return lines
    .filter((line) => isLineSelectable(line))
    .map((line) => line.inboundLineId)
    .filter((key): key is number => typeof key === 'number');
}

async function loadOrders() {
  loading.value = true;
  try {
    orders.value = await getAvailableInboundOrders(props.currentReturnId);
    pageNo.value = 1;
    selectedSupplierId.value = suppliers.value[0]?.supplierId;
    const firstOrder = filteredOrders.value[0];
    if (firstOrder) {
      selectOrder(firstOrder);
    } else {
      selectedOrder.value = undefined;
      selectedLineKeys.value = [];
    }
  } finally {
    loading.value = false;
  }
}

function selectSupplier(supplierId: number) {
  selectedSupplierId.value = supplierId;
  selectedOrder.value = undefined;
  selectedLineKeys.value = [];
  pageNo.value = 1;
  const firstOrder = filteredOrders.value[0];
  if (firstOrder) {
    selectOrder(firstOrder);
  }
}

function selectOrder(order: SalesPurchaseReturnApi.AvailableInboundOrder) {
  detailLoading.value = true;
  try {
    selectedOrder.value = order;
    selectedLineKeys.value = getSelectableLineKeys(order.lines);
  } finally {
    detailLoading.value = false;
  }
}

function handlePageChange(nextPageNo: number, nextPageSize: number) {
  pageNo.value = nextPageNo;
  pageSize.value = nextPageSize;
  if (
    !pagedOrders.value.some(
      (item) => item.inboundId === selectedOrder.value?.inboundId,
    )
  ) {
    const firstOrder = pagedOrders.value[0];
    if (firstOrder) {
      selectOrder(firstOrder);
    }
  }
}

function close() {
  emit('update:open', false);
}

function confirm() {
  if (!selectedOrder.value) {
    message.warning('请选择采购入库');
    return;
  }
  selectedLineKeys.value = selectedLineKeys.value.filter((key) =>
    getSelectableLineKeys(selectedOrder.value?.lines).includes(key),
  );
  if (selectedLines.value.length === 0) {
    const disabledLine = selectedDisabledLines.value[0];
    message.warning(disabledLine?.disabledReason || '请选择要退货的明细');
    return;
  }
  emit('confirm', selectedOrder.value, selectedLines.value);
  close();
}

function handleSelectionChange(keys: Array<number | string>) {
  const selectableKeys = new Set(
    getSelectableLineKeys(selectedOrder.value?.lines),
  );
  selectedLineKeys.value = keys
    .map(Number)
    .filter((key) => selectableKeys.has(key));
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      void loadOrders();
    } else {
      keyword.value = '';
      orders.value = [];
      selectedSupplierId.value = undefined;
      selectedOrder.value = undefined;
      selectedLineKeys.value = [];
      pageNo.value = 1;
      supplierKeyword.value = '';
    }
  },
);
</script>

<template>
  <Modal
    :open="open"
    title="选择来源采购入库"
    wrap-class-name="source-inbound-picker-modal"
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
        <div class="mb-2 text-sm font-medium text-slate-800">合作企业</div>
        <Input
          v-model:value="supplierKeyword"
          class="mb-2"
          allow-clear
          placeholder="搜索合作企业"
        />
        <Spin :spinning="loading" wrapper-class-name="flex-1 overflow-hidden">
          <div class="h-full overflow-auto">
            <div
              v-for="supplier in filteredSuppliers"
              :key="supplier.supplierId"
              class="mb-2 cursor-pointer rounded border px-3 py-2 transition"
              :class="
                selectedSupplierId === supplier.supplierId
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-200 hover:border-blue-300'
              "
              @click="selectSupplier(supplier.supplierId)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="truncate font-medium text-slate-800">
                  {{ supplier.supplierName || '-' }}
                </span>
                <span class="shrink-0 text-xs text-slate-500">
                  {{ supplier.orderCount ?? 0 }} 单
                </span>
              </div>
            </div>
            <Empty v-if="!loading && filteredSuppliers.length === 0" />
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
            采购入库
          </div>
          <div class="border-b border-slate-100 p-2">
            <Input
              v-model:value="keyword"
              allow-clear
              placeholder="搜索采购入库"
            />
          </div>
          <Spin
            :spinning="loading"
            wrapper-class-name="source-order-list-spin min-h-0 flex-1 overflow-hidden"
          >
            <div class="min-h-0 flex-1 overflow-auto p-2">
              <div
                v-for="order in pagedOrders"
                :key="order.inboundId"
                class="mb-2 cursor-pointer rounded border px-3 py-2 text-center transition"
                :class="
                  selectedOrder?.inboundId === order.inboundId
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-blue-300'
                "
                @click="selectOrder(order)"
              >
                <div
                  class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1"
                >
                  <span class="font-medium text-slate-800">
                    {{ order.inboundOrderNumber || '-' }}
                  </span>
                  <span class="text-xs text-slate-500">
                    {{ order.inboundOrderDate || '-' }}
                  </span>
                  <span class="text-xs text-slate-500">
                    可选明细：{{ getSelectableLineCount(order.lines) }}
                  </span>
                </div>
              </div>
              <Empty v-if="!loading && filteredOrders.length === 0" />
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
                <div class="text-xs text-slate-500">采购入库</div>
                <div class="font-medium text-slate-800">
                  {{ selectedOrder.inboundOrderNumber || '-' }}
                </div>
              </div>
              <div>
                <div class="text-xs text-slate-500">来源采购方</div>
                <div class="font-medium text-slate-800">
                  {{ selectedOrder.supplierName || '-' }}
                </div>
              </div>
              <div>
                <div class="text-xs text-slate-500">订单日期</div>
                <div class="font-medium text-slate-800">
                  {{ selectedOrder.inboundOrderDate || '-' }}
                </div>
              </div>
              <div>
                <div class="text-xs text-slate-500">可选明细</div>
                <div class="font-medium text-slate-800">
                  {{ getSelectableLineCount(selectedOrder.lines) }}
                </div>
              </div>
            </div>
            <Alert
              v-if="selectedDisabledLines.length > 0"
              class="mt-3 text-left"
              show-icon
              type="warning"
              :message="selectedDisabledLines[0]?.disabledReason"
              :description="`该采购入库来源自销货单：${selectedDisabledLines[0]?.sourceSaleDeliveryOrderNumber || '-'}，已开票后不能选择采购退货。`"
            />
          </template>
          <span v-else class="text-sm text-slate-500">
            请选择左侧合作企业后再选择采购入库
          </span>
        </div>
        <Spin
          :spinning="detailLoading"
          wrapper-class-name="min-h-0 overflow-hidden"
        >
          <Table
            :columns="lineColumns"
            :data-source="selectedOrder?.lines ?? []"
            :pagination="false"
            :row-key="(row) => row.inboundLineId"
            :row-selection="rowSelection"
            bordered
            size="small"
            table-layout="fixed"
            :scroll="{ x: LINE_TABLE_SCROLL_X, y: LINE_TABLE_SCROLL_Y }"
          >
            <template #bodyCell="{ column, record }">
              <template
                v-if="column.dataIndex === 'sourceSaleDeliveryOrderNumber'"
              >
                <span>{{ record.sourceSaleDeliveryOrderNumber || '-' }}</span>
              </template>
              <template v-if="column.dataIndex === 'availableQuantity'">
                <span
                  :class="
                    record.selectable === false
                      ? 'text-amber-600'
                      : 'text-slate-700'
                  "
                >
                  {{
                    record.selectable === false
                      ? record.disabledReason || '不可选择'
                      : record.availableQuantity
                  }}
                </span>
              </template>
            </template>
          </Table>
        </Spin>
      </div>
    </div>
    <template #footer>
      <Button @click="close">取消</Button>
      <Button
        type="primary"
        :disabled="!selectedOrder || selectedLines.length === 0"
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
:global(.source-inbound-picker-modal .ant-modal) {
  max-width: calc(100vw - 48px);
}

:global(.source-inbound-picker-modal .ant-modal-content) {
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

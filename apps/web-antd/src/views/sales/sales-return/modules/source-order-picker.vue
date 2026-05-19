<script lang="ts" setup>
import type { SalesSalesReturnApi } from '#/api/sales/sales-return';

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
  Tabs,
  Tag,
} from 'ant-design-vue';

import {
  getAvailablePurchaseReturnOrders,
  getAvailableSalesDeliveryOrders,
} from '#/api/sales/sales-return';

import { SALES_RETURN_TYPE } from '../data';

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
    order: SalesSalesReturnApi.AvailableSourceOrder,
    lines: SalesSalesReturnApi.AvailableSourceLine[],
  ];
  'update:open': [open: boolean];
}>();

const loading = ref(false);
const activeType = ref<number>(SALES_RETURN_TYPE.SALES_DELIVERY);
const pageNo = ref(1);
const pageSize = ref(10);
const keyword = ref('');
const partnerKeyword = ref('');
const orders = ref<SalesSalesReturnApi.AvailableSourceOrder[]>([]);
const selectedPartnerId = ref<number>();
const selectedOrder = ref<SalesSalesReturnApi.AvailableSourceOrder>();
const selectedLineKeys = ref<number[]>([]);
const LINE_TABLE_SCROLL_X = 980;
const LINE_TABLE_SCROLL_Y = 'max(180px, calc(100vh - 560px))';

const partners = computed(() => {
  const map = new Map<
    number,
    { orderCount: number; partnerId: number; partnerName?: string }
  >();
  for (const order of orders.value) {
    const partnerId = Number(order.customerId ?? 0);
    if (!partnerId) continue;
    const existing = map.get(partnerId);
    map.set(partnerId, {
      orderCount: (existing?.orderCount ?? 0) + 1,
      partnerId,
      partnerName: order.customerName ?? existing?.partnerName,
    });
  }
  return [...map.values()];
});

const filteredPartners = computed(() => {
  const value = partnerKeyword.value.trim().toLowerCase();
  if (!value) return partners.value;
  return partners.value.filter((partner) =>
    `${partner.partnerName ?? ''} ${partner.partnerId}`
      .toLowerCase()
      .includes(value),
  );
});

const filteredOrders = computed(() => {
  const value = keyword.value.trim().toLowerCase();
  const partnerOrders = selectedPartnerId.value
    ? orders.value.filter(
        (order) => Number(order.customerId ?? 0) === selectedPartnerId.value,
      )
    : [];
  if (!value) return partnerOrders;
  return partnerOrders.filter((order) =>
    `${order.sourceOrderNumber ?? ''} ${order.sourceOrderDate ?? ''} ${order.customerName ?? ''}`
      .toLowerCase()
      .includes(value),
  );
});

const total = computed(() => filteredOrders.value.length);
const pagedOrders = computed(() => {
  const start = (pageNo.value - 1) * pageSize.value;
  return filteredOrders.value.slice(start, start + pageSize.value);
});
const selectedLines = computed(() => {
  const keySet = new Set(selectedLineKeys.value);
  return (selectedOrder.value?.lines ?? []).filter((line) =>
    keySet.has(getLineKey(line)),
  );
});
const rowSelection = computed(() => ({
  selectedRowKeys: selectedLineKeys.value,
  onChange: (keys: Array<number | string>) => {
    selectedLineKeys.value = keys.map(Number);
  },
}));

const lineColumns = computed(() => [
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
    width: 140,
  },
  { align: 'center' as const, dataIndex: 'unitName', title: '单位', width: 90 },
  {
    align: 'center' as const,
    dataIndex: 'quantity',
    title:
      activeType.value === SALES_RETURN_TYPE.SALES_DELIVERY
        ? '销货数量'
        : '原销货数量',
    width: 110,
  },
  {
    align: 'center' as const,
    dataIndex: 'availableQuantity',
    title:
      activeType.value === SALES_RETURN_TYPE.SALES_DELIVERY
        ? '可退数量'
        : '退货数量',
    width: 110,
  },
  {
    align: 'center' as const,
    dataIndex: 'unitPrice',
    title: '单价',
    width: 100,
  },
]);

async function loadOrders() {
  loading.value = true;
  try {
    orders.value =
      activeType.value === SALES_RETURN_TYPE.SALES_DELIVERY
        ? await getAvailableSalesDeliveryOrders(props.currentReturnId)
        : await getAvailablePurchaseReturnOrders(props.currentReturnId);
    pageNo.value = 1;
    selectedPartnerId.value = partners.value[0]?.partnerId;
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

function getLineKey(line: SalesSalesReturnApi.AvailableSourceLine) {
  return Number(line.sourcePurchaseReturnLineId ?? line.deliveryLineId);
}

function selectPartner(partnerId: number) {
  selectedPartnerId.value = partnerId;
  selectedOrder.value = undefined;
  selectedLineKeys.value = [];
  pageNo.value = 1;
  const firstOrder = filteredOrders.value[0];
  if (firstOrder) selectOrder(firstOrder);
}

function selectOrder(order: SalesSalesReturnApi.AvailableSourceOrder) {
  selectedOrder.value = order;
  selectedLineKeys.value = (order.lines ?? []).map((line) => getLineKey(line));
}

function handlePageChange(nextPageNo: number, nextPageSize: number) {
  pageNo.value = nextPageNo;
  pageSize.value = nextPageSize;
  if (
    !pagedOrders.value.some(
      (item) => item.sourceOrderId === selectedOrder.value?.sourceOrderId,
    )
  ) {
    const firstOrder = pagedOrders.value[0];
    if (firstOrder) selectOrder(firstOrder);
  }
}

function close() {
  emit('update:open', false);
}

function confirm() {
  if (!selectedOrder.value) {
    message.warning('请选择来源订单');
    return;
  }
  if (selectedLines.value.length === 0) {
    message.warning('请选择要退货的明细');
    return;
  }
  emit('confirm', selectedOrder.value, selectedLines.value);
  close();
}

watch(activeType, () => {
  keyword.value = '';
  partnerKeyword.value = '';
  selectedPartnerId.value = undefined;
  selectedOrder.value = undefined;
  selectedLineKeys.value = [];
  if (props.open) void loadOrders();
});

watch(
  () => props.open,
  (open) => {
    if (open) {
      void loadOrders();
    } else {
      keyword.value = '';
      partnerKeyword.value = '';
      orders.value = [];
      selectedPartnerId.value = undefined;
      selectedOrder.value = undefined;
      selectedLineKeys.value = [];
      pageNo.value = 1;
      activeType.value = SALES_RETURN_TYPE.SALES_DELIVERY;
    }
  },
);
</script>

<template>
  <Modal
    :open="open"
    title="选择其他订单"
    wrap-class-name="sales-return-source-picker-modal"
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
    <div class="flex h-full min-h-0 flex-col gap-3 overflow-hidden">
      <Tabs v-model:active-key="activeType" class="shrink-0">
        <Tabs.TabPane :key="SALES_RETURN_TYPE.SALES_DELIVERY" tab="销货单" />
        <Tabs.TabPane
          :key="SALES_RETURN_TYPE.PURCHASE_RETURN"
          tab="采购退货单"
        />
      </Tabs>
      <div
        class="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden md:flex-row"
      >
        <div
          class="flex max-h-[26vh] min-h-[150px] w-full shrink-0 flex-col border-b border-slate-200 pb-3 md:max-h-none md:min-h-0 md:w-[300px] md:border-b-0 md:border-r md:pb-0 md:pr-3"
        >
          <div class="mb-2 text-sm font-medium text-slate-800">客户</div>
          <Input
            v-model:value="partnerKeyword"
            class="mb-2"
            allow-clear
            placeholder="搜索客户"
          />
          <Spin :spinning="loading" wrapper-class-name="flex-1 overflow-hidden">
            <div class="h-full overflow-auto">
              <div
                v-for="partner in filteredPartners"
                :key="partner.partnerId"
                class="mb-2 cursor-pointer rounded border px-3 py-2 transition"
                :class="
                  selectedPartnerId === partner.partnerId
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-blue-300'
                "
                @click="selectPartner(partner.partnerId)"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="truncate font-medium text-slate-800">
                    {{ partner.partnerName || '-' }}
                  </span>
                  <span class="shrink-0 text-xs text-slate-500">
                    {{ partner.orderCount ?? 0 }} 单
                  </span>
                </div>
              </div>
              <Empty v-if="!loading && filteredPartners.length === 0" />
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
              class="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2"
            >
              <span class="text-sm font-medium text-slate-800">来源订单</span>
              <Input
                v-model:value="keyword"
                class="w-full sm:w-64 md:ml-auto"
                allow-clear
                :disabled="!selectedPartnerId"
                placeholder="输入订单编号"
              />
            </div>
            <Spin
              :spinning="loading"
              wrapper-class-name="source-order-list-spin min-h-0 flex-1 overflow-hidden"
            >
              <div class="min-h-0 flex-1 overflow-auto p-2">
                <div
                  v-for="order in pagedOrders"
                  :key="order.sourceOrderId"
                  class="mb-2 cursor-pointer rounded border px-3 py-2 transition"
                  :class="
                    selectedOrder?.sourceOrderId === order.sourceOrderId
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-blue-300'
                  "
                  @click="selectOrder(order)"
                >
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="truncate font-medium text-slate-800">
                        {{ order.sourceOrderNumber || '-' }}
                      </div>
                      <div class="mt-1 truncate text-xs text-slate-500">
                        {{ order.customerName || '-' }}
                      </div>
                    </div>
                    <Tag class="shrink-0">
                      明细 {{ order.lines?.length ?? 0 }}
                    </Tag>
                  </div>
                  <div
                    class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500"
                  >
                    <span>{{ order.sourceOrderDate || '-' }}</span>
                    <span>总额：{{ order.totalAmount ?? 0 }}</span>
                  </div>
                </div>
                <Empty v-if="!loading && pagedOrders.length === 0" />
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
                  <div class="text-xs text-slate-500">来源单据</div>
                  <div class="font-medium text-slate-800">
                    {{ selectedOrder.sourceOrderNumber || '-' }}
                  </div>
                </div>
                <div>
                  <div class="text-xs text-slate-500">客户</div>
                  <div class="font-medium text-slate-800">
                    {{ selectedOrder.customerName || '-' }}
                  </div>
                </div>
                <div>
                  <div class="text-xs text-slate-500">订单日期</div>
                  <div class="font-medium text-slate-800">
                    {{ selectedOrder.sourceOrderDate || '-' }}
                  </div>
                </div>
                <div>
                  <div class="text-xs text-slate-500">可退明细</div>
                  <div class="font-medium text-slate-800">
                    {{ selectedOrder.lines?.length ?? 0 }}
                  </div>
                </div>
              </div>
            </template>
            <span v-else class="text-sm text-slate-500">
              请选择左侧客户后再选择来源订单
            </span>
          </div>
          <Spin
            :spinning="loading"
            wrapper-class-name="min-h-0 overflow-hidden"
          >
            <Table
              :columns="lineColumns"
              :data-source="selectedOrder?.lines ?? []"
              :pagination="false"
              :row-key="getLineKey"
              :row-selection="rowSelection"
              bordered
              size="small"
              table-layout="fixed"
              :scroll="{ x: LINE_TABLE_SCROLL_X, y: LINE_TABLE_SCROLL_Y }"
            />
          </Spin>
        </div>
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
:global(.sales-return-source-picker-modal .ant-modal) {
  max-width: calc(100vw - 48px);
}

:global(.sales-return-source-picker-modal .ant-modal-content) {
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

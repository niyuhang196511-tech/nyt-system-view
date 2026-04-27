<script lang="ts" setup>
import type { StatisticsApi } from '#/api/statistics';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { getCustomerSalesProductDetails } from '#/api/statistics';

defineOptions({ name: 'CustomerSalesDetail' });

const detailList = ref<StatisticsApi.ProductDetailVO[]>([]);
const loading = ref(false);
const title = ref('产品明细');

const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const { row, startDate, endDate } = modalApi.getData<{
      endDate: string;
      row: StatisticsApi.CustomerSalesStatVO;
      startDate: string;
    }>();
    title.value = `${row.customerName} - 产品销售明细`;
    loading.value = true;
    try {
      detailList.value = await getCustomerSalesProductDetails(
        row.customerId,
        startDate,
        endDate,
      );
    } finally {
      loading.value = false;
    }
  },
});
</script>

<template>
  <Modal
    :title="title"
    class="w-[800px]"
    :show-confirm-button="false"
    cancel-text="关闭"
  >
    <vxe-table
      :data="detailList"
      :loading="loading"
      border
      stripe
      auto-resize
      max-height="500"
    >
      <vxe-column field="productName" title="产品名称" min-width="160" />
      <vxe-column field="modelName" title="型号名称" min-width="120" />
      <vxe-column
        field="orderCount"
        title="订单数量"
        min-width="100"
        align="right"
      />
      <vxe-column
        field="totalQty"
        title="累计销售数量"
        min-width="120"
        align="right"
      />
      <vxe-column
        field="totalAmount"
        title="累计销售金额"
        min-width="140"
        align="right"
        :formatter="({ cellValue }) => Number(cellValue).toFixed(2)"
      />
    </vxe-table>
  </Modal>
</template>

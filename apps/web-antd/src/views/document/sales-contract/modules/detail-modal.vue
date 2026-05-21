<script lang="ts" setup>
import type { DocumentSalesContractApi } from '#/api/document/sales-contract';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Tag } from 'ant-design-vue';

import { getStatusMeta } from '../data';

const record = ref<DocumentSalesContractApi.SalesContractRecord>();

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen: boolean) {
    if (!isOpen) {
      record.value = undefined;
      return;
    }
    record.value = modalApi.getData<DocumentSalesContractApi.SalesContractRecord>();
  },
});
</script>

<template>
  <Modal title="销售合同记录" class="w-[720px]" :show-confirm-button="false">
    <Descriptions v-if="record" bordered :column="1" size="small">
      <DescriptionsItem label="销售订单号">
        {{ record.salesOrderNo || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="客户名称">
        {{ record.customerName || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="模板 ID">
        {{ record.templateId || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="输出格式">
        {{ record.outputFormat || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="状态">
        <Tag :color="getStatusMeta(record.status).color">
          {{ getStatusMeta(record.status).label }}
        </Tag>
      </DescriptionsItem>
      <DescriptionsItem label="文件名">
        {{ record.fileName || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="文件地址">
        {{ record.fileUrl || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="印章来源">
        {{ record.sealSourceUrl || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="错误信息">
        {{ record.errorMessage || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="生成时间">
        {{ record.createTime || '-' }}
      </DescriptionsItem>
    </Descriptions>
  </Modal>
</template>

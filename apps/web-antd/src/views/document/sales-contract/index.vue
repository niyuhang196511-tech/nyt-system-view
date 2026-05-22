<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { DocumentSalesContractApi } from '#/api/document/sales-contract';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { message, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  downloadSalesContractRecord,
  getSalesContractRecordPage,
} from '#/api/document/sales-contract';

import { getStatusMeta, useGridColumns, useGridFormSchema } from './data';
import DetailModal from './modules/detail-modal.vue';

defineOptions({ name: 'DocumentSalesContract' });

const [DetailModalComponent, detailModalApi] = useVbenModal({
  connectedComponent: DetailModal,
  destroyOnClose: true,
});

/** 查看销售合同生成记录详情 */
function handleDetail(row: DocumentSalesContractApi.SalesContractRecord) {
  detailModalApi.setData(row).open();
}

/** 下载销售合同文件 */
async function handleDownload(row: DocumentSalesContractApi.SalesContractRecord) {
  if (!row.id) {
    return;
  }
  const file = await downloadSalesContractRecord(row.id);
  if (!file) {
    message.warning(row.errorMessage || '暂无可下载文件');
    return;
  }
  downloadFileFromBlobPart({
    fileName: row.fileName || `销售合同-${row.salesOrderNo || row.id}.pdf`,
    source: file,
  });
}

const [Grid] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
  },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    autoResize: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getSalesContractRecordPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'id',
      isHover: true,
    },
    toolbarConfig: {
      refresh: true,
      search: true,
    },
  } as VxeTableGridOptions<DocumentSalesContractApi.SalesContractRecord>,
});
</script>

<template>
  <Page auto-content-height>
    <DetailModalComponent />
    <Grid table-title="销售合同记录">
      <template #status="{ row }">
        <Tag :color="getStatusMeta(row.status).color">
          {{ getStatusMeta(row.status).label }}
        </Tag>
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '详情',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['document:sales-contract:query'],
              onClick: handleDetail.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: '下载',
              type: 'link',
              icon: ACTION_ICON.DOWNLOAD,
              auth: ['document:sales-contract:query'],
              disabled: !row.fileUrl,
              onClick: handleDownload.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

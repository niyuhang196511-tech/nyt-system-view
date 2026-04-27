<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { CompanyCooperationMessageApi } from '#/api/company/cooperationmessage';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  approveCooperation,
  rejectCooperation,
} from '#/api/company/cooperation';
import {
  exportCooperationMessage,
  getCooperationMessagePage,
} from '#/api/company/cooperationmessage';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const [FormModal] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 同意合作 */
async function handleApprove(
  row: CompanyCooperationMessageApi.CooperationMessage,
) {
  const hideLoading = message.loading({ content: '正在处理...', duration: 0 });
  try {
    await approveCooperation(row.id!);
    message.success('已同意合作');
    handleRefresh();
  } finally {
    hideLoading();
  }
}

/** 拒绝合作 */
async function handleReject(
  row: CompanyCooperationMessageApi.CooperationMessage,
) {
  const hideLoading = message.loading({ content: '正在处理...', duration: 0 });
  try {
    await rejectCooperation(row.id!);
    message.success('已拒绝合作申请');
    handleRefresh();
  } finally {
    hideLoading();
  }
}

const checkedIds = ref<number[]>([]);
function handleRowCheckboxChange({
  records,
}: {
  records: CompanyCooperationMessageApi.CooperationMessage[];
}) {
  checkedIds.value = records.map((item) => item.id!);
}

/** 导出表格 */
async function handleExport() {
  const data = await exportCooperationMessage(
    await gridApi.formApi.getValues(),
  );
  downloadFileFromBlobPart({ fileName: '合作消息.xls', source: data });
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
  },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getCooperationMessagePage({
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
  } as VxeTableGridOptions<CompanyCooperationMessageApi.CooperationMessage>,
  gridEvents: {
    checkboxAll: handleRowCheckboxChange,
    checkboxChange: handleRowCheckboxChange,
  },
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="合作消息列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.export'),
              type: 'primary',
              icon: ACTION_ICON.DOWNLOAD,
              auth: ['company:cooperation-message:export'],
              onClick: handleExport,
            },
          ]"
        />
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '同意',
              type: 'link',
              auth: ['company:cooperation:update'],
              ifShow: () => row.messageType === 0 && row.status === 0,
              popConfirm: {
                title: `确认同意与「${row.cooperationCompanyName}」的合作申请吗？`,
                confirm: handleApprove.bind(null, row),
              },
            },
            {
              label: '拒绝',
              type: 'link',
              danger: true,
              auth: ['company:cooperation:update'],
              ifShow: () => row.messageType === 0 && row.status === 0,
              popConfirm: {
                title: `确认拒绝「${row.cooperationCompanyName}」的合作申请吗？`,
                confirm: handleReject.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { CompanyCooperationApi } from '#/api/company/cooperation';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  exportCooperation,
  getCooperationPage,
  reapplyCooperation,
  terminateCooperation,
} from '#/api/company/cooperation';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 创建合作企业 */
function handleCreate() {
  formModalApi.setData(null).open();
}

/** 编辑合作企业 */
function handleEdit(row: CompanyCooperationApi.Cooperation) {
  formModalApi.setData(row).open();
}

/** 解除合作 */
async function handleTerminate(row: CompanyCooperationApi.Cooperation) {
  const hideLoading = message.loading({
    content: '正在解除合作...',
    duration: 0,
  });
  try {
    await terminateCooperation(row.id!);
    message.success('解除合作成功');
    handleRefresh();
  } finally {
    hideLoading();
  }
}

/** 重新申请合作 */
async function handleReapply(row: CompanyCooperationApi.Cooperation) {
  const hideLoading = message.loading({
    content: '正在重新申请...',
    duration: 0,
  });
  try {
    await reapplyCooperation(row.id!);
    message.success('重新申请成功，等待对方确认');
    handleRefresh();
  } finally {
    hideLoading();
  }
}

const checkedIds = ref<number[]>([]);
function handleRowCheckboxChange({
  records,
}: {
  records: CompanyCooperationApi.Cooperation[];
}) {
  checkedIds.value = records.map((item) => item.id!);
}

/** 导出表格 */
async function handleExport() {
  const data = await exportCooperation(await gridApi.formApi.getValues());
  downloadFileFromBlobPart({ fileName: '合作企业.xls', source: data });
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
          return await getCooperationPage({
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
  } as VxeTableGridOptions<CompanyCooperationApi.Cooperation>,
  gridEvents: {
    checkboxAll: handleRowCheckboxChange,
    checkboxChange: handleRowCheckboxChange,
  },
});

const router = useRouter();
const handleEditBussinessScope = (row: CompanyCooperationApi.Cooperation) => {
  router.push(
    `/company/cooperation-business-scope?companyId=${row.cooperationCompanyId}`,
  );
};
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="合作企业列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['合作企业']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['company:cooperation:create'],
              onClick: handleCreate,
            },
            {
              label: $t('ui.actionTitle.export'),
              type: 'primary',
              icon: ACTION_ICON.DOWNLOAD,
              auth: ['company:cooperation:export'],
              onClick: handleExport,
            },
          ]"
        />
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '经营范围',
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['company:cooperation:update'],
              ifShow: () => row.status === 1,
              onClick: handleEditBussinessScope.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['company:cooperation:update'],
              ifShow: () => row.status === 1,
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '重新申请',
              type: 'link',
              ifShow: () => row.status === 2 || row.status === 3,
              popConfirm: {
                title: `确认要重新申请与「${row.cooperationCompanyName}」的合作关系吗？`,
                confirm: handleReapply.bind(null, row),
              },
            },
            {
              label: '解除合作',
              type: 'link',
              danger: true,
              auth: ['company:cooperation:create'],
              ifShow: () => row.status === 1,
              popConfirm: {
                title: `确认要解除与「${row.cooperationCompanyName}」的合作关系吗？`,
                confirm: handleTerminate.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

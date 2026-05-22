<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductCompanyTypeApi } from '#/api/product/company-type';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteCompanyProductType,
  getCompanyProductTypePage,
} from '#/api/product/company-type';
import { $t } from '#/locales';

import { getProductTypeMeta, useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

defineOptions({ name: 'ProductCompanyType' });

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

function handleRefresh() {
  gridApi.query();
}

function handleCreate() {
  formModalApi.setData({ type: 'create' }).open();
}

function handleEdit(row: ProductCompanyTypeApi.CompanyProductType) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

function handleDetail(row: ProductCompanyTypeApi.CompanyProductType) {
  formModalApi.setData({ type: 'detail', id: row.id }).open();
}

async function handleDelete(row: ProductCompanyTypeApi.CompanyProductType) {
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deleteCompanyProductType(row.id!);
    message.success($t('ui.actionMessage.deleteSuccess'));
    handleRefresh();
  } finally {
    hide();
  }
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: useGridFormSchema() },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getCompanyProductTypePage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductCompanyTypeApi.CompanyProductType>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid table-title="当前公司产品类型配置">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '新增配置',
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['product:company-type:create'],
              onClick: handleCreate,
            },
          ]"
        />
      </template>

      <template #defaultProductType="{ row }">
        <Tag :color="getProductTypeMeta(row.defaultProductType).color">
          {{ getProductTypeMeta(row.defaultProductType).label }}
        </Tag>
      </template>

      <template #productType="{ row }">
        <Tag :color="getProductTypeMeta(row.productType).color">
          {{ getProductTypeMeta(row.productType).label }}
        </Tag>
      </template>

      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: $t('common.detail'),
              type: 'link',
              icon: ACTION_ICON.VIEW,
              auth: ['product:company-type:query'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['product:company-type:update'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              icon: ACTION_ICON.DELETE,
              auth: ['product:company-type:delete'],
              popConfirm: {
                title: $t('ui.actionMessage.deleteConfirm', [row.productName]),
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

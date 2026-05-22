<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { Page, useVbenModal } from '@vben/common-ui';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteArea, getAreaTree } from '#/api/system/area';

import { useGridColumns } from './data';
import AddressParser from './modules/address-parser.vue';
import Form from './modules/form.vue';

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});
const [AddressParserModal, addressParserModalApi] = useVbenModal({
  connectedComponent: AddressParser,
  destroyOnClose: true,
});

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 查询 IP */
function handleCreate() {
  formModalApi.setData(null).open();
}

function handleEdit(row: any) {
  formModalApi.setData(row).open();
}

async function handleDelete(row: any) {
  await deleteArea(row.id);
  handleRefresh();
}

function handleAddressParser() {
  addressParserModalApi.setData(null).open();
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    pagerConfig: {
      enabled: false,
    },
    proxyConfig: {
      ajax: {
        query: async () => {
          return await getAreaTree();
        },
      },
    },
    rowConfig: {
      keyField: 'id',
      isHover: true,
    },
    toolbarConfig: {
      refresh: true,
    },
    treeConfig: {
      rowField: 'id',
      reserve: true,
    },
  } as VxeTableGridOptions,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <AddressParserModal />
    <Grid table-title="地区列表">
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: '新增地区',
              type: 'primary',
              icon: ACTION_ICON.ADD,
              auth: ['system:region:create'],
              onClick: handleCreate,
            },
            {
              label: '地址解析',
              type: 'primary',
              icon: ACTION_ICON.SEARCH,
              onClick: handleAddressParser,
            },
          ]"
        />
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '编辑',
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['system:region:update'],
              onClick: handleEdit.bind(null, row),
            },
            {
              label: '删除',
              type: 'link',
              danger: true,
              icon: ACTION_ICON.DELETE,
              auth: ['system:region:delete'],
              popConfirm: {
                title: `确认删除地区 ${row.name} 吗？`,
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

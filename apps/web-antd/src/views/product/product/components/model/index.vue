<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductModelApi } from '#/api/product/model';
import type { ProductApi } from '#/api/product/product';

import { ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { downloadFileFromBlobPart } from '@vben/utils';

import { message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportProductModel, getProductModelPage } from '#/api/product/model';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

defineOptions({ name: 'ProductModelComponent' });

const props = withDefaults(defineProps<IProps>(), {
  product: null,
});

interface IProps {
  product?: null | ProductApi.Product;
}

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

function handleRefresh() {
  gridApi.query();
}

async function handleExport() {
  const data = await exportProductModel(await gridApi.formApi.getValues());
  downloadFileFromBlobPart({ fileName: '产品型号列表.xls', source: data });
}

function handleCreate() {
  if (!props.product) {
    message.warning('请先选择一个产品!');
    return;
  }
  formModalApi.setData({ type: 'create', productId: props.product?.id }).open();
}

function handleEdit(row: ProductModelApi.ProductModel) {
  formModalApi.setData({ type: 'edit', id: row.id }).open();
}

function handleDetail(row: ProductModelApi.ProductModel) {
  formModalApi.setData({ type: 'detail', id: row.id }).open();
}

// async function handleDelete(id: number) {
//   const hideLoading = message.loading({
//     content: $t('ui.actionMessage.deleting'),
//     duration: 0,
//   });
//   try {
//     await deleteProductModel(id);
//     message.success($t('ui.actionMessage.deleteSuccess'));
//     handleRefresh();
//   } finally {
//     hideLoading();
//   }
// }

const checkedIds = ref<number[]>([]);
function handleRowCheckboxChange({
  records,
}: {
  records: ProductModelApi.ProductModel[];
}) {
  checkedIds.value = records.map((item) => item.id!);
}

// async function handleBatchDelete() {
//   const hideLoading = message.loading({
//     content: $t('ui.actionMessage.deleting'),
//     duration: 0,
//   });
//   try {
//     await deleteProductModelList(checkedIds.value);
//     message.success($t('ui.actionMessage.deleteSuccess'));
//     checkedIds.value = [];
//     handleRefresh();
//   } finally {
//     hideLoading();
//   }
// }

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: { schema: useGridFormSchema() },
  gridOptions: {
    columns: useGridColumns(),
    height: '600px',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          if (!props.product) {
            return { records: [], total: 0 };
          }
          return await getProductModelPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
            productId: props.product?.id,
          });
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductModelApi.ProductModel>,
  gridEvents: {
    checkboxAll: handleRowCheckboxChange,
    checkboxChange: handleRowCheckboxChange,
  },
});

watch(
  () => props.product,
  () => {
    handleRefresh();
  },
);
</script>

<template>
  <FormModal @success="handleRefresh" />
  <Grid table-title="产品型号管理">
    <template #toolbar-tools>
      <TableAction
        :actions="[
          {
            label: $t('ui.actionTitle.create', ['产品型号']),
            type: 'primary',
            icon: ACTION_ICON.ADD,
            auth: ['product:model:create'],
            onClick: handleCreate,
          },
          {
            label: $t('ui.actionTitle.export'),
            type: 'primary',
            icon: ACTION_ICON.DOWNLOAD,
            auth: ['product:model:export'],
            onClick: handleExport,
          },
          // {
          //   label: '批量删除',
          //   type: 'primary',
          //   danger: true,
          //   disabled: checkedIds.length === 0,
          //   icon: ACTION_ICON.DELETE,
          //   auth: ['product:model:delete'],
          //   popConfirm: {
          //     title: '是否删除所选中数据？',
          //     confirm: handleBatchDelete,
          //   },
          // },
        ]"
      />
    </template>
    <template #actions="{ row }">
      <TableAction
        :actions="[
          {
            label: $t('common.detail'),
            type: 'link',
            icon: ACTION_ICON.VIEW,
            auth: ['product:model:query'],
            onClick: handleDetail.bind(null, row),
          },
          {
            label: $t('common.edit'),
            type: 'link',
            icon: ACTION_ICON.EDIT,
            auth: ['product:model:update'],
            onClick: handleEdit.bind(null, row),
          },
          // {
          //   label: $t('common.delete'),
          //   type: 'link',
          //   danger: true,
          //   icon: ACTION_ICON.DELETE,
          //   auth: ['product:model:delete'],
          //   popConfirm: {
          //     title: $t('ui.actionMessage.deleteConfirm', [row.modelName]),
          //     confirm: handleDelete.bind(null, row.id!),
          //   },
          // },
        ]"
      />
    </template>
  </Grid>
</template>

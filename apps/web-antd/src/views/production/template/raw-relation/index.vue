<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductionTemplateApi } from '#/api/production/template';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Form, FormItem, InputNumber, message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createRawRelation,
  deleteRawRelation,
  getRawRelation,
} from '#/api/production/template';
import { $t } from '#/locales';

import { useGridColumns } from './data';

defineOptions({ name: 'ProductionTemplateRawRelation' });

const productId = ref<number | undefined>();
const modelId = ref<number | undefined>();
const tableData = ref<ProductionTemplateApi.RawRelation[]>([]);
const loading = ref(false);

async function handleSearch() {
  if (!productId.value || !modelId.value) {
    message.warning('请输入产品ID和型号ID');
    return;
  }
  loading.value = true;
  try {
    tableData.value = await getRawRelation(productId.value, modelId.value);
    gridApi.reload(tableData.value);
  } finally {
    loading.value = false;
  }
}

async function handleDelete(id: number) {
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deleteRawRelation(id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    await handleSearch();
  } finally {
    hide();
  }
}

async function handleAdd() {
  if (!productId.value || !modelId.value) {
    message.warning('请先输入产品ID和型号ID并查询');
    return;
  }
  const newRow: ProductionTemplateApi.RawRelation = {
    productId: productId.value,
    modelId: modelId.value,
    materialId: 0,
    quantity: 1,
    unit: '',
  };
  const hide = message.loading({ content: '保存中...', duration: 0 });
  try {
    await createRawRelation(newRow);
    message.success('添加成功');
    await handleSearch();
  } finally {
    hide();
  }
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useGridColumns(),
    data: [],
    height: 'auto',
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: false },
  } as VxeTableGridOptions<ProductionTemplateApi.RawRelation>,
});
</script>

<template>
  <Page auto-content-height>
    <div class="mb-4 flex items-center gap-3 rounded-md bg-white p-4 shadow-sm">
      <Form layout="inline">
        <FormItem label="产品ID">
          <InputNumber v-model:value="productId" placeholder="请输入产品ID" />
        </FormItem>
        <FormItem label="型号ID">
          <InputNumber v-model:value="modelId" placeholder="请输入型号ID" />
        </FormItem>
        <FormItem>
          <Button type="primary" :loading="loading" @click="handleSearch">
            查询
          </Button>
        </FormItem>
        <FormItem>
          <Button @click="handleAdd">新增关联</Button>
        </FormItem>
      </Form>
    </div>
    <Grid table-title="原材料关联模板">
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              icon: ACTION_ICON.DELETE,
              auth: ['production:template:raw-relation:delete'],
              popConfirm: {
                title: `确认删除该关联记录吗？`,
                confirm: handleDelete.bind(null, row.id!),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

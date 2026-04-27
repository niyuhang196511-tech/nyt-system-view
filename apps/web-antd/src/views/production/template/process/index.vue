<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductionTemplateApi } from '#/api/production/template';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Form, FormItem, InputNumber, message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createProcessTemplate,
  deleteProcessTemplate,
  getProcessSteps,
  getProcessTemplate,
} from '#/api/production/template';
import { $t } from '#/locales';

import { useGridColumns } from './data';

defineOptions({ name: 'ProductionTemplateProcess' });

const productId = ref<number | undefined>();
const modelId = ref<number | undefined>();
const currentTemplate = ref<null | ProductionTemplateApi.ProcessTemplate>(null);
const loading = ref(false);

async function handleSearch() {
  if (!productId.value || !modelId.value) {
    message.warning('请输入产品ID和型号ID');
    return;
  }
  loading.value = true;
  try {
    currentTemplate.value = await getProcessTemplate(
      productId.value,
      modelId.value,
    );
    if (currentTemplate.value?.id) {
      const steps = await getProcessSteps(currentTemplate.value.id);
      gridApi.reload(steps);
    } else {
      gridApi.reload([]);
    }
  } finally {
    loading.value = false;
  }
}

async function handleCreateTemplate() {
  if (!productId.value || !modelId.value) {
    message.warning('请先输入产品ID和型号ID');
    return;
  }
  const hide = message.loading({ content: '创建中...', duration: 0 });
  try {
    await createProcessTemplate({
      productId: productId.value,
      modelId: modelId.value,
    });
    message.success('工序模板创建成功');
    await handleSearch();
  } finally {
    hide();
  }
}

async function handleDeleteTemplate() {
  if (!currentTemplate.value?.id) return;
  const hide = message.loading({
    content: $t('ui.actionMessage.deleting'),
    duration: 0,
  });
  try {
    await deleteProcessTemplate(currentTemplate.value.id);
    message.success($t('ui.actionMessage.deleteSuccess'));
    currentTemplate.value = null;
    gridApi.reload([]);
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
  } as VxeTableGridOptions<ProductionTemplateApi.ProcessStep>,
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
        <FormItem v-if="!currentTemplate">
          <Button @click="handleCreateTemplate">创建模板</Button>
        </FormItem>
        <FormItem v-if="currentTemplate?.id">
          <Button danger @click="handleDeleteTemplate"> 删除模板 </Button>
        </FormItem>
      </Form>
    </div>
    <Grid
      :table-title="
        currentTemplate ? `工序模板 (ID: ${currentTemplate.id})` : '工序模板'
      "
    >
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              icon: ACTION_ICON.DELETE,
              auth: ['production:template:process:delete'],
              popConfirm: {
                title: `确认删除步骤 ${row.stepName} 吗？`,
                confirm: handleDeleteTemplate.bind(null),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

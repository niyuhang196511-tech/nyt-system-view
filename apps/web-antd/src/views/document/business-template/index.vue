<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { DocumentBusinessTemplateApi } from '#/api/document/business-template';

import { Page, useVbenModal } from '@vben/common-ui';
import { EmptyIcon } from '@vben/icons';

import { Tag } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getBusinessTemplate,
  getBusinessTemplatePage,
} from '#/api/document/business-template';

import {
  BUSINESS_TEMPLATE_SCENE,
  getStatusMeta,
  useGridColumns,
  useGridFormSchema,
} from './data';
import DesignerModal from './modules/designer-modal.vue';

defineOptions({ name: 'DocumentBusinessTemplate' });

const [DesignerModalComponent, designerModalApi] = useVbenModal({
  connectedComponent: DesignerModal,
  destroyOnClose: true,
  fullscreen: true,
});

/** 刷新固定业务模板列表 */
function handleRefresh() {
  gridApi.query();
}

/** 打开固定业务模板设计器 */
async function handleDesign(row: DocumentBusinessTemplateApi.BusinessTemplate) {
  const detail = await getBusinessTemplate(row.templateKey);
  designerModalApi.setData(detail).open();
}

const [Grid, gridApi] = useVbenVxeGrid({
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
          return await getBusinessTemplatePage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            scene: BUSINESS_TEMPLATE_SCENE,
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
  } as VxeTableGridOptions<DocumentBusinessTemplateApi.BusinessTemplate>,
});
</script>

<template>
  <Page auto-content-height>
    <DesignerModalComponent @success="handleRefresh" />
    <Grid table-title="业务模板设计">
      <template #fixed="{ row }">
        <Tag color="blue">{{ row.fixed ? '固定' : '普通' }}</Tag>
      </template>
      <template #status="{ row }">
        <Tag :color="getStatusMeta(row.status).color">
          {{ getStatusMeta(row.status).label }}
        </Tag>
      </template>
      <template #empty>
        <div class="business-template-empty">
          <EmptyIcon class="mx-auto" />
          <div class="mt-2 font-medium">暂无固定业务模板</div>
          <div class="mt-1 text-xs text-slate-500">
            系统应自动初始化两条销售合同模板；请刷新页面，或检查数据库补丁是否已执行。
          </div>
        </div>
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '设计',
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['document:business-template:update'],
              onClick: handleDesign.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

<style scoped>
.business-template-empty {
  padding: 52px 16px;
  text-align: center;
}
</style>

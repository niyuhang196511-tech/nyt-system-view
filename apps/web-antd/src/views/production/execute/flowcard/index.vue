<script lang="ts" setup>
/** 生产工序流转卡页面（ProductionFlowCardController → /production/plan/flow-card） */
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { FlowCardApi } from '#/api/production/execute/flowcard';

import { computed, ref } from 'vue';

import { useRoute } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getPlanFlowCards,
  updateFlowCardProcess,
} from '#/api/production/execute/flowcard';

defineOptions({ name: 'ProductionExecuteFlowCard' });

const route = useRoute();

/** 从路由 query 中获取 planId；支持从菜单直接进入（无 planId 则显示全部或提示） */
const planId = computed(() => {
  const id = route.query.planId;
  return id ? Number(id) : undefined;
});

const PROCESS_STATUS_OPTIONS = [
  { label: '待执行', value: 0 },
  { label: '进行中', value: 1 },
  { label: '已完成', value: 2 },
];

/* ---------- 更新工序状态弹窗 ---------- */
const editRow = ref<FlowCardApi.FlowCard | null>(null);

const [EditForm, editFormApi] = useVbenForm({
  commonConfig: { componentProps: { class: 'w-full' }, labelWidth: 100 },
  wrapperClass: 'grid-cols-1',
  layout: 'vertical',
  showDefaultActions: false,
  schema: [
    { fieldName: 'id', component: 'Input',
      dependencies: { triggerFields: [''], show: () => false } },
    { fieldName: 'status', label: '工序状态', component: 'Select',
      componentProps: { options: PROCESS_STATUS_OPTIONS, class: 'w-full' }, rules: 'required' },
    { fieldName: 'remark', label: '备注', component: 'Textarea',
      componentProps: { placeholder: '请输入备注', autoSize: { minRows: 2 } } },
  ],
});

const [EditModal, editModalApi] = useVbenModal({
  async onConfirm() {
    const { valid, values } = await editFormApi.validate();
    if (!valid) return;
    editModalApi.lock();
    try {
      await updateFlowCardProcess(values as FlowCardApi.FlowCardProcessUpdate);
      message.success('工序状态已更新');
      await editModalApi.close();
      gridApi.query();
    } finally {
      editModalApi.unlock();
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) editFormApi.resetForm();
  },
});

function handleEdit(row: FlowCardApi.FlowCard) {
  editRow.value = row;
  editFormApi.setValues({ id: row.id, status: row.status });
  editModalApi.open();
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: [
      { type: 'checkbox', width: 50, fixed: 'left' },
      { field: 'id', title: '流转卡ID', width: 100, fixed: 'left' },
      { field: 'processName', title: '工序名称', minWidth: 150 },
      { field: 'processOrder', title: '工序顺序', width: 100 },
      { field: 'operator', title: '操作员', width: 120 },
      { field: 'startTime', title: '开始时间', width: 160, formatter: 'formatDateTime' },
      { field: 'endTime', title: '完成时间', width: 160, formatter: 'formatDateTime' },
      {
        field: 'status', title: '状态', width: 100,
        formatter: ({ cellValue }) =>
          PROCESS_STATUS_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
      },
      { title: '操作', width: 100, fixed: 'right', slots: { default: 'actions' } },
    ],
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async () => {
          if (!planId.value) return { list: [], total: 0 };
          const list = await getPlanFlowCards(planId.value);
          return { list, total: list.length };
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true },
  } as VxeTableGridOptions<FlowCardApi.FlowCard>,
});
</script>

<template>
  <Page auto-content-height>
    <EditModal title="更新工序状态">
      <EditForm class="mx-3" />
    </EditModal>

    <div v-if="!planId" class="p-4 text-gray-500">
      请从生产计划页面选择计划后查看对应流转卡。
    </div>

    <Grid v-else :table-title="`流转卡 — 计划 #${planId}`">
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '更新状态',
              type: 'link',
              icon: ACTION_ICON.EDIT,
              auth: ['production:plan:flow-card:update'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>

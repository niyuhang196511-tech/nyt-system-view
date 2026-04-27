import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const PLAN_STATUS_OPTIONS = [
  { label: '待启动', value: 0 },
  { label: '进行中', value: 1 },
  { label: '已完成', value: 2 },
  { label: '已取消', value: 3 },
];

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'planNo',
      label: '计划编号',
      component: 'Input',
      componentProps: { placeholder: '请输入计划编号', allowClear: true },
    },
    {
      fieldName: 'productName',
      label: '产品名称',
      component: 'Input',
      componentProps: { placeholder: '请输入产品名称', allowClear: true },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        options: PLAN_STATUS_OPTIONS,
        placeholder: '请选择状态',
        allowClear: true,
      },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'planNo', title: '计划编号', width: 180, fixed: 'left' },
    { field: 'productName', title: '产品名称', minWidth: 180 },
    { field: 'modelName', title: '型号', width: 130 },
    { field: 'plannedQuantity', title: '计划数量', width: 110 },
    { field: 'actualQuantity', title: '实际数量', width: 110 },
    {
      field: 'planDate',
      title: '计划日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'startDate',
      title: '开始日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'endDate',
      title: '结束日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      formatter: ({ cellValue }) =>
        PLAN_STATUS_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
    },
    {
      title: '操作',
      width: 260,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'planNo',
      label: '计划编号',
      component: 'Input',
      componentProps: { placeholder: '系统自动生成', disabled: true },
    },
    {
      fieldName: 'planDate',
      label: '计划日期',
      component: 'DatePicker',
      componentProps: {
        placeholder: '选择日期',
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        class: 'w-full',
      },
      rules: 'required',
    },
    {
      fieldName: 'productId',
      label: '产品',
      component: 'Input',
      componentProps: { placeholder: '请输入产品ID' },
      rules: 'required',
    },
    {
      fieldName: 'modelId',
      label: '型号',
      component: 'Input',
      componentProps: { placeholder: '请输入型号ID' },
    },
    {
      fieldName: 'plannedQuantity',
      label: '计划数量',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入计划数量',
        min: 1,
        class: 'w-full',
      },
      rules: 'required',
    },
    {
      fieldName: 'startDate',
      label: '预计开始',
      component: 'DatePicker',
      componentProps: {
        placeholder: '选择日期',
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        class: 'w-full',
      },
    },
    {
      fieldName: 'endDate',
      label: '预计结束',
      component: 'DatePicker',
      componentProps: {
        placeholder: '选择日期',
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        class: 'w-full',
      },
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入备注',
        autoSize: { minRows: 2, maxRows: 4 },
      },
      formItemClass: 'col-span-2',
    },
  ];
}

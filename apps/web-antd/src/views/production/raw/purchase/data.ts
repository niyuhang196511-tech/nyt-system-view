import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const PURCHASE_PLAN_STATUS_OPTIONS = [
  { label: '待审核', value: 0 },
  { label: '已审核', value: 1 },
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
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        options: PURCHASE_PLAN_STATUS_OPTIONS,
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
    { field: 'supplierName', title: '供应商', minWidth: 160 },
    {
      field: 'planDate',
      title: '计划日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      formatter: ({ cellValue }) =>
        PURCHASE_PLAN_STATUS_OPTIONS.find((o) => o.value === cellValue)
          ?.label ?? '-',
    },
    {
      field: 'createTime',
      title: '创建时间',
      width: 180,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 200,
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
      fieldName: 'supplierId',
      label: '供应商',
      component: 'Input',
      componentProps: { placeholder: '请输入供应商ID' },
      rules: 'required',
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

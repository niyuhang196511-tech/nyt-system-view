import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const INSPECTION_RESULT_OPTIONS = [
  { label: '合格', value: 1 },
  { label: '不合格', value: 0 },
];

export const INSPECTION_STATUS_OPTIONS = [
  { label: '待检验', value: 0 },
  { label: '已完成', value: 1 },
];

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'inspectionNo',
      label: '检验单号',
      component: 'Input',
      componentProps: { placeholder: '请输入检验单号', allowClear: true },
    },
    {
      fieldName: 'processName',
      label: '工序名称',
      component: 'Input',
      componentProps: { placeholder: '请输入工序名称', allowClear: true },
    },
    {
      fieldName: 'result',
      label: '检验结果',
      component: 'Select',
      componentProps: {
        options: INSPECTION_RESULT_OPTIONS,
        placeholder: '请选择结果',
        allowClear: true,
      },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'checkbox', width: 50, fixed: 'left' },
    {
      field: 'inspectionNo',
      title: '检验单号',
      width: 180,
      fixed: 'left',
    },
    { field: 'planNo', title: '生产计划号', width: 160 },
    { field: 'processName', title: '工序名称', minWidth: 150 },
    { field: 'inspector', title: '检验员', width: 120 },
    { field: 'totalQuantity', title: '检验数量', width: 100 },
    { field: 'defectQuantity', title: '缺陷数量', width: 100 },
    {
      field: 'inspectionDate',
      title: '检验日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'result',
      title: '检验结果',
      width: 100,
      formatter: ({ cellValue }) =>
        INSPECTION_RESULT_OPTIONS.find((o) => o.value === cellValue)?.label ??
        '-',
    },
    {
      title: '操作',
      width: 160,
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
      fieldName: 'planId',
      label: '生产计划',
      component: 'Input',
      componentProps: { placeholder: '请输入生产计划ID' },
    },
    {
      fieldName: 'processName',
      label: '工序名称',
      component: 'Input',
      componentProps: { placeholder: '请输入工序名称' },
      rules: 'required',
    },
    {
      fieldName: 'inspector',
      label: '检验员',
      component: 'Input',
      componentProps: { placeholder: '请输入检验员' },
      rules: 'required',
    },
    {
      fieldName: 'inspectionDate',
      label: '检验日期',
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
      fieldName: 'totalQuantity',
      label: '检验数量',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入检验数量',
        min: 0,
        class: 'w-full',
      },
      rules: 'required',
    },
    {
      fieldName: 'defectQuantity',
      label: '缺陷数量',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入缺陷数量',
        min: 0,
        class: 'w-full',
      },
    },
    {
      fieldName: 'result',
      label: '检验结果',
      component: 'Select',
      componentProps: {
        options: INSPECTION_RESULT_OPTIONS,
        placeholder: '请选择检验结果',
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

import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const SAMPLING_RESULT_OPTIONS = [
  { label: '合格', value: 1 },
  { label: '不合格', value: 0 },
];

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'samplingNo',
      label: '抽样单号',
      component: 'Input',
      componentProps: { placeholder: '请输入抽样单号', allowClear: true },
    },
    {
      fieldName: 'batchNo',
      label: '批次号',
      component: 'Input',
      componentProps: { placeholder: '请输入批次号', allowClear: true },
    },
    {
      fieldName: 'result',
      label: '抽样结果',
      component: 'Select',
      componentProps: {
        options: SAMPLING_RESULT_OPTIONS,
        placeholder: '请选择结果',
        allowClear: true,
      },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'samplingNo', title: '抽样单号', width: 180, fixed: 'left' },
    { field: 'planNo', title: '生产计划号', width: 160 },
    { field: 'productName', title: '产品名称', minWidth: 160 },
    { field: 'batchNo', title: '批次号', width: 140 },
    { field: 'totalQuantity', title: '总数量', width: 100 },
    { field: 'sampleQuantity', title: '抽样数量', width: 100 },
    { field: 'inspector', title: '检验员', width: 120 },
    {
      field: 'samplingDate',
      title: '抽样日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'result',
      title: '抽样结果',
      width: 100,
      formatter: ({ cellValue }) =>
        SAMPLING_RESULT_OPTIONS.find((o) => o.value === cellValue)?.label ??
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
      fieldName: 'batchNo',
      label: '批次号',
      component: 'Input',
      componentProps: { placeholder: '请输入批次号' },
      rules: 'required',
    },
    {
      fieldName: 'totalQuantity',
      label: '总数量',
      component: 'InputNumber',
      componentProps: { placeholder: '请输入总数量', min: 0, class: 'w-full' },
      rules: 'required',
    },
    {
      fieldName: 'sampleQuantity',
      label: '抽样数量',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入抽样数量',
        min: 0,
        class: 'w-full',
      },
      rules: 'required',
    },
    {
      fieldName: 'inspector',
      label: '检验员',
      component: 'Input',
      componentProps: { placeholder: '请输入检验员' },
    },
    {
      fieldName: 'samplingDate',
      label: '抽样日期',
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
      fieldName: 'result',
      label: '抽样结果',
      component: 'Select',
      componentProps: {
        options: SAMPLING_RESULT_OPTIONS,
        placeholder: '请选择结果',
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

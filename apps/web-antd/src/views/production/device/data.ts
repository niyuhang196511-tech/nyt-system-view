import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const DEVICE_STATUS_OPTIONS = [
  { label: '正常', value: 0 },
  { label: '维修中', value: 1 },
  { label: '报废', value: 2 },
  { label: '停用', value: 3 },
];

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'deviceName',
      label: '设备名称',
      component: 'Input',
      componentProps: { placeholder: '请输入设备名称', allowClear: true },
    },
    {
      fieldName: 'deviceType',
      label: '设备类型',
      component: 'Input',
      componentProps: { placeholder: '请输入设备类型', allowClear: true },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        options: DEVICE_STATUS_OPTIONS,
        placeholder: '请选择状态',
        allowClear: true,
      },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'deviceCode', title: '设备编码', width: 160, fixed: 'left' },
    { field: 'deviceName', title: '设备名称', minWidth: 180 },
    { field: 'deviceType', title: '设备类型', width: 130 },
    { field: 'manufacturer', title: '制造商', minWidth: 150 },
    { field: 'location', title: '存放位置', minWidth: 130 },
    {
      field: 'purchaseDate',
      title: '采购日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      formatter: ({ cellValue }) =>
        DEVICE_STATUS_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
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
      fieldName: 'deviceCode',
      label: '设备编码',
      component: 'Input',
      componentProps: { placeholder: '请输入设备编码' },
      rules: 'required',
    },
    {
      fieldName: 'deviceName',
      label: '设备名称',
      component: 'Input',
      componentProps: { placeholder: '请输入设备名称' },
      rules: 'required',
    },
    {
      fieldName: 'deviceType',
      label: '设备类型',
      component: 'Input',
      componentProps: { placeholder: '请输入设备类型' },
    },
    {
      fieldName: 'manufacturer',
      label: '制造商',
      component: 'Input',
      componentProps: { placeholder: '请输入制造商' },
    },
    {
      fieldName: 'purchaseDate',
      label: '采购日期',
      component: 'DatePicker',
      componentProps: {
        placeholder: '选择日期',
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        class: 'w-full',
      },
    },
    {
      fieldName: 'location',
      label: '存放位置',
      component: 'Input',
      componentProps: { placeholder: '请输入存放位置' },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        options: DEVICE_STATUS_OPTIONS,
        placeholder: '请选择状态',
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

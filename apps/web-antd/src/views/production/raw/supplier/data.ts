import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const QUALIFICATION_STATUS_OPTIONS = [
  { label: '待评定', value: 0 },
  { label: '合格', value: 1 },
  { label: '不合格', value: 2 },
];

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'companyName',
      label: '公司名称',
      component: 'Input',
      componentProps: { placeholder: '请输入公司名称', allowClear: true },
    },
    {
      fieldName: 'qualificationStatus',
      label: '资质状态',
      component: 'Select',
      componentProps: {
        options: QUALIFICATION_STATUS_OPTIONS,
        placeholder: '请选择资质状态',
        allowClear: true,
      },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'companyName', title: '公司名称', minWidth: 200, fixed: 'left' },
    { field: 'contactPerson', title: '联系人', width: 120 },
    { field: 'contactPhone', title: '联系电话', width: 150 },
    { field: 'address', title: '地址', minWidth: 200 },
    {
      field: 'qualificationStatus',
      title: '资质状态',
      width: 110,
      formatter: ({ cellValue }) =>
        QUALIFICATION_STATUS_OPTIONS.find((o) => o.value === cellValue)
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
      fieldName: 'companyName',
      label: '公司名称',
      component: 'Input',
      componentProps: { placeholder: '请输入公司名称' },
      rules: 'required',
    },
    {
      fieldName: 'contactPerson',
      label: '联系人',
      component: 'Input',
      componentProps: { placeholder: '请输入联系人' },
    },
    {
      fieldName: 'contactPhone',
      label: '联系电话',
      component: 'Input',
      componentProps: { placeholder: '请输入联系电话' },
    },
    {
      fieldName: 'address',
      label: '公司地址',
      component: 'Input',
      componentProps: { placeholder: '请输入公司地址' },
      formItemClass: 'col-span-2',
    },
    {
      fieldName: 'qualificationStatus',
      label: '资质状态',
      component: 'Select',
      componentProps: {
        options: QUALIFICATION_STATUS_OPTIONS,
        placeholder: '请选择资质状态',
        class: 'w-full',
      },
    },
  ];
}

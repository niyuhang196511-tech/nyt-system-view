import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getClassificationList } from '#/api/production/raw-material';

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'materialName',
      label: '原材料名称',
      component: 'Input',
      componentProps: { placeholder: '请输入原材料名称', allowClear: true },
    },
    {
      fieldName: 'classificationId',
      label: '分类',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择分类',
        allowClear: true,
        api: getClassificationList,
        fieldNames: { label: 'name', value: 'id' },
      },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'checkbox', width: 50, fixed: 'left' },
    {
      field: 'materialCode',
      title: '原材料编码',
      width: 160,
      fixed: 'left',
    },
    { field: 'materialName', title: '原材料名称', minWidth: 180 },
    { field: 'classificationName', title: '分类', width: 130 },
    { field: 'unit', title: '单位', width: 80 },
    { field: 'spec', title: '规格', minWidth: 150 },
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
      fieldName: 'materialCode',
      label: '原材料编码',
      component: 'Input',
      componentProps: { placeholder: '请输入原材料编码' },
      rules: 'required',
    },
    {
      fieldName: 'materialName',
      label: '原材料名称',
      component: 'Input',
      componentProps: { placeholder: '请输入原材料名称' },
      rules: 'required',
    },
    {
      fieldName: 'classificationId',
      label: '分类',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择分类',
        allowClear: true,
        api: getClassificationList,
        fieldNames: { label: 'name', value: 'id' },
        class: 'w-full',
      },
    },
    {
      fieldName: 'unit',
      label: '单位',
      component: 'Input',
      componentProps: { placeholder: '请输入单位' },
      rules: 'required',
    },
    {
      fieldName: 'spec',
      label: '规格',
      component: 'Input',
      componentProps: { placeholder: '请输入规格' },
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

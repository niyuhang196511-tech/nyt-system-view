import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'productId',
      label: '产品ID',
      component: 'Input',
      componentProps: { placeholder: '请输入产品ID', allowClear: true },
    },
    {
      fieldName: 'modelId',
      label: '型号ID',
      component: 'Input',
      componentProps: { placeholder: '请输入型号ID', allowClear: true },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'seq', title: '序号', width: 60, fixed: 'left' },
    { field: 'materialName', title: '原材料名称', minWidth: 180 },
    { field: 'quantity', title: '用量', width: 100 },
    { field: 'unit', title: '单位', width: 80 },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

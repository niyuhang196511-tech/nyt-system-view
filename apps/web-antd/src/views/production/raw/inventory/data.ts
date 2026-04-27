import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'materialName',
      label: '原材料名称',
      component: 'Input',
      componentProps: { placeholder: '请输入原材料名称', allowClear: true },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { field: 'materialCode', title: '原材料编码', width: 160, fixed: 'left' },
    { field: 'materialName', title: '原材料名称', minWidth: 180 },
    { field: 'classificationName', title: '分类', width: 130 },
    { field: 'unit', title: '单位', width: 80 },
    {
      field: 'stockQuantity',
      title: '库存数量',
      width: 120,
      formatter: 'formatNumber',
    },
    { field: 'safetyStock', title: '安全库存', width: 120 },
    { field: 'warehouseLocation', title: '仓库位置', minWidth: 150 },
    {
      field: 'updateTime',
      title: '更新时间',
      width: 180,
      formatter: 'formatDateTime',
    },
  ];
}

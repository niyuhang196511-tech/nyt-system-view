import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'seq', title: '序号', width: 60, fixed: 'left' },
    { field: 'stepOrder', title: '步骤序号', width: 100 },
    { field: 'stepName', title: '步骤名称', minWidth: 180 },
    { field: 'description', title: '步骤描述', minWidth: 200 },
    { field: 'duration', title: '时长(分)', width: 110 },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

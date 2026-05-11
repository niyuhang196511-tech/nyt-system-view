import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { InventoryApi } from '#/api/inventory/inventory';

/** 批次列表列配置 */
export function useGridColumns(): VxeTableGridOptions<InventoryApi.Inventory>['columns'] {
  return [
    { type: 'seq', width: 50, fixed: 'left' },
    {
      field: 'batchNumber',
      title: '批次号',
      minWidth: 150,
      showOverflow: 'tooltip',
      formatter: ({ row }) => row.batchNumber || row.batchNo || '-',
    },
    {
      field: 'quantity',
      title: '库存数量',
      minWidth: 120,
      align: 'center',
    },
    {
      field: 'productionDate',
      title: '生产日期',
      minWidth: 140,
      formatter: 'formatDate',
    },
    {
      field: 'expiryDate',
      title: '失效日期',
      minWidth: 140,
      formatter: 'formatDate',
    },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

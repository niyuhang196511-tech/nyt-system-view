import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'modelId',
      label: '型号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入型号ID',
        allowClear: true,
      },
    },
    {
      fieldName: 'batchNo',
      label: '批号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入批号',
        allowClear: true,
      },
    },
  ];
}

/** 库存列表的字段 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'productName',
      title: '产品名称',
      minWidth: 180,
    },
    {
      field: 'modelName',
      title: '型号名称',
      minWidth: 160,
    },
    {
      field: 'batchNo',
      title: '批号',
      minWidth: 140,
    },
    {
      field: 'quantity',
      title: '库存数量',
      minWidth: 100,
      align: 'right',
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
      field: 'registrationNo',
      title: '注册证号',
      minWidth: 180,
    },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

/** 操作记录列表的字段 */
export function useOperationColumns(): VxeTableGridOptions['columns'] {
  const OPERATION_TYPE_MAP: Record<number, string> = {
    1: '采购入库',
    2: '销货出库',
    3: '采购退货',
    4: '销售退货',
  };

  return [
    {
      field: 'operationType',
      title: '操作类型',
      minWidth: 120,
      formatter: ({ cellValue }) =>
        OPERATION_TYPE_MAP[cellValue as number] ?? String(cellValue),
    },
    {
      field: 'quantity',
      title: '数量',
      minWidth: 100,
      align: 'right',
    },
    {
      field: 'partnerName',
      title: '供应商/客户',
      minWidth: 160,
    },
    {
      field: 'operationTime',
      title: '操作时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
  ];
}

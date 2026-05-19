import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getProductModelList } from '#/api/product/model';

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'modelId',
      label: '型号',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请输入型号ID',
        allowClear: true,
        showSearch: true,
        api: getProductModelList,
        fieldNames: { label: 'modelName', value: 'id' },
        optionFilterProp: 'modelName',
      },
    },
    // {
    //   fieldName: 'batchNumber',
    //   label: '批号',
    //   component: 'Input',
    //   componentProps: {
    //     placeholder: '请输入批号',
    //     allowClear: true,
    //   },
    // },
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
    // {
    //   field: 'batchNumber',
    //   title: '批号',
    //   minWidth: 140,
    // },
    {
      field: 'quantity',
      title: '库存数量',
      minWidth: 100,
    },
  ];
}

/** 操作记录列表的字段 */
export function useOperationColumns(): VxeTableGridOptions['columns'] {
  const OPERATION_TYPE_MAP: Record<number, string> = {
    1: '采购入库',
    2: '采购退货',
    3: '销货出库',
    4: '销售退货',
    5: '销货取消审核入库',
    6: '采购入库取消审核出库',
    7: '采购退货取消审核',
    8: '销售退货取消审核',
  };
  const ORDER_TYPE_MAP: Record<number, string> = {
    1: '采购入库单',
    2: '采购退货单',
    3: '销货单',
    4: '销售退货单',
  };

  return [
    {
      field: 'operationType',
      title: '操作类型',
      minWidth: 120,
      formatter: ({ cellValue }) =>
        OPERATION_TYPE_MAP[cellValue as number] ?? String(cellValue ?? '-'),
    },
    {
      field: 'quantity',
      title: '数量',
      minWidth: 100,
      align: 'center',
    },
    {
      field: 'partnerName',
      title: '供应商/客户',
      minWidth: 160,
    },
    {
      field: 'orderType',
      title: '单据类型',
      minWidth: 120,
      formatter: ({ cellValue, row }) =>
        (row as { orderTypeName?: string }).orderTypeName ??
        ORDER_TYPE_MAP[cellValue as number] ??
        String(cellValue ?? '-'),
    },
    {
      field: 'orderId',
      title: '单据ID',
      minWidth: 120,
    },
    {
      field: 'operationTime',
      title: '操作时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
  ];
}

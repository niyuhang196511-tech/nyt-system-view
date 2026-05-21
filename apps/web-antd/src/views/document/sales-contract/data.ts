import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const salesContractStatusOptions = [
  { color: 'success', label: '成功', value: 10 },
  { color: 'error', label: '失败', value: 20 },
];

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'salesOrderNo',
      label: '销售订单号',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入销售订单号',
      },
    },
    {
      fieldName: 'customerName',
      label: '客户名称',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入客户名称',
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: salesContractStatusOptions,
        placeholder: '请选择状态',
      },
    },
  ];
}

/** 销售合同记录列表字段 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'salesOrderNo',
      title: '销售订单号',
      minWidth: 170,
    },
    {
      field: 'customerName',
      title: '客户名称',
      minWidth: 220,
    },
    {
      field: 'outputFormat',
      title: '输出格式',
      width: 100,
      align: 'center',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      slots: { default: 'status' },
    },
    {
      field: 'fileName',
      title: '文件名',
      minWidth: 240,
    },
    {
      field: 'createTime',
      title: '生成时间',
      minWidth: 180,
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

export function getStatusMeta(status?: number) {
  return (
    salesContractStatusOptions.find((item) => item.value === status) ??
    salesContractStatusOptions[1]!
  );
}

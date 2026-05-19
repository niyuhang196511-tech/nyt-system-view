import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getCooperationList } from '#/api/company/cooperation';
import {
  AUDIT_STATUS_OPTIONS,
  getOptionLabel,
  STATUS_TAG_COLORS,
} from '#/views/sales/common/constants';
import { centerColumns } from '#/views/sales/common/table';

export const SALES_RETURN_TYPE = {
  SALES_DELIVERY: 1,
  PURCHASE_RETURN: 2,
} as const;

const RETURN_TYPE_OPTIONS = [
  { label: '销货单退货', value: SALES_RETURN_TYPE.SALES_DELIVERY },
  { label: '采购退货单退货', value: SALES_RETURN_TYPE.PURCHASE_RETURN },
];

/** 获取合作公司列表 (供客户下拉) */

/** 列表搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'orderNo',
      label: '单据编号',
      component: 'Input',
      componentProps: { placeholder: '请输入单据编号', allowClear: true },
    },
    {
      fieldName: 'modelName',
      label: '型号',
      component: 'Input',
      componentProps: { placeholder: '请输入型号', allowClear: true },
    },
    {
      fieldName: 'customerId',
      label: '客户',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择客户',
        allowClear: true,
        showSearch: true,
        api: getCooperationList,
        fieldNames: {
          label: 'cooperationCompanyName',
          value: 'cooperationCompanyId',
        },
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'Select',
      componentProps: {
        options: AUDIT_STATUS_OPTIONS,
        placeholder: '请选择状态',
        allowClear: true,
      },
    },
  ];
}

/** 列表表格列 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return centerColumns([
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'orderNo', title: '单据编号', width: 180, fixed: 'left' },
    { field: 'customerName', title: '客户', minWidth: 150 },
    {
      field: 'returnType',
      title: '来源类型',
      width: 130,
      formatter: ({ cellValue }) =>
        RETURN_TYPE_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
    },
    { field: 'sourceOrderNumber', title: '来源单据', minWidth: 180 },
    {
      field: 'orderDate',
      title: '退货日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'totalAmount',
      title: '退货金额',
      width: 120,
      formatter: 'formatAmount2',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      slots: { default: 'status' },
    },
    {
      title: '操作',
      width: 220,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

export function getStatusTag(value?: number) {
  return {
    color: STATUS_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(AUDIT_STATUS_OPTIONS, value),
  };
}

/** 弹窗表单字段 */
export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'orderNo',
      label: '单据编号',
      component: 'Input',
      componentProps: { placeholder: '系统自动生成', disabled: true },
    },
    {
      fieldName: 'orderDate',
      label: '退货日期',
      component: 'DatePicker',
      componentProps: {
        placeholder: '选择日期',
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        class: 'w-full',
      },
      rules: 'required',
    },
    {
      fieldName: 'returnType',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'sourceOrderId',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'sourceOrderNumber',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'sourceOrderDate',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'customerId',
      label: '客户',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择客户',
        allowClear: true,
        showSearch: true,
        api: getCooperationList,
        fieldNames: {
          label: 'cooperationCompanyName',
          value: 'cooperationCompanyId',
        },
      },
      rules: 'required',
      dependencies: {
        triggerFields: ['customerId'],
        componentProps: () => ({ disabled: true }),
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
      formItemClass: 'md:col-span-3',
    },
    {
      fieldName: 'lines',
      label: '退货明细',
      component: 'Input',
      formItemClass: 'md:col-span-3',
    },
    {
      fieldName: 'totalAmount',
      label: '退货金额',
      component: 'InputNumber',
      componentProps: {
        precision: 2,
        disabled: true,
        class: 'w-full',
      },
    },
  ];
}

/** 明细表格列 */
export function useFormItemColumns(): VxeTableGridOptions['columns'] {
  return centerColumns([
    { type: 'seq', title: '序号', width: 50, fixed: 'left' },
    {
      field: 'productName',
      title: '产品名称',
      minWidth: 150,
      slots: { default: 'productName' },
    },
    {
      field: 'modelId',
      title: '产品型号',
      minWidth: 150,
      slots: { default: 'modelId' },
    },
    {
      field: 'batchNo',
      title: '批次号',
      width: 130,
      slots: { default: 'batchNo' },
    },
    {
      field: 'quantity',
      title: '数量',
      width: 100,
      slots: { default: 'quantity' },
    },
    {
      field: 'unit',
      title: '单位',
      width: 90,
      slots: { default: 'unit' },
    },
    {
      field: 'unitPrice',
      title: '单价',
      width: 120,
      slots: { default: 'unitPrice' },
    },
    {
      field: 'totalPrice',
      title: '总价',
      width: 120,
      formatter: 'formatAmount2',
    },
    {
      field: 'remark',
      title: '备注',
      minWidth: 120,
      slots: { default: 'remark' },
    },
    {
      title: '操作',
      width: 70,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

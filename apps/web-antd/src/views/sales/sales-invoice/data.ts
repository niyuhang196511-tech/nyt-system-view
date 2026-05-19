import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getCooperationList } from '#/api/company/cooperation';
import {
  AUDIT_STATUS_OPTIONS,
  getOptionLabel,
  INVOICE_RED_STATUS_OPTIONS,
  INVOICE_TYPE_OPTIONS,
  INVOICE_TYPE_TAG_COLORS,
  PROGRESS_STATUS_TAG_COLORS,
  STATUS_TAG_COLORS,
} from '#/views/sales/common/constants';
import { centerColumns } from '#/views/sales/common/table';

/** 列表搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'orderNo',
      label: '发票编号',
      component: 'Input',
      componentProps: { placeholder: '请输入发票编号', allowClear: true },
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
    {
      fieldName: 'redStatus',
      label: '冲红状态',
      component: 'Select',
      componentProps: {
        options: INVOICE_RED_STATUS_OPTIONS,
        placeholder: '请选择冲红状态',
        allowClear: true,
      },
    },
  ];
}

/** 列表表格列 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return centerColumns([
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'orderNo', title: '发票编号', width: 180, fixed: 'left' },
    { field: 'customerName', title: '客户', minWidth: 150 },
    {
      field: 'orderDate',
      title: '开票日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'invoiceType',
      title: '开票类型',
      width: 100,
      slots: { default: 'invoiceType' },
    },
    {
      field: 'totalAmount',
      title: '发票金额',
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
      field: 'redStatus',
      title: '冲红状态',
      width: 100,
      slots: { default: 'redStatus' },
    },
    {
      title: '操作',
      width: 220,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

export function getInvoiceTypeTag(value?: number) {
  return {
    color: INVOICE_TYPE_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(INVOICE_TYPE_OPTIONS, value),
  };
}

export function getInvoiceStatusTag(value?: number) {
  return {
    color: STATUS_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(AUDIT_STATUS_OPTIONS, value),
  };
}

export function getInvoiceRedStatusTag(value?: number) {
  return {
    color: PROGRESS_STATUS_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(INVOICE_RED_STATUS_OPTIONS, value),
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
      label: '发票编号',
      component: 'Input',
      componentProps: { placeholder: '系统自动生成', disabled: true },
    },
    {
      fieldName: 'orderDate',
      label: '开票日期',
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
      fieldName: 'customerId',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'customerName',
      label: '客户',
      component: 'Input',
      componentProps: {
        disabled: true,
        placeholder: '选择销货单后自动带入',
      },
      rules: 'required',
    },
    {
      fieldName: 'invoiceType',
      label: '开票类型',
      component: 'Select',
      componentProps: {
        options: INVOICE_TYPE_OPTIONS,
        placeholder: '请选择开票类型',
        class: 'w-full',
      },
      rules: 'required',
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
      label: '开票明细',
      component: 'Input',
      formItemClass: 'md:col-span-3',
    },
    {
      fieldName: 'totalAmount',
      label: '发票金额',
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
      field: 'deliveryOrderNumber',
      title: '销货单号',
      minWidth: 160,
      slots: { default: 'deliveryOrderNumber' },
    },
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
      field: 'quantity',
      title: '开票数量',
      width: 100,
      slots: { default: 'quantity' },
    },
    {
      field: 'availableQuantity',
      title: '可开票数量',
      width: 110,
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
      minWidth: 160,
      slots: { default: 'remark' },
    },
    {
      field: 'isVoided',
      title: '冲红状态',
      width: 100,
      slots: { default: 'voidStatus' },
    },
    {
      title: '操作',
      width: 70,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

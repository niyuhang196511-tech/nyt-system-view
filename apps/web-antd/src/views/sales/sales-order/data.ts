import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { CompanyCooperationApi } from '#/api/company/cooperation';

import { requestClient } from '#/api/request';

export function getCooperationList() {
  return requestClient
    .get<{
      list: CompanyCooperationApi.Cooperation[];
    }>('/company/cooperation/page', {
      params: { pageNo: 1, pageSize: 999, status: 1 },
    })
    .then((res) => res.list ?? []);
}

export const PAYMENT_METHOD_OPTIONS = [
  { label: '先货后款', value: 0 },
  { label: '先款后货', value: 1 },
];

export const INVOICE_TYPE_OPTIONS = [
  { label: '专票', value: 0 },
  { label: '普票', value: 1 },
];

export const STATUS_OPTIONS = [
  { label: '待审核', value: 0 },
  { label: '审核通过', value: 1 },
];

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'orderNo',
      label: '订单编号',
      component: 'Input',
      componentProps: { placeholder: '请输入订单编号', allowClear: true },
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
        options: STATUS_OPTIONS,
        placeholder: '请选择状态',
        allowClear: true,
      },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'orderNo', title: '订单编号', width: 180, fixed: 'left' },
    { field: 'customerName', title: '客户', minWidth: 150 },
    {
      field: 'orderDate',
      title: '订单日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'paymentMethod',
      title: '付款方式',
      width: 110,
      formatter: ({ cellValue }) =>
        PAYMENT_METHOD_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
    },
    {
      field: 'invoiceType',
      title: '开票类型',
      width: 100,
      formatter: ({ cellValue }) =>
        INVOICE_TYPE_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
    },
    {
      field: 'totalAmount',
      title: '订单总价',
      width: 120,
      formatter: 'formatAmount2',
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      formatter: ({ cellValue }) =>
        STATUS_OPTIONS.find((o) => o.value === cellValue)?.label ?? '-',
    },
    {
      title: '操作',
      width: 220,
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
      fieldName: 'orderNo',
      label: '订单编号',
      component: 'Input',
      componentProps: { placeholder: '系统自动生成', disabled: true },
    },
    {
      fieldName: 'orderDate',
      label: '订单日期',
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
    },
    {
      fieldName: 'paymentMethod',
      label: '付款方式',
      component: 'Select',
      componentProps: {
        options: PAYMENT_METHOD_OPTIONS,
        placeholder: '请选择付款方式',
        class: 'w-full',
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
      formItemClass: 'col-span-3',
    },
    {
      fieldName: 'lines',
      label: '销售明细',
      component: 'Input',
      formItemClass: 'col-span-3',
    },
    {
      fieldName: 'totalAmount',
      label: '订单总价',
      component: 'InputNumber',
      componentProps: {
        precision: 2,
        disabled: true,
        class: 'w-full',
      },
    },
  ];
}

export function useFormItemColumns(): VxeTableGridOptions['columns'] {
  return [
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
      field: 'quantity',
      title: '数量',
      width: 100,
      slots: { default: 'quantity' },
    },
    {
      field: 'unit',
      title: '单位',
      width: 80,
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
      field: 'currentStock',
      title: '现存量',
      width: 100,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      title: '操作',
      width: 70,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

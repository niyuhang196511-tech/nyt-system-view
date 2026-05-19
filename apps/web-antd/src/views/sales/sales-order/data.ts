import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getCooperationList } from '#/api/company/cooperation';
import {
  AUDIT_STATUS_OPTIONS,
  getOptionLabel,
  INVOICE_TYPE_OPTIONS,
  INVOICE_TYPE_TAG_COLORS,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_METHOD_TAG_COLORS,
  STATUS_TAG_COLORS,
} from '#/views/sales/common/constants';
import { centerColumns } from '#/views/sales/common/table';

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'orderNo',
      label: '订单编号',
      component: 'Input',
      componentProps: { placeholder: '请输入订单编号', allowClear: true },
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

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return centerColumns([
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
      slots: { default: 'paymentMethod' },
    },
    {
      field: 'invoiceType',
      title: '开票类型',
      width: 100,
      slots: { default: 'invoiceType' },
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

export function getPaymentMethodTag(value?: number) {
  return {
    color: PAYMENT_METHOD_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(PAYMENT_METHOD_OPTIONS, value),
  };
}

export function getInvoiceTypeTag(value?: number) {
  return {
    color: INVOICE_TYPE_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(INVOICE_TYPE_OPTIONS, value),
  };
}

export function getStatusTag(value?: number) {
  return {
    color: STATUS_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(AUDIT_STATUS_OPTIONS, value),
  };
}

export function useFormSchema(formType = 'create'): VbenFormSchema[] {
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
      fieldName: 'sourcePurchaseOrderId',
      component: 'Input',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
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
        triggerFields: ['sourcePurchaseOrderId'],
        disabled: (formModel) => {
          return formType === 'detail' || !!formModel.sourcePurchaseOrderId;
        },
      },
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
      formItemClass: 'md:col-span-3',
    },
    {
      fieldName: 'linesSlot',
      label: '销售明细',
      component: 'Input',
      componentProps: { class: 'hidden' },
      formItemClass: 'md:col-span-3',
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
  return centerColumns([
    { type: 'seq', title: '序号', width: 50, fixed: 'left' },
    {
      field: 'productName',
      title: '产品名称',
      width: 180,
      slots: { default: 'productName' },
    },
    {
      field: 'modelId',
      title: '产品型号',
      width: 260,
      slots: { default: 'modelId' },
    },
    {
      field: 'modelCode',
      title: '型号唯一码',
      width: 160,
      slots: { default: 'modelCode' },
    },
    {
      field: 'quantity',
      title: '数量',
      width: 120,
      slots: { default: 'quantity' },
    },
    {
      field: 'unit',
      title: '单位',
      width: 110,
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
      width: 130,
      formatter: ({ cellValue }) => cellValue ?? '-',
    },
    {
      field: 'sourceFlag',
      title: '来源',
      width: 110,
      slots: { default: 'sourceFlag' },
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

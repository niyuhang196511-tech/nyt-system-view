import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getCooperationList } from '#/api/company/cooperation';
import {
  AUDIT_STATUS_OPTIONS,
  INVOICE_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  PROGRESS_STATUS_TAG_COLORS,
  RETURN_STATUS_OPTIONS,
  getOptionLabel,
  PREVIEW_TAG_COLORS,
  STATUS_TAG_COLORS,
} from '#/views/sales/common/constants';
import { centerColumns } from '#/views/sales/common/table';

export const PAYMENT_STATUS_TAG_COLORS: Record<number, string> = {
  0: 'warning',
  1: 'success',
};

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
    {
      fieldName: 'paymentStatus',
      label: '付款状态',
      component: 'Select',
      componentProps: {
        options: PAYMENT_STATUS_OPTIONS,
        placeholder: '请选择付款状态',
        allowClear: true,
      },
    },
    {
      fieldName: 'invoiceStatus',
      label: '开票状态',
      component: 'Select',
      componentProps: {
        options: INVOICE_STATUS_OPTIONS,
        placeholder: '请选择开票状态',
        allowClear: true,
      },
    },
  ];
}

export function useGridColumns(): VxeTableGridOptions['columns'] {
  return centerColumns([
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'orderNo', title: '单据编号', width: 180, fixed: 'left' },
    { field: 'customerName', title: '客户', minWidth: 150 },
    {
      field: 'orderDate',
      title: '发货日期',
      width: 120,
      formatter: 'formatDate',
    },
    {
      field: 'totalAmount',
      title: '总金额',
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
      field: 'paymentStatus',
      title: '付款状态',
      width: 100,
      slots: { default: 'paymentStatus' },
    },
    {
      field: 'invoiceStatus',
      title: '开票状态',
      width: 100,
      slots: { default: 'invoiceStatus' },
    },
    {
      field: 'returnStatus',
      title: '退货状态',
      width: 100,
      slots: { default: 'returnStatus' },
    },
    {
      field: 'deliveryNotePreviewed',
      title: '随货单预览',
      width: 120,
      slots: { default: 'deliveryNotePreviewed' },
    },
    {
      title: '操作',
      width: 260,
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

export function getPaymentStatusTag(value?: number) {
  return {
    color: PAYMENT_STATUS_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(PAYMENT_STATUS_OPTIONS, value),
  };
}

export function getInvoiceStatusTag(value?: number) {
  return {
    color: PROGRESS_STATUS_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(INVOICE_STATUS_OPTIONS, value),
  };
}

export function getReturnStatusTag(value?: number) {
  return {
    color: PROGRESS_STATUS_TAG_COLORS[value ?? -1] ?? 'default',
    label: getOptionLabel(RETURN_STATUS_OPTIONS, value),
  };
}

export function getPreviewTag(value?: boolean) {
  return {
    color: value
      ? PREVIEW_TAG_COLORS.previewed
      : PREVIEW_TAG_COLORS.unpreviewed,
    label: value ? '已预览' : '未预览',
  };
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
      label: '单据编号',
      component: 'Input',
      componentProps: { placeholder: '系统自动生成', disabled: true },
    },
    {
      fieldName: 'orderDate',
      label: '发货日期',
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
      rules: 'required',
      dependencies: { triggerFields: [''], show: () => false },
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
      label: '销货明细',
      component: 'Input',
      formItemClass: 'md:col-span-3',
    },
    {
      fieldName: 'totalAmount',
      label: '总金额',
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
      field: 'sourceSalesOrderNumber',
      title: '来源销售订单',
      width: 170,
      slots: { default: 'sourceSalesOrderNumber' },
    },
    {
      field: 'productName',
      title: '产品名称',
      width: 180,
      slots: { default: 'productName' },
    },
    {
      field: 'modelId',
      title: '产品型号',
      width: 220,
      slots: { default: 'modelId' },
    },
    {
      field: 'batchNo',
      title: '批次号',
      width: 180,
      slots: { default: 'batchNo' },
    },
    {
      field: 'availableQuantity',
      title: '来源订单剩余基本数量',
      width: 170,
      slots: { default: 'availableQuantity' },
    },
    {
      field: 'outQty',
      title: '出货数量',
      width: 120,
      slots: { default: 'outQty' },
    },
    {
      field: 'unitPrice',
      title: '单价',
      width: 130,
      slots: { default: 'unitPrice' },
    },
    {
      field: 'unit',
      title: '单位',
      width: 110,
      slots: { default: 'unit' },
    },
    {
      field: 'productionDate',
      title: '生产日期',
      width: 120,
      slots: { default: 'productionDate' },
    },
    {
      field: 'expiryDate',
      title: '有效期至',
      width: 120,
      slots: { default: 'expiryDate' },
    },
    {
      field: 'manufacturerName',
      title: '生产厂商',
      width: 180,
      slots: { default: 'manufacturerName' },
    },
    {
      field: 'registrationNo',
      title: '注册证号',
      width: 130,
      slots: { default: 'registrationNo' },
    },
    {
      field: 'registrationExpiryDate',
      title: '注册证有效期',
      width: 130,
      slots: { default: 'registrationExpiryDate' },
    },
    {
      field: 'qtyMatch',
      title: '数量符合',
      width: 220,
      slots: { default: 'qtyMatch' },
    },
    {
      field: 'packagingMatch',
      title: '包装符合',
      width: 220,
      slots: { default: 'packagingMatch' },
    },
    {
      field: 'expiryMatch',
      title: '效期符合',
      width: 220,
      slots: { default: 'expiryMatch' },
    },
    {
      field: 'transportMatch',
      title: '运输符合',
      width: 220,
      slots: { default: 'transportMatch' },
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

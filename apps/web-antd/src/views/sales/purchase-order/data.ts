import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getCooperationList } from '#/api/company/cooperation';
import {
  AUDIT_STATUS_OPTIONS,
  getOptionLabel,
  INVOICE_TYPE_TAG_COLORS,
  INVOICE_TYPE_OPTIONS,
  PAYMENT_METHOD_TAG_COLORS,
  PAYMENT_METHOD_OPTIONS,
  STATUS_TAG_COLORS,
} from '#/views/sales/common/constants';
import { centerColumns } from '#/views/sales/common/table';

/** 列表搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'orderNumber',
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
      fieldName: 'supplierId',
      label: '采购商',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择采购商',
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
    { field: 'orderNumber', title: '订单编号', minWidth: 180, fixed: 'left' },
    { field: 'supplierName', title: '采购商', minWidth: 150 },
    {
      field: 'orderDate',
      title: '订单日期',
      minWidth: 120,
      formatter: 'formatDate',
    },
    {
      field: 'paymentMethod',
      title: '付款方式',
      minWidth: 120,
      slots: { default: 'paymentMethod' },
    },
    {
      field: 'invoiceType',
      title: '开票类型',
      minWidth: 110,
      slots: { default: 'invoiceType' },
    },
    {
      field: 'totalAmount',
      title: '订单总价',
      minWidth: 130,
      formatter: 'formatAmount2',
    },
    {
      field: 'status',
      title: '状态',
      minWidth: 100,
      slots: { default: 'status' },
    },
    {
      title: '操作',
      minWidth: 220,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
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
      fieldName: 'orderNumber',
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
      dependencies: {
        triggerFields: ['id'],
        disabled: (formModel) => {
          return !!formModel.id;
        }, // 只有编辑时才显示订单编号
      },
    },
    {
      fieldName: 'supplierId',
      label: '采购商',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择采购商',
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
        triggerFields: ['id'],
        disabled: (formModel) => {
          return !!formModel.id;
        }, // 只有编辑时才显示订单编号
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
      fieldName: 'lines',
      label: '采购明细',
      component: 'Input',
      formItemClass: 'md:col-span-3',
    },
    {
      fieldName: 'totalAmount',
      label: '订单总价',
      component: 'InputNumber',
      componentProps: {
        placeholder: '订单总价',
        precision: 2,
        disabled: true,
        class: 'w-full',
      },
    },
  ];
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

/** 明细表格列 */
export function useFormItemColumns(): VxeTableGridOptions['columns'] {
  return centerColumns([
    { type: 'seq', title: '序号', width: 60, fixed: 'left' },
    {
      field: 'productName',
      title: '产品名称',
      minWidth: 180,
      slots: { default: 'productName' },
    },
    {
      field: 'modelId',
      title: '产品型号',
      minWidth: 320,
      slots: { default: 'modelId' },
    },
    {
      field: 'modelCode',
      title: '型号唯一码',
      minWidth: 180,
      slots: { default: 'modelCode' },
    },
    {
      field: 'quantity',
      title: '数量',
      minWidth: 130,
      slots: { default: 'quantity' },
    },
    {
      field: 'unit',
      title: '单位',
      minWidth: 130,
      slots: { default: 'unit' },
    },
    {
      field: 'unitPrice',
      title: '单价',
      minWidth: 140,
      slots: { default: 'unitPrice' },
    },
    {
      field: 'totalPrice',
      title: '总价',
      minWidth: 140,
      formatter: 'formatAmount2',
    },
    {
      field: 'processedQuantity',
      title: '已处理数量',
      minWidth: 130,
      formatter: ({ cellValue }) => cellValue ?? 0,
    },
    {
      field: 'remainingQuantity',
      title: '剩余数量',
      minWidth: 120,
      formatter: ({ cellValue }) => cellValue ?? 0,
    },
    {
      field: 'processedStatus',
      title: '处理状态',
      minWidth: 120,
      formatter: ({ cellValue }) => {
        if (cellValue === 2) return '全部处理';
        if (cellValue === 1) return '部分处理';
        return '未处理';
      },
    },
    {
      title: '操作',
      minWidth: 120,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

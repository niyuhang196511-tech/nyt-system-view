import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getCooperationList } from '#/api/company/cooperation';
import { centerColumns } from '#/views/sales/common/table';

import {
  STATUS_OPTIONS,
} from '#/views/sales/common/constants';



export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'orderNo',
      label: '单据编号',
      component: 'Input',
      componentProps: { placeholder: '请输入单据编号', allowClear: true },
    },
    {
      fieldName: 'supplierId',
      label: '供应商',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择供应商',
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
  return centerColumns([
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'orderNo', title: '单据编号', width: 180, fixed: 'left' },
    { field: 'supplierName', title: '供应商', minWidth: 150 },
    {
      field: 'orderDate',
      title: '退货日期',
      width: 120,
      formatter: 'formatDate',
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
  ]);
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
      fieldName: 'sourceInboundId',
      label: '可退入库单',
      component: 'Select',
      componentProps: {
        options: [],
        placeholder: '请先选择供应商',
        class: 'w-full',
        showSearch: true,
        allowClear: true,
      },
      dependencies: {
        triggerFields: ['supplierId'],
        show(values) {
          return !!values.supplierId;
        },
      },
    },
    {
      fieldName: 'supplierId',
      label: '供应商',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择供应商',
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
      width: 220,
      slots: { default: 'modelId' },
    },
    {
      field: 'batchNo',
      title: '批次号',
      width: 150,
      slots: { default: 'batchNo' },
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
      field: 'remark',
      title: '备注',
      width: 220,
      slots: { default: 'remark' },
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

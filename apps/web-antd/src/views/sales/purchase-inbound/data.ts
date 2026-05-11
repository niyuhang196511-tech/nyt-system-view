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

export const STATUS_OPTIONS = [
  { label: '待审核', value: 0 },
  { label: '审核通过', value: 1 },
];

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
  return [
    { type: 'checkbox', width: 50, fixed: 'left' },
    { field: 'orderNo', title: '单据编号', width: 180, fixed: 'left' },
    { field: 'supplierName', title: '供应商', minWidth: 150 },
    {
      field: 'orderDate',
      title: '入库日期',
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
      label: '单据编号',
      component: 'Input',
      componentProps: { placeholder: '系统自动生成', disabled: true },
    },
    {
      fieldName: 'orderDate',
      label: '入库日期',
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
      formItemClass: 'col-span-3',
    },
    {
      fieldName: 'lines',
      label: '入库明细',
      component: 'Input',
      formItemClass: 'col-span-3',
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
  return [
    { type: 'seq', title: '序号', width: 50, fixed: 'left' },
    {
      field: 'productName',
      title: '产品名称',
      minWidth: 130,
      slots: { default: 'productName' },
    },
    {
      field: 'modelId',
      title: '产品型号',
      minWidth: 130,
      slots: { default: 'modelId' },
    },
    {
      field: 'batchNo',
      title: '批次号',
      width: 120,
      slots: { default: 'batchNo' },
    },
    {
      field: 'quantity',
      title: '数量',
      width: 90,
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
      width: 100,
      slots: { default: 'unitPrice' },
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
      width: 90,
      slots: { default: 'qtyMatch' },
    },
    {
      field: 'packagingMatch',
      title: '包装符合',
      width: 90,
      slots: { default: 'packagingMatch' },
    },
    {
      field: 'expiryMatch',
      title: '效期符合',
      width: 90,
      slots: { default: 'expiryMatch' },
    },
    {
      field: 'transportMatch',
      title: '运输符合',
      width: 90,
      slots: { default: 'transportMatch' },
    },
    {
      field: 'factoryInspectionReport',
      title: '出厂检验报告',
      width: 120,
      slots: { default: 'factoryInspectionReport' },
    },
    {
      field: 'customsDeclaration',
      title: '报关单',
      width: 100,
      slots: { default: 'customsDeclaration' },
    },
    {
      field: 'commodityInspectionReport',
      title: '商检报告',
      width: 100,
      slots: { default: 'commodityInspectionReport' },
    },
    {
      field: 'disinfectionCertificate',
      title: '消杀证明',
      width: 100,
      slots: { default: 'disinfectionCertificate' },
    },
    {
      title: '操作',
      width: 70,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

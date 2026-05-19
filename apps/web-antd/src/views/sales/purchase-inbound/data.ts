import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getCooperationList } from '#/api/company/cooperation';
import { centerColumns } from '#/views/sales/common/table';

import {
  AUDIT_STATUS_OPTIONS,
  getOptionLabel,
  STATUS_TAG_COLORS,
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
      fieldName: 'modelName',
      label: '型号',
      component: 'Input',
      componentProps: { placeholder: '请输入型号', allowClear: true },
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
      dependencies: {
        triggerFields: ['sourceSaleDeliveryId', 'saleDeliveryId'],
        disabled: (formModel) => {
          return !!(formModel.sourceSaleDeliveryId || formModel.saleDeliveryId);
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
      dependencies: {
        triggerFields: ['sourceSaleDeliveryId', 'saleDeliveryId'],
        disabled: (formModel) => {
          return !!(formModel.sourceSaleDeliveryId || formModel.saleDeliveryId);
        },
      },
    },
    {
      fieldName: 'sourceSaleDeliveryId',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'saleDeliveryId',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'sourceType',
      component: 'Input',
      defaultValue: 1,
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
      dependencies: {
        triggerFields: ['sourceSaleDeliveryId', 'saleDeliveryId'],
        disabled: (formModel) => {
          return !!(formModel.sourceSaleDeliveryId || formModel.saleDeliveryId);
        },
      },
    },
    {
      fieldName: 'lines',
      label: '入库明细',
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
      field: 'sourceSaleDeliveryOrderNumber',
      title: '来源销货单',
      width: 180,
      formatter: ({ cellValue }) => cellValue || '-',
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
      width: 150,
      slots: { default: 'batchNo' },
    },
    {
      field: 'quantity',
      title: '数量',
      width: 110,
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
      width: 130,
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
      field: 'factoryInspectionReport',
      title: '出厂检验报告',
      width: 120,
      slots: { default: 'factoryInspectionReport' },
    },
    {
      field: 'customsDeclaration',
      title: '报关单',
      width: 140,
      slots: { default: 'customsDeclaration' },
    },
    {
      field: 'commodityInspectionReport',
      title: '商检报告',
      width: 140,
      slots: { default: 'commodityInspectionReport' },
    },
    {
      field: 'disinfectionCertificate',
      title: '消杀证明',
      width: 140,
      slots: { default: 'disinfectionCertificate' },
    },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ]);
}

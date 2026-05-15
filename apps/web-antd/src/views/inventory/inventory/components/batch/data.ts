import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { InventoryApi } from '#/api/inventory/inventory';
import type { ProductModelApi } from '#/api/product/model';

import { getManufacturerList } from '#/api/product/manufacturer';
import { getProductSimpleList } from '#/api/product/product';

/** 新增/编辑/详情 表单 */
export function useFormSchema(formType: string): VbenFormSchema[] {
  const disabled = formType === 'detail';
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'productId',
      label: '关联产品',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择关联产品',
        allowClear: true,
        showSearch: true,
        api: getProductSimpleList,
        fieldNames: { label: 'productName', value: 'id' },
        disabled: true,
        optionFilterProp: 'productName',
      },
      rules: 'required',
    },
    {
      fieldName: 'manufacturerId',
      label: '供应商',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择供应商',
        allowClear: true,
        showSearch: true,
        api: getManufacturerList,
        fieldNames: { label: 'manufacturerName', value: 'id' },
        disabled,
        optionFilterProp: 'manufacturerName',
      },
      rules: 'required',
    },
    {
      fieldName: 'modelName',
      label: '型号名称',
      component: 'Input',
      componentProps: { placeholder: '请输入型号名称', disabled },
      rules: 'required',
    },
    {
      fieldName: 'modelCode',
      label: '型号编码',
      component: 'Input',
      componentProps: { placeholder: '请输入型号唯一码', disabled },
      rules: 'required',
    },
    {
      fieldName: 'specDescription',
      label: '型号规格描述',
      component: 'Input',
      componentProps: { placeholder: '请输入型号规格描述', disabled },
      rules: 'required',
    },
    {
      fieldName: 'productionAddress',
      label: '生产地址',
      component: 'Input',
      componentProps: { placeholder: '请输入生产地址', disabled },
      formItemClass: 'col-span-2',
    },
    {
      fieldName: 'isSterile',
      label: '是否无菌',
      component: 'RadioGroup',
      componentProps: {
        options: [
          { label: '是', value: 1 },
          { label: '否', value: 0 },
        ],
        disabled,
      },
      defaultValue: 1,
    },
    {
      fieldName: 'sterilizationMethod',
      label: '灭菌方式',
      component: 'Input',
      componentProps: { placeholder: '请输入灭菌方式', disabled },
      dependencies: {
        triggerFields: ['isSterile'],
        show: (values) => !!values.isSterile,
      },
    },
    {
      fieldName: 'specialStorage',
      label: '特殊储存方式',
      component: 'Input',
      componentProps: { placeholder: '请输入特殊储存方式', disabled },
    },
    {
      fieldName: 'yoyCycle',
      label: '同比周期(月)',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入同比周期',
        min: 0,
        precision: 0,
        disabled,
      },
    },
    {
      fieldName: 'procurementCycle',
      label: '采购周期(天)',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入采购周期',
        min: 0,
        precision: 0,
        disabled,
      },
    },
    {
      fieldName: 'forecastCycle',
      label: '预测周期(天)',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入预测周期',
        min: 0,
        precision: 0,
        disabled,
      },
    },
  ];
}

/** 单位列表列配置 */
export function useUnitColumns(
  disabled: boolean,
): VxeTableGridOptions<ProductModelApi.ProductModelUnit>['columns'] {
  const cols: VxeTableGridOptions<ProductModelApi.ProductModelUnit>['columns'] =
    [
      { type: 'seq', title: '序号', width: 50, dragSort: true },
      {
        field: 'unitName',
        title: '单位名称',
        minWidth: 120,
        slots: { default: 'unitName' },
      },
      {
        field: 'conversionQuantity',
        title: '换算数量',
        minWidth: 100,
        slots: { default: 'conversionQuantity' },
      },
      {
        field: 'isDefault',
        title: '默认单位',
        minWidth: 100,
        slots: { default: 'isDefault' },
      },
    ];
  if (!disabled) {
    cols.push({
      title: '操作',
      width: 80,
      fixed: 'right',
      slots: { default: 'actions' },
    });
  }
  return cols;
}

/** 批次列表列配置 */
export function useGridColumns(): VxeTableGridOptions<InventoryApi.Inventory>['columns'] {
  return [
    { type: 'seq', width: 50, fixed: 'left' },
    {
      field: 'batchNumber',
      title: '批次号',
      minWidth: 150,
      showOverflow: 'tooltip',
      formatter: ({ row }) => row.batchNumber || row.batchNo || '-',
    },
    {
      field: 'quantity',
      title: '库存数量',
      minWidth: 120,
      align: 'center',
    },
    {
      field: 'productionDate',
      title: '生产日期',
      minWidth: 140,
      formatter: 'formatDate',
    },
    {
      field: 'expiryDate',
      title: '失效日期',
      minWidth: 140,
      formatter: 'formatDate',
    },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

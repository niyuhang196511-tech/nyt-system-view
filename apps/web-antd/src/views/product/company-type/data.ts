import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductCompanyTypeApi } from '#/api/product/company-type';

import { getProductSimpleList } from '#/api/product/product';

export const productTypeOptions = [
  { color: 'processing', label: '经营类', value: 1 },
  { color: 'success', label: '自研/生产类', value: 2 },
];

/** 当前公司产品类型覆盖查询条件。 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'productId',
      label: '产品',
      component: 'ApiSelect',
      componentProps: {
        allowClear: true,
        api: getProductSimpleList,
        fieldNames: { label: 'productName', value: 'id' },
        optionFilterProp: 'productName',
        placeholder: '请选择产品',
        showSearch: true,
      },
    },
    {
      fieldName: 'productType',
      label: '当前公司产品类型',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: productTypeOptions,
        placeholder: '请选择当前公司产品类型',
      },
    },
  ];
}

/** 当前公司产品类型覆盖列表字段。 */
export function useGridColumns(): VxeTableGridOptions<ProductCompanyTypeApi.CompanyProductType>['columns'] {
  return [
    { type: 'seq', width: 50 },
    {
      field: 'companyName',
      title: '当前公司',
      minWidth: 220,
      showOverflow: 'tooltip',
    },
    {
      field: 'productName',
      title: '产品',
      minWidth: 220,
      showOverflow: 'tooltip',
    },
    {
      field: 'defaultProductType',
      title: '产品全局类型',
      width: 130,
      align: 'center',
      slots: { default: 'defaultProductType' },
    },
    {
      field: 'productType',
      title: '当前公司产品类型',
      width: 140,
      align: 'center',
      slots: { default: 'productType' },
    },
    {
      field: 'createTime',
      title: '创建时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 160,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

/** 当前公司产品类型覆盖保存表单。 */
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
      label: '产品',
      component: 'ApiSelect',
      componentProps: {
        api: getProductSimpleList,
        disabled,
        fieldNames: { label: 'productName', value: 'id' },
        optionFilterProp: 'productName',
        placeholder: '请选择产品',
        showSearch: true,
      },
      rules: 'required',
    },
    {
      fieldName: 'productType',
      label: '当前公司产品类型',
      component: 'RadioGroup',
      componentProps: {
        disabled,
        options: productTypeOptions,
      },
      rules: 'required',
    },
  ];
}

export function getProductTypeMeta(value?: number) {
  return (
    productTypeOptions.find((item) => item.value === value) ??
    productTypeOptions[0]!
  );
}

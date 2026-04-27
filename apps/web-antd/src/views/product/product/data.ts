import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductApi } from '#/api/product/product';

import { z } from '#/adapter/form';
import { getAllBusinessScope } from '#/api/system/businessscope';

type ProductCategoryOption = {
  label: string;
  value: number;
};

const productCategoryOptionCache = new Map<number, ProductCategoryOption[]>();

/** 获取产品类别选项，基于管理类别 */
async function getProductCategoryOptions(
  managementCategory?: number,
): Promise<ProductCategoryOption[]> {
  if (!managementCategory) return [];
  const cached = productCategoryOptionCache.get(managementCategory);
  if (cached) return cached;
  const scopes = await getAllBusinessScope();
  const options = (scopes || [])
    .filter((item) => item.managementCategory === managementCategory)
    .filter((item) => !!item.productCategory && item.id)
    .map((item) => ({
      label: `${item.productCategory} - ${item.description}`,
      value: item.id,
    }));
  productCategoryOptionCache.set(managementCategory, options);
  return options;
}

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
      fieldName: 'productName',
      label: '产品名称',
      help: '这里的产品名称为销售名称，并非注册证中的名称，注册证名称在注册证列表中维护',
      component: 'Input',
      componentProps: { placeholder: '请输入产品名称', disabled },
      rules: 'required',
    },
    {
      fieldName: 'productType',
      label: '产品类型',
      component: 'Select',
      componentProps: {
        options: [
          { label: '经营', value: 1 },
          { label: '生产', value: 2 },
        ],
        placeholder: '请选择产品类型',
        disabled,
      },
      rules: 'required',
    },
    {
      fieldName: 'managementCategory',
      label: '管理类别',
      component: 'Select',
      componentProps: {
        options: [
          { label: 'Ⅰ类', value: 1 },
          { label: 'Ⅱ类', value: 2 },
          { label: 'Ⅲ类', value: 3 },
        ],
        placeholder: '请选择管理类别',
        disabled,
      },
      rules: 'required',
    },
    {
      fieldName: 'productCategoryId',
      label: '产品类别',
      component: 'Select',
      componentProps: {
        options: [],
        placeholder: '请先选择管理类别',
        allowClear: true,
        showSearch: true,
        fieldNames: { label: 'label', value: 'value' },
      },
      dependencies: {
        triggerFields: ['managementCategory'],
        disabled: (values) => disabled || !values.managementCategory,
        componentProps: async (values) => {
          if (!values.managementCategory) {
            return {};
          }
          const options = await getProductCategoryOptions(
            values.managementCategory,
          );
          return { options };
        },
      },
      rules: 'required',
    },
    {
      fieldName: 'registrantName',
      label: '注册人名称',
      component: 'Input',
      componentProps: { placeholder: '请输入注册人名称', disabled },
      rules: 'required',
    },
    {
      fieldName: 'registrantContact',
      label: '注册人联系方式',
      component: 'Input',
      componentProps: { placeholder: '请输入注册人联系方式', disabled },
      rules: 'required',
    },
    {
      fieldName: 'registrantAddress',
      label: '注册人地址',
      component: 'Input',
      componentProps: { placeholder: '请输入注册人地址', disabled },
      rules: 'required',
      formItemClass: 'col-span-2',
    },
    {
      fieldName: 'agentName',
      label: '代理人名称',
      component: 'Input',
      componentProps: { placeholder: '请输入代理人名称', disabled },
    },
    {
      fieldName: 'medicalInsuranceCode',
      label: '医保编码',
      component: 'Input',
      componentProps: { placeholder: '请输入医保编码', disabled },
    },
    {
      fieldName: 'unsalableRatio',
      label: '滞销比例(%)',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入滞销比例',
        min: 0,
        max: 100,
        disabled,
      },
      rules: z.number().min(0).max(100).optional(),
    },
    {
      fieldName: 'dateCalcYear',
      label: '年份偏移',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入年份偏移（可正负）',
        disabled,
        precision: 0,
      },
    },
    {
      fieldName: 'dateCalcMonth',
      label: '月份偏移',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入月份偏移（可正负）',
        disabled,
        precision: 0,
      },
    },
    {
      fieldName: 'dateCalcDay',
      label: '日期偏移',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入日期偏移（可正负）',
        disabled,
        precision: 0,
      },
    },
    {
      fieldName: 'instructionManual',
      label: '说明书',
      component: 'FileUpload',
      componentProps: {
        maxNumber: 1,
        disabled,
        showDescription: !disabled,
      },
    },
  ];
}

/** 注册证列表列配置 */
export function useRegistrationColumns(
  disabled: boolean,
): VxeTableGridOptions['columns'] {
  const cols: VxeTableGridOptions['columns'] = [
    { type: 'seq', title: '序号', width: 50, dragSort: true },
    {
      field: 'productName',
      title: '产品名称',
      minWidth: 150,
      slots: { default: 'productName' },
    },
    {
      field: 'regName',
      title: '注册证名称',
      minWidth: 150,
      slots: { default: 'regName' },
    },
    {
      field: 'regNumber',
      title: '注册证号',
      minWidth: 150,
      slots: { default: 'regNumber' },
    },
    {
      field: 'regApprovalDate',
      title: '批准日期',
      minWidth: 120,
      slots: { default: 'regApprovalDate' },
    },
    {
      field: 'regExpiryDate',
      title: '到期日期',
      minWidth: 120,
      slots: { default: 'regExpiryDate' },
    },
    {
      field: 'regFileUrl',
      title: '注册证文件',
      minWidth: 120,
      slots: { default: 'regFileUrl' },
    },
  ];
  if (!disabled) {
    cols.push({
      title: '操作',
      width: 200,
      fixed: 'right',
      slots: { default: 'actions' },
    });
  }
  return cols;
}

/** 列表搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'productName',
      label: '产品名称',
      component: 'Input',
      componentProps: { placeholder: '请输入产品名称', allowClear: true },
    },
    {
      fieldName: 'productType',
      label: '产品类型',
      component: 'Select',
      componentProps: {
        options: [
          { label: '经营', value: 1 },
          { label: '生产', value: 2 },
        ],
        placeholder: '请选择产品类型',
        allowClear: true,
      },
    },
  ];
}

/** 列表列配置 */
export function useGridColumns(): VxeTableGridOptions<ProductApi.Product>['columns'] {
  return [
    { type: 'seq', width: 50, fixed: 'left' },
    {
      field: 'productName',
      title: '产品名称',
      minWidth: 150,
      showOverflow: 'tooltip',
    },
    {
      field: 'productType',
      title: '产品类型',
      minWidth: 100,
      /* eslint-disable unicorn/no-nested-ternary */
      formatter: ({ cellValue }: any) =>
        cellValue === 1 ? '经营' : cellValue === 2 ? '生产' : '-',
    },
    {
      field: 'managementCategory',
      title: '管理类别',
      minWidth: 100,
      formatter: ({ cellValue }: any) => {
        const map: Record<number, string> = { 1: 'Ⅰ类', 2: 'Ⅱ类', 3: 'Ⅲ类' };
        return map[cellValue as number] ?? '-';
      },
    },
    {
      field: 'productCategoryName',
      title: '产品类别',
      minWidth: 120,
      showOverflow: 'tooltip',
      formatter: ({ row }: any) =>
        row.productCategoryName || row.productCategoryId || '-',
    },
    {
      field: 'registrantName',
      title: '注册人名称',
      minWidth: 150,
      showOverflow: 'tooltip',
    },
    {
      title: '操作',
      width: 180,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

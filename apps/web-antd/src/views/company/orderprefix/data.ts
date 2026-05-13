import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { CompanyOrderPrefixApi } from '#/api/company/orderprefix';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { getRangePickerDefaultProps } from '#/utils';

/** 新增/修改的表单 */
export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
    },
    {
      fieldName: 'orderType',
      label: '订单类型',
      rules: 'required',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMPANY_ORDER_PREFIX_TYPE, 'number'),
        placeholder: '请选择订单类型',
      },
      dependencies: {
        triggerFields: ['id'],
        disabled(values) {
          return !!values.id;
        },
      },
    },
    {
      fieldName: 'orderPrefix',
      label: '订单前缀',
      rules: 'required',
      component: 'Input',
      componentProps: {
        placeholder: '请输入订单前缀',
      },
    },
  ];
}

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'orderType',
      label: '订单类型',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.COMPANY_ORDER_PREFIX_TYPE, 'number'),
        placeholder: '请选择订单类型',
      },
    },
    {
      fieldName: 'orderPrefix',
      label: '订单前缀',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入订单前缀',
      },
    },
    {
      fieldName: 'createTime',
      label: '创建时间',
      component: 'RangePicker',
      componentProps: {
        ...getRangePickerDefaultProps(),
        allowClear: true,
      },
    },
  ];
}

/** 列表的字段 */
export function useGridColumns(): VxeTableGridOptions<CompanyOrderPrefixApi.OrderPrefix>['columns'] {
  return [
    { type: 'checkbox', width: 40 },
    { type: 'seq', width: 40 },
    {
      field: 'orderType',
      title: '订单类型',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMPANY_ORDER_PREFIX_TYPE },
      },
    },
    {
      field: 'orderPrefix',
      title: '订单前缀',
      minWidth: 120,
    },
    {
      field: 'createTime',
      title: '创建时间',
      minWidth: 120,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 200,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

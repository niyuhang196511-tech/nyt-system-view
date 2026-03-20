import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemBusinessScopeApi } from '#/api/system/businessscope';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { z } from '#/adapter/form';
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
      fieldName: 'managementCategory',
      label: '管理类别',
      rules: 'required',
      component: 'Select',
      componentProps: {
        options: getDictOptions(DICT_TYPE.SYSTEM_BUSINESS_SCOPE, 'number'),
        placeholder: '请选择管理类别',
      },
    },
    {
      fieldName: 'productCategory',
      label: '产品类别',
      rules: 'required',
      component: 'Input',
      componentProps: {
        placeholder: '请输入产品类别',
      },
    },
    {
      fieldName: 'description',
      label: '类别描述',
      component: 'Input',
      componentProps: {
        placeholder: '请输入类别描述',
      },
    },
    {
      fieldName: 'remark',
      label: '类别备注',
      component: 'Input',
      componentProps: {
        placeholder: '请输入类别备注',
      },
    },
  ];
}

/** 用户导入的表单 */
export function useImportFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'file',
      label: '用户数据',
      component: 'Upload',
      rules: 'required',
      help: '仅允许导入 xls、xlsx 格式文件',
    },
    {
      fieldName: 'updateSupport',
      label: '是否覆盖已有数据',
      component: 'Switch',
      componentProps: {
        checkedChildren: '是',
        unCheckedChildren: '否',
      },
      rules: z.boolean().default(false),
      help: '是否更新已经存在的数据',
    },
  ];
}

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'managementCategory',
      label: '管理类别',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.SYSTEM_BUSINESS_SCOPE, 'number'),
        placeholder: '请选择管理类别',
      },
    },
    {
      fieldName: 'productCategory',
      label: '产品类别',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入产品类别',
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
export function useGridColumns(): VxeTableGridOptions<SystemBusinessScopeApi.BusinessScope>['columns'] {
  return [
    { type: 'checkbox', width: 40 },
    {
      field: 'id',
      title: 'ID',
      minWidth: 120,
    },
    {
      field: 'managementCategory',
      title: '管理类别',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.SYSTEM_BUSINESS_SCOPE },
      },
    },
    {
      field: 'productCategory',
      title: '产品类别',
      minWidth: 120,
    },
    {
      field: 'description',
      title: '类别描述',
      minWidth: 120,
    },
    {
      field: 'remark',
      title: '类别备注',
      minWidth: 120,
    },
    {
      field: 'createTime',
      title: '创建时间',
      minWidth: 120,
      formatter: 'formatDateTime',
    },
    {
      field: 'updateTime',
      title: '更新时间',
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

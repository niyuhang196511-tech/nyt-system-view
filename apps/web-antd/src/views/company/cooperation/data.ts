import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { CompanyCooperationApi } from '#/api/company/cooperation';

import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';

import { getNoCooperation } from '#/api/company/cooperation';
import { getSimpleDeptList } from '#/api/system/dept';
import { getSimpleUserList } from '#/api/system/user';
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
      fieldName: 'cooperationCompanyId',
      label: '合作公司ID',
      rules: 'required',
      component: 'ApiSelect',
      componentProps: {
        api: getNoCooperation,
        allowClear: true,
        placeholder: '请选择合作公司',
        labelField: 'companyName',
        valueField: 'id',
        showSearch: true,
      },
    },
    {
      fieldName: 'responsibleDept',
      label: '负责部门',
      rules: 'required',
      component: 'ApiSelect',
      componentProps: {
        api: getSimpleDeptList,
        allowClear: true,
        placeholder: '请选择负责部门',
        labelField: 'name',
        valueField: 'id',
        showSearch: true,
      },
    },
    {
      fieldName: 'responsibleEmployee',
      label: '负责员工',
      rules: 'required',
      component: 'ApiSelect',
      componentProps: {
        api: getSimpleUserList,
        allowClear: true,
        placeholder: '请选择负责员工',
        labelField: 'nickname',
        valueField: 'id',
        showSearch: true,
      },
    },
  ];
}

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'cooperationCompanyId',
      label: '合作公司ID',
      component: 'ApiSelect',
      componentProps: {
        api: getNoCooperation,
        allowClear: true,
        placeholder: '请选择合作公司',
        labelField: 'companyName',
        valueField: 'id',
        showSearch: true,
      },
    },
    {
      fieldName: 'responsibleDept',
      label: '负责部门',
      component: 'ApiSelect',
      componentProps: {
        api: getSimpleDeptList,
        allowClear: true,
        placeholder: '请选择负责部门',
        labelField: 'name',
        valueField: 'id',
        showSearch: true,
      },
    },
    {
      fieldName: 'responsibleEmployee',
      label: '负责员工',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入负责员工',
      },
    },
    {
      fieldName: 'status',
      label: '合作状态',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: getDictOptions(DICT_TYPE.COMPANY_COOPERATION_STATUS, 'number'),
        placeholder: '请选择合作状态',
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
export function useGridColumns(): VxeTableGridOptions<CompanyCooperationApi.Cooperation>['columns'] {
  return [
    { type: 'checkbox', width: 40 },
    {
      field: 'id',
      title: 'id',
      minWidth: 120,
    },
    {
      field: 'cooperationCompanyId',
      title: '合作公司ID',
      minWidth: 120,
    },
    {
      field: 'responsibleDept',
      title: '负责部门',
      minWidth: 120,
    },
    {
      field: 'responsibleEmployee',
      title: '负责员工',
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

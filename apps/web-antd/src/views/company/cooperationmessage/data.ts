import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { CompanyCooperationMessageApi } from '#/api/company/cooperationmessage';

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
      fieldName: 'cooperationCompanyId',
      label: '合作公司ID',
      rules: 'required',
      component: 'Select',
      componentProps: {
        options: [],
        placeholder: '请选择合作公司ID',
      },
    },
    {
      fieldName: 'message',
      label: '消息',
      component: 'Input',
      componentProps: {
        placeholder: '请输入消息',
      },
    },
    {
      fieldName: 'messageType',
      label: '消息类型',
      rules: 'required',
      component: 'Select',
      componentProps: {
        options: getDictOptions(
          DICT_TYPE.COMPANY_COOPERATION_MESSAGE_TYPE,
          'number',
        ),
        placeholder: '请选择消息类型',
      },
    },
    {
      fieldName: 'status',
      label: '合作状态',
      rules: 'required',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMPANY_COOPERATION_STATUS, 'number'),
        buttonStyle: 'solid',
        optionType: 'button',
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
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [],
        placeholder: '请选择合作公司ID',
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
export function useGridColumns(): VxeTableGridOptions<CompanyCooperationMessageApi.CooperationMessage>['columns'] {
  return [
    { type: 'checkbox', width: 40 },
    {
      field: 'cooperationCompanyName',
      title: '合作公司',
      minWidth: 150,
    },
    {
      field: 'message',
      title: '消息',
      minWidth: 120,
    },
    {
      field: 'messageType',
      title: '消息类型',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMPANY_COOPERATION_MESSAGE_TYPE },
      },
    },
    {
      field: 'status',
      title: '合作状态',
      minWidth: 120,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMPANY_COOPERATION_STATUS },
      },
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

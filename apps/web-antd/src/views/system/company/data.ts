import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemCompanyApi } from '#/api/system/company';

import { getSimpleRoleList } from '#/api/system/role';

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
      fieldName: 'companyCode',
      label: '社会信用代码',
      rules: 'required',
      component: 'Input',
      componentProps: {
        placeholder: '请输入社会信用代码',
      },
      dependencies: {
        triggerFields: ['id'],
        disabled: (values) => !!values.id,
      },
    },
    {
      fieldName: 'companyName',
      label: '公司名称',
      rules: 'required',
      component: 'Input',
      componentProps: {
        placeholder: '请输入公司名称',
      },
    },
    {
      fieldName: 'roleId',
      label: '默认角色',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请输入角色ID',
        api: getSimpleRoleList, // 假设有一个获取角色列表的接口
        labelField: 'name',
        valueField: 'id',
      },
      dependencies: {
        triggerFields: ['id'],
        show: (values) => !values.id,
      },
    },
    {
      fieldName: 'legalPerson',
      label: '法人代表',
      component: 'Input',
      componentProps: {
        placeholder: '请输入法人代表',
      },
    },
    {
      fieldName: 'legalPersonPhone',
      label: '法人代表联系电话',
      component: 'Input',
      componentProps: {
        placeholder: '请输入法人代表联系电话',
      },
    },
    {
      fieldName: 'companyAddress',
      label: '公司地址',
      component: 'Input',
      componentProps: {
        placeholder: '请输入公司地址',
      },
    },
    {
      fieldName: 'landlineNumber',
      label: '座机号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入座机号',
      },
    },
    {
      fieldName: 'openingBank',
      label: '开户行',
      component: 'Input',
      componentProps: {
        placeholder: '请输入开户行',
      },
    },
    {
      fieldName: 'openingBankAccount',
      label: '开户行账号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入开户行账号',
      },
    },
    {
      fieldName: 'companySeal',
      label: '公章',
      component: 'FileUpload',
    },
    {
      fieldName: 'registrationCertificate',
      label: '备案凭证',
      component: 'FileUpload',
    },
    {
      fieldName: 'businessPermits',
      label: '经营许可证',
      component: 'FileUpload',
    },
  ];
}

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'companyName',
      label: '公司名称',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入公司名称',
      },
    },
    {
      fieldName: 'companyCode',
      label: '社会信用代码',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入社会信用代码',
      },
    },
    {
      fieldName: 'legalPerson',
      label: '法人代表',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入法人代表',
      },
    },
  ];
}

/** 列表的字段 */
export function useGridColumns(): VxeTableGridOptions<SystemCompanyApi.Company>['columns'] {
  return [
    { type: 'checkbox', width: 40 },
    {
      field: 'companyName',
      title: '公司名称',
      minWidth: 120,
    },
    {
      field: 'companyCode',
      title: '社会信用代码',
      minWidth: 120,
    },
    {
      field: 'legalPerson',
      title: '法人代表',
      minWidth: 120,
    },
    {
      field: 'legalPersonPhone',
      title: '法人代表联系电话',
      minWidth: 120,
    },
    {
      field: 'companyAddress',
      title: '公司地址',
      minWidth: 120,
    },
    {
      field: 'landlineNumber',
      title: '座机号',
      minWidth: 120,
    },
    {
      field: 'openingBank',
      title: '开户行',
      minWidth: 120,
    },
    {
      field: 'openingBankAccount',
      title: '开户行账号',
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

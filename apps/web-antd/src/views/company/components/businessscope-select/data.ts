import type { VxeTableGridOptions } from '@vben/plugins/vxe-table';

import type { SystemBusinessScopeApi } from '#/api/system/businessscope';

import { DICT_TYPE } from '@vben/constants';

export function useGridColumns(): VxeTableGridOptions<SystemBusinessScopeApi.BusinessScope>['columns'] {
  return [
    { type: 'checkbox', width: 40 },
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
  ];
}

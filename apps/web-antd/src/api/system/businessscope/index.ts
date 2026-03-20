import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SystemBusinessScopeApi {
  /** 经营范围信息 */
  export interface BusinessScope {
    id: number; // 公司id
    managementCategory?: number; // 管理类别
    productCategory?: string; // 产品类别
    description: string; // 类别描述
    remark: string; // 类别备注
  }
}

/** 查询经营范围分页 */
export function getBusinessScopePage(params: PageParam) {
  return requestClient.get<PageResult<SystemBusinessScopeApi.BusinessScope>>(
    '/system/business-scope/page',
    { params },
  );
}

/** 查询经营范围详情 */
export function getBusinessScope(id: number) {
  return requestClient.get<SystemBusinessScopeApi.BusinessScope>(
    `/system/business-scope/get?id=${id}`,
  );
}

/** 新增经营范围 */
export function createBusinessScope(
  data: SystemBusinessScopeApi.BusinessScope,
) {
  return requestClient.post('/system/business-scope/create', data);
}

/** 修改经营范围 */
export function updateBusinessScope(
  data: SystemBusinessScopeApi.BusinessScope,
) {
  return requestClient.put('/system/business-scope/update', data);
}

/** 删除经营范围 */
export function deleteBusinessScope(id: number) {
  return requestClient.delete(`/system/business-scope/delete?id=${id}`);
}

/** 批量删除经营范围 */
export function deleteBusinessScopeList(ids: number[]) {
  return requestClient.delete(
    `/system/business-scope/delete-list?ids=${ids.join(',')}`,
  );
}

/** 导出经营范围 */
export function exportBusinessScope(params: any) {
  return requestClient.download('/system/business-scope/export-excel', {
    params,
  });
}

/** 下载导入模板 */
export function importBusinessScopeTemplate() {
  return requestClient.download('/system/business-scope/get-import-template');
}

/** 导入 */
export function importBusinessScope(file: File, updateSupport: boolean) {
  return requestClient.upload('/system/business-scope/import', {
    file,
    updateSupport,
  });
}

export function getAllBusinessScope() {
  return requestClient.get<SystemBusinessScopeApi.BusinessScope[]>(
    '/system/business-scope/all',
  );
}

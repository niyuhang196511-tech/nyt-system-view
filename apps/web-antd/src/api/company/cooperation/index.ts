import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace CompanyCooperationApi {
  /** 合作企业信息 */
  export interface Cooperation {
    id: number; // id
    cooperationCompanyId?: number; // 合作公司ID
    responsibleDept?: number; // 负责部门
    responsibleEmployee?: number; // 负责员工
  }

  export interface Company {
    id: number;
    companyName: string; // 公司名称
  }
}

/** 查询合作企业分页 */
export function getCooperationPage(params: PageParam) {
  return requestClient.get<PageResult<CompanyCooperationApi.Cooperation>>(
    '/company/cooperation/page',
    { params },
  );
}

/** 查询合作企业详情 */
export function getCooperation(id: number) {
  return requestClient.get<CompanyCooperationApi.Cooperation>(
    `/company/cooperation/get?id=${id}`,
  );
}

/** 新增合作企业 */
export function createCooperation(data: CompanyCooperationApi.Cooperation) {
  return requestClient.post('/company/cooperation/create', data);
}

/** 修改合作企业 */
export function updateCooperation(data: CompanyCooperationApi.Cooperation) {
  return requestClient.put('/company/cooperation/update', data);
}

/** 删除合作企业 */
export function deleteCooperation(id: number) {
  return requestClient.delete(`/company/cooperation/delete?id=${id}`);
}

/** 批量删除合作企业 */
export function deleteCooperationList(ids: number[]) {
  return requestClient.delete(
    `/company/cooperation/delete-list?ids=${ids.join(',')}`,
  );
}

/** 导出合作企业 */
export function exportCooperation(params: any) {
  return requestClient.download('/company/cooperation/export-excel', {
    params,
  });
}

/**
 * 查询未合作企业
 */
export function getNoCooperation() {
  return requestClient.get<CompanyCooperationApi.Company[]>(
    '/company/cooperation/no-cooperation-list',
  );
}

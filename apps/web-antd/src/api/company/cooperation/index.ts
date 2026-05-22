import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace CompanyCooperationApi {
  export type CooperationStatus = 0 | 1 | 2 | 3;

  /** 合作企业信息 */
  export interface Cooperation {
    id: number; // id
    cooperationCompanyId?: number; // 合作公司ID
    cooperationCompanyName?: string; // 合作公司名称
    responsibleDeptId?: number; // 负责部门ID
    responsibleDeptName?: string; // 负责部门名称
    responsibleEmployeeId?: number; // 负责员工ID
    responsibleEmployeeName?: string; // 负责员工名称
    status: CooperationStatus; // 状态
    contractTerms?: string; // 合同约定项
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

/** 查询合作企业简单列表 */
export function getCooperationList() {
  return requestClient.get<CompanyCooperationApi.Cooperation[]>(
    '/company/cooperation/simple-list',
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

/**
 * 同意合作
 */
export function approveCooperation(messageId: number) {
  return requestClient.post(
    `/company/cooperation/approve?messageId=${messageId}`,
  );
}

/**
 * 拒绝合作
 */
export function rejectCooperation(messageId: number) {
  return requestClient.post(
    `/company/cooperation/reject?messageId=${messageId}`,
  );
}

/**
 * 解除合作
 */
export function terminateCooperation(id: number) {
  return requestClient.post(`/company/cooperation/terminate?id=${id}`);
}

/**
 * 重新申请合作
 */
export function reapplyCooperation(id: number) {
  return requestClient.post<number>(`/company/cooperation/reapply?id=${id}`);
}

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace CompanyCooperationMessageApi {
  /** 合作消息信息 */
  export interface CooperationMessage {
    id?: number;
    cooperationCompanyId?: number; // 合作公司ID
    cooperationCompanyName?: string; // 合作公司名称
    message: string; // 消息
    messageType?: number; // 消息类型
    status?: number; // 合作状态
  }
}

/** 查询合作消息分页 */
export function getCooperationMessagePage(params: PageParam) {
  return requestClient.get<
    PageResult<CompanyCooperationMessageApi.CooperationMessage>
  >('/company/cooperation-message/page', { params });
}

/** 查询合作消息详情 */
export function getCooperationMessage(id: number) {
  return requestClient.get<CompanyCooperationMessageApi.CooperationMessage>(
    `/company/cooperation-message/get?id=${id}`,
  );
}

/** 新增合作消息 */
export function createCooperationMessage(
  data: CompanyCooperationMessageApi.CooperationMessage,
) {
  return requestClient.post('/company/cooperation-message/create', data);
}

/** 修改合作消息 */
export function updateCooperationMessage(
  data: CompanyCooperationMessageApi.CooperationMessage,
) {
  return requestClient.put('/company/cooperation-message/update', data);
}

/** 删除合作消息 */
export function deleteCooperationMessage(id: number) {
  return requestClient.delete(`/company/cooperation-message/delete?id=${id}`);
}

/** 批量删除合作消息 */
export function deleteCooperationMessageList(ids: number[]) {
  return requestClient.delete(
    `/company/cooperation-message/delete-list?ids=${ids.join(',')}`,
  );
}

/** 导出合作消息 */
export function exportCooperationMessage(params: any) {
  return requestClient.download('/company/cooperation-message/export-excel', {
    params,
  });
}

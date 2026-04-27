/** 清场记录 API（对应后端 ClearanceRecordController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ClearanceRecordApi {
  /** 清场记录 */
  export interface ClearanceRecord {
    id?: number;
    planId: number;
    clearanceDate: string;
    area: string;
    cleaner: string;
    checker?: string;
    /** 清场结果：1-合格，0-不合格 */
    result?: number;
    remark?: string;
  }
}

export function getClearanceRecordPage(params: PageParam & { planId?: number }) {
  return requestClient.get<PageResult<ClearanceRecordApi.ClearanceRecord>>(
    '/production/execute/clearance/page',
    { params },
  );
}

export function getClearanceRecord(id: number) {
  return requestClient.get<ClearanceRecordApi.ClearanceRecord>(
    '/production/execute/clearance/get',
    { params: { id } },
  );
}

export function createClearanceRecord(data: ClearanceRecordApi.ClearanceRecord) {
  return requestClient.post('/production/execute/clearance/create', data);
}

export function updateClearanceRecord(data: ClearanceRecordApi.ClearanceRecord) {
  return requestClient.put('/production/execute/clearance/update', data);
}

export function deleteClearanceRecord(id: number) {
  return requestClient.delete('/production/execute/clearance/delete', {
    params: { id },
  });
}

/** 关键工序记录 API（对应后端 KeyProcessRecordController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace KeyProcessRecordApi {
  /** 关键工序记录 */
  export interface KeyProcessRecord {
    id?: number;
    planId: number;
    flowCardProcessId?: number;
    processName: string;
    recordDate: string;
    operator: string;
    checker?: string;
    inputQuantity?: number;
    outputQuantity?: number;
    defectiveQuantity?: number;
    remark?: string;
  }
}

export function getKeyProcessRecordPage(params: PageParam & { planId?: number }) {
  return requestClient.get<PageResult<KeyProcessRecordApi.KeyProcessRecord>>(
    '/production/execute/key-process/page',
    { params },
  );
}

export function getKeyProcessRecord(id: number) {
  return requestClient.get<KeyProcessRecordApi.KeyProcessRecord>(
    '/production/execute/key-process/get',
    { params: { id } },
  );
}

export function createKeyProcessRecord(data: KeyProcessRecordApi.KeyProcessRecord) {
  return requestClient.post('/production/execute/key-process/create', data);
}

export function updateKeyProcessRecord(data: KeyProcessRecordApi.KeyProcessRecord) {
  return requestClient.put('/production/execute/key-process/update', data);
}

export function deleteKeyProcessRecord(id: number) {
  return requestClient.delete('/production/execute/key-process/delete', {
    params: { id },
  });
}

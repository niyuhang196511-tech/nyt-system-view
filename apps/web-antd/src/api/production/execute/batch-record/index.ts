/** 批次生产记录 API（对应后端 BatchProductionRecordController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace BatchProductionRecordApi {
  /** 批次生产记录 */
  export interface BatchProductionRecord {
    id?: number;
    planId: number;
    batchNumber: string;
    productId?: number;
    modelId?: number;
    productionDate: string;
    quantity: number;
    remark?: string;
  }
}

export function getBatchProductionRecordPage(params: PageParam & { planId?: number }) {
  return requestClient.get<PageResult<BatchProductionRecordApi.BatchProductionRecord>>(
    '/production/execute/batch-record/page',
    { params },
  );
}

export function getBatchProductionRecord(id: number) {
  return requestClient.get<BatchProductionRecordApi.BatchProductionRecord>(
    '/production/execute/batch-record/get',
    { params: { id } },
  );
}

export function createBatchProductionRecord(data: BatchProductionRecordApi.BatchProductionRecord) {
  return requestClient.post('/production/execute/batch-record/create', data);
}

export function updateBatchProductionRecord(data: BatchProductionRecordApi.BatchProductionRecord) {
  return requestClient.put('/production/execute/batch-record/update', data);
}

export function deleteBatchProductionRecord(id: number) {
  return requestClient.delete('/production/execute/batch-record/delete', {
    params: { id },
  });
}

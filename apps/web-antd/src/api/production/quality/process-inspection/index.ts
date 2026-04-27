/** 过程检验 API（对应后端 ProcessInspectionController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProcessInspectionApi {
  /** 过程检验记录 */
  export interface ProcessInspection {
    id?: number;
    inspectionNo?: string;
    planId?: number;
    planNo?: string;
    processName: string;
    inspector: string;
    inspectionDate: string;
    result?: number;
    defectQuantity?: number;
    totalQuantity: number;
    remark?: string;
    status?: number;
    createTime?: string;
  }

  /** 过程检验分页查询参数 */
  export interface ProcessInspectionPageQO extends PageParam {
    inspectionNo?: string;
    processName?: string;
    result?: number;
  }
}

export function getProcessInspectionPage(
  params: ProcessInspectionApi.ProcessInspectionPageQO,
) {
  return requestClient.get<
    PageResult<ProcessInspectionApi.ProcessInspection>
  >('/production/quality/process-inspection/page', { params });
}

export function getProcessInspection(id: number) {
  return requestClient.get<ProcessInspectionApi.ProcessInspection>(
    '/production/quality/process-inspection/get',
    { params: { id } },
  );
}

export function createProcessInspection(
  data: ProcessInspectionApi.ProcessInspection,
) {
  return requestClient.post(
    '/production/quality/process-inspection/create',
    data,
  );
}

export function updateProcessInspection(
  data: ProcessInspectionApi.ProcessInspection,
) {
  return requestClient.put(
    '/production/quality/process-inspection/update',
    data,
  );
}

export function deleteProcessInspection(id: number) {
  return requestClient.delete(
    '/production/quality/process-inspection/delete',
    { params: { id } },
  );
}

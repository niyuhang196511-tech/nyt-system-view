/** 特殊工序记录 API（对应后端 SpecialProcessController）
 *
 * 洗涤工序（washingType: 1=粗洗, 2=精洗）通过 type 参数区分。
 */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SpecialProcessApi {
  /** 洗涤记录（含粗洗/精洗） */
  export interface WashingRecord {
    id?: number;
    planId: number;
    flowCardProcessId?: number;
    /** 洗涤类型：1-粗洗，2-精洗 */
    washingType: number;
    washingDate: string;
    waterTemperature?: number;
    washingDuration?: number;
    operator: string;
    /** 结果：1-合格，0-不合格 */
    result?: number;
    remark?: string;
  }
}

export function getWashing(id: number) {
  return requestClient.get<SpecialProcessApi.WashingRecord>(
    '/production/execute/special-process/washing/get',
    { params: { id } },
  );
}

export function getWashingPage(
  params: PageParam & { planId?: number; washingType?: number },
) {
  return requestClient.get<PageResult<SpecialProcessApi.WashingRecord>>(
    '/production/execute/special-process/washing/page',
    { params },
  );
}

export function createWashing(data: SpecialProcessApi.WashingRecord) {
  return requestClient.post(
    '/production/execute/special-process/washing/create',
    data,
  );
}

export function updateWashing(data: SpecialProcessApi.WashingRecord) {
  return requestClient.put(
    '/production/execute/special-process/washing/update',
    data,
  );
}

export function deleteWashing(id: number) {
  return requestClient.delete(
    '/production/execute/special-process/washing/delete',
    { params: { id } },
  );
}

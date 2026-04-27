/** 生产日报 API（对应后端 DailyProductionReportController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace DailyProductionReportApi {
  /** 生产日报 */
  export interface DailyProductionReport {
    id?: number;
    planId: number;
    reportDate: string;
    producedQuantity: number;
    defectiveQuantity?: number;
    reporter: string;
    remark?: string;
  }
}

export function getDailyProductionReportPage(params: PageParam & { planId?: number }) {
  return requestClient.get<PageResult<DailyProductionReportApi.DailyProductionReport>>(
    '/production/execute/daily-report/page',
    { params },
  );
}

export function getDailyProductionReport(id: number) {
  return requestClient.get<DailyProductionReportApi.DailyProductionReport>(
    '/production/execute/daily-report/get',
    { params: { id } },
  );
}

export function createDailyProductionReport(data: DailyProductionReportApi.DailyProductionReport) {
  return requestClient.post('/production/execute/daily-report/create', data);
}

export function updateDailyProductionReport(data: DailyProductionReportApi.DailyProductionReport) {
  return requestClient.put('/production/execute/daily-report/update', data);
}

export function deleteDailyProductionReport(id: number) {
  return requestClient.delete('/production/execute/daily-report/delete', {
    params: { id },
  });
}

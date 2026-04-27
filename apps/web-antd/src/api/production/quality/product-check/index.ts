/** 成品检验 API（对应后端 ProductCheckController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductCheckApi {
  /** 成品检验记录（字段与后端 ProductInspectionRecordSaveDTO/DO 对齐） */
  export interface InspectionRecord {
    id?: number;
    /** 关联抽样记录 ID */
    samplingId?: number;
    /** 关联生产计划 ID */
    planId?: number;
    recordNumber?: string;
    inspectionDate: string;
    inspector?: string;
    /** 检验结论：0-不合格，1-合格 */
    result?: number;
    remark?: string;
    createTime?: string;
  }

  /** 成品检验记录分页查询参数 */
  export interface InspectionRecordPageQO extends PageParam {
    planId?: number;
    recordNumber?: string;
    inspector?: string;
    result?: number;
  }

  /** 成品检验报告（字段与后端 ProductInspectionReportSaveDTO/DO 对齐） */
  export interface InspectionReport {
    id?: number;
    /** 关联检验记录 ID */
    recordId?: number;
    /** 关联生产计划 ID */
    planId?: number;
    reportNumber?: string;
    reportDate: string;
    /** 质量结论：0-不合格，1-合格 */
    conclusion?: number;
    approver?: string;
    remark?: string;
    createTime?: string;
  }

  /** 成品检验报告分页查询参数 */
  export interface InspectionReportPageQO extends PageParam {
    planId?: number;
    reportNumber?: string;
    approver?: string;
    conclusion?: number;
  }
}

// ==================== 成品检验记录 ====================

export function createInspectionRecord(data: ProductCheckApi.InspectionRecord) {
  return requestClient.post(
    '/production/quality/inspection-record/create',
    data,
  );
}

export function updateInspectionRecord(data: ProductCheckApi.InspectionRecord) {
  return requestClient.put(
    '/production/quality/inspection-record/update',
    data,
  );
}

export function getInspectionRecord(id: number) {
  return requestClient.get<ProductCheckApi.InspectionRecord>(
    '/production/quality/inspection-record/get',
    { params: { id } },
  );
}

export function getInspectionRecordPage(
  params: ProductCheckApi.InspectionRecordPageQO,
) {
  return requestClient.get<PageResult<ProductCheckApi.InspectionRecord>>(
    '/production/quality/inspection-record/page',
    { params },
  );
}

// ==================== 成品检验报告 ====================

export function createInspectionReport(data: ProductCheckApi.InspectionReport) {
  return requestClient.post(
    '/production/quality/inspection-report/create',
    data,
  );
}

export function getInspectionReport(id: number) {
  return requestClient.get<ProductCheckApi.InspectionReport>(
    '/production/quality/inspection-report/get',
    { params: { id } },
  );
}

export function getInspectionReportPage(
  params: ProductCheckApi.InspectionReportPageQO,
) {
  return requestClient.get<PageResult<ProductCheckApi.InspectionReport>>(
    '/production/quality/inspection-report/page',
    { params },
  );
}


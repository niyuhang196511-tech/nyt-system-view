/** 灭菌管理 API（对应后端 SterilizationController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SterilizationApi {
  /** 环氧乙烷灭菌批次记录 */
  export interface EoSterilization {
    id?: number;
    planId?: number;
    recordNumber?: string;
    batchNumber: string;
    quantity: number;
    sterilizationDate: string;
    operator?: string;
    /** 检验结果：0-不合格，1-合格 */
    result?: number;
    remark?: string;
    createTime?: string;
  }

  /** EO灭菌分页查询参数 */
  export interface EoSterilizationPageQO extends PageParam {
    recordNumber?: string;
    planId?: number;
    result?: number;
  }

  /** 灭菌申请单（字段与后端 SterilizationApplicationSaveDTO/DO 对齐） */
  export interface SterilizationApplication {
    id?: number;
    planId?: number;
    applicationNumber?: string;
    applicationDate: string;
    batchNumber: string;
    quantity: number;
    sterilizationMethod?: string;
    /** 状态：0-待审批，1-已批准 */
    status?: number;
    applicant: string;
    remark?: string;
    createTime?: string;
  }

  /** 灭菌申请单分页查询参数 */
  export interface SterilizationApplicationPageQO extends PageParam {
    planId?: number;
    applicationNumber?: string;
    batchNumber?: string;
    applicant?: string;
    status?: number;
  }

  /** 灭菌交接记录（字段与后端 SterilizationHandoverSaveDTO/DO 对齐） */
  export interface SterilizationHandover {
    id?: number;
    applicationId?: number;
    handoverNumber?: string;
    handoverDate: string;
    quantity?: number;
    handoverPerson: string;
    /** 接收人（后端字段名为 receiver） */
    receiver: string;
    remark?: string;
    createTime?: string;
  }

  /** 灭菌交接记录分页查询参数 */
  export interface SterilizationHandoverPageQO extends PageParam {
    applicationId?: number;
    handoverNumber?: string;
    handoverPerson?: string;
    receiver?: string;
  }

  /** 生物负载检测记录（字段与后端 BioburdenDetectionRecordSaveDTO/DO 对齐） */
  export interface BioburdenDetectionRecord {
    id?: number;
    planId?: number;
    recordNumber?: string;
    detectionDate: string;
    batchNumber: string;
    sampleQuantity?: number;
    bioburdenCount?: number;
    standardLimit?: number;
    /** 检测结果：0-不合格，1-合格 */
    result?: number;
    inspector?: string;
    remark?: string;
    createTime?: string;
  }

  /** 生物负载检测分页查询参数 */
  export interface BioburdenDetectionPageQO extends PageParam {
    planId?: number;
    recordNumber?: string;
    batchNumber?: string;
    result?: number;
  }
}

// ==================== EO灭菌记录 ====================

export function createEoSterilization(data: SterilizationApi.EoSterilization) {
  return requestClient.post(
    '/production/quality/eo-sterilization/create',
    data,
  );
}

export function getEoSterilizationPage(
  params: SterilizationApi.EoSterilizationPageQO,
) {
  return requestClient.get<PageResult<SterilizationApi.EoSterilization>>(
    '/production/quality/eo-sterilization/page',
    { params },
  );
}

// ==================== 灭菌申请单 ====================

export function createSterilizationApplication(
  data: SterilizationApi.SterilizationApplication,
) {
  return requestClient.post(
    '/production/quality/sterilization-application/create',
    data,
  );
}

export function getSterilizationApplicationPage(
  params: SterilizationApi.SterilizationApplicationPageQO,
) {
  return requestClient.get<PageResult<SterilizationApi.SterilizationApplication>>(
    '/production/quality/sterilization-application/page',
    { params },
  );
}

// ==================== 灭菌交接记录 ====================

export function createSterilizationHandover(
  data: SterilizationApi.SterilizationHandover,
) {
  return requestClient.post(
    '/production/quality/sterilization-handover/create',
    data,
  );
}

export function getSterilizationHandoverPage(
  params: SterilizationApi.SterilizationHandoverPageQO,
) {
  return requestClient.get<PageResult<SterilizationApi.SterilizationHandover>>(
    '/production/quality/sterilization-handover/page',
    { params },
  );
}

// ==================== 生物负载检测记录 ====================

export function createBioburdenDetectionRecord(
  data: SterilizationApi.BioburdenDetectionRecord,
) {
  return requestClient.post('/production/quality/bioburden/create', data);
}

export function getBioburdenDetectionRecordPage(
  params: SterilizationApi.BioburdenDetectionPageQO,
) {
  return requestClient.get<PageResult<SterilizationApi.BioburdenDetectionRecord>>(
    '/production/quality/bioburden/page',
    { params },
  );
}

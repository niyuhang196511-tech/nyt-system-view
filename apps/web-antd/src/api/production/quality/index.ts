import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductionQualityApi {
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

  export interface ProcessInspectionPageQO extends PageParam {
    inspectionNo?: string;
    processName?: string;
    result?: number;
  }

  export interface ProductSampling {
    id?: number;
    samplingNo?: string;
    planId?: number;
    planNo?: string;
    productName?: string;
    batchNo: string;
    sampleQuantity: number;
    totalQuantity: number;
    result?: number;
    inspector?: string;
    samplingDate: string;
    remark?: string;
    createTime?: string;
  }

  export interface ProductSamplingPageQO extends PageParam {
    samplingNo?: string;
    batchNo?: string;
    result?: number;
  }

  export interface InspectionRecord {
    id?: number;
    refId: number;
    refType: string;
    content: string;
    result?: number;
    inspector?: string;
    inspectionDate: string;
    remark?: string;
  }

  export interface InspectionReport {
    id?: number;
    refId: number;
    refType: string;
    reportNo?: string;
    conclusion: string;
    reportDate: string;
    reporter?: string;
  }

  export interface EoSterilization {
    id?: number;
    batchNo: string;
    planId?: number;
    quantity: number;
    sterilizationDate: string;
    operator?: string;
    status?: number;
    remark?: string;
    createTime?: string;
  }

  export interface EoSterilizationPageQO extends PageParam {
    batchNo?: string;
    status?: number;
  }

  export interface SterilizationApplication {
    id?: number;
    sterilizationId: number;
    applicant: string;
    applyDate: string;
    remark?: string;
  }

  export interface SterilizationHandover {
    id?: number;
    sterilizationId: number;
    handoverPerson: string;
    receivePerson: string;
    handoverDate: string;
    remark?: string;
  }

  export interface Bioburden {
    id?: number;
    batchNo: string;
    planId?: number;
    testDate: string;
    tester?: string;
    result?: number;
    remark?: string;
  }

  export interface AqlResult {
    totalQuantity: number;
    sampleSize: number;
    acceptanceNumber: number;
    rejectionNumber: number;
  }
}

export function getProcessInspectionPage(
  params: ProductionQualityApi.ProcessInspectionPageQO,
) {
  return requestClient.get<PageResult<ProductionQualityApi.ProcessInspection>>(
    '/production/quality/process-inspection/page',
    { params },
  );
}

export function getProcessInspection(id: number) {
  return requestClient.get<ProductionQualityApi.ProcessInspection>(
    '/production/quality/process-inspection/get',
    { params: { id } },
  );
}

export function createProcessInspection(
  data: ProductionQualityApi.ProcessInspection,
) {
  return requestClient.post(
    '/production/quality/process-inspection/create',
    data,
  );
}

export function updateProcessInspection(
  data: ProductionQualityApi.ProcessInspection,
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

export function getProductSamplingPage(
  params: ProductionQualityApi.ProductSamplingPageQO,
) {
  return requestClient.get<PageResult<ProductionQualityApi.ProductSampling>>(
    '/production/quality/product-sampling/page',
    { params },
  );
}

export function createProductSampling(
  data: ProductionQualityApi.ProductSampling,
) {
  return requestClient.post(
    '/production/quality/product-sampling/create',
    data,
  );
}

export function getProductSampling(id: number) {
  return requestClient.get<ProductionQualityApi.ProductSampling>(
    '/production/quality/product-sampling/get',
    { params: { id } },
  );
}

export function createInspectionRecord(
  data: ProductionQualityApi.InspectionRecord,
) {
  return requestClient.post(
    '/production/quality/inspection-record/create',
    data,
  );
}

export function updateInspectionRecord(
  data: ProductionQualityApi.InspectionRecord,
) {
  return requestClient.put(
    '/production/quality/inspection-record/update',
    data,
  );
}

export function getInspectionRecord(id: number) {
  return requestClient.get<ProductionQualityApi.InspectionRecord>(
    '/production/quality/inspection-record/get',
    { params: { id } },
  );
}

export function createInspectionReport(
  data: ProductionQualityApi.InspectionReport,
) {
  return requestClient.post(
    '/production/quality/inspection-report/create',
    data,
  );
}

export function getInspectionReport(id: number) {
  return requestClient.get<ProductionQualityApi.InspectionReport>(
    '/production/quality/inspection-report/get',
    { params: { id } },
  );
}

export function createEoSterilization(
  data: ProductionQualityApi.EoSterilization,
) {
  return requestClient.post(
    '/production/quality/eo-sterilization/create',
    data,
  );
}

export function getEoSterilizationPage(
  params: ProductionQualityApi.EoSterilizationPageQO,
) {
  return requestClient.get<PageResult<ProductionQualityApi.EoSterilization>>(
    '/production/quality/eo-sterilization/page',
    { params },
  );
}

export function createSterilizationApplication(
  data: ProductionQualityApi.SterilizationApplication,
) {
  return requestClient.post(
    '/production/quality/sterilization-application/create',
    data,
  );
}

export function createSterilizationHandover(
  data: ProductionQualityApi.SterilizationHandover,
) {
  return requestClient.post(
    '/production/quality/sterilization-handover/create',
    data,
  );
}

export function createBioburden(data: ProductionQualityApi.Bioburden) {
  return requestClient.post('/production/quality/bioburden/create', data);
}

export function calculateAql(totalQuantity: number) {
  return requestClient.get<ProductionQualityApi.AqlResult>(
    '/production/quality/aql/calculate',
    { params: { totalQuantity } },
  );
}

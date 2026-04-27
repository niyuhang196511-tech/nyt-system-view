import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductionRawSupplierApi {
  export interface RawSupplier {
    id?: number;
    companyName: string;
    contactPerson: string;
    contactPhone: string;
    address: string;
    qualificationStatus?: number;
    createTime?: string;
  }

  export interface PageQO extends PageParam {
    companyName?: string;
    qualificationStatus?: number;
  }

  export interface Evaluation {
    id?: number;
    supplierId: number;
    evaluationDate: string;
    score: number;
    level: string;
    remark?: string;
  }

  export interface Reevaluation {
    id?: number;
    supplierId: number;
    reason: string;
    startDate: string;
    endDate?: string;
    result?: string;
    status?: number;
  }

  export interface QualifiedRecord {
    id?: number;
    supplierId: number;
    materialId: number;
    materialName?: string;
    qualifyDate: string;
    remark?: string;
  }
}

export function getRawSupplierPage(params: ProductionRawSupplierApi.PageQO) {
  return requestClient.get<PageResult<ProductionRawSupplierApi.RawSupplier>>(
    '/production/raw/supplier/page',
    { params },
  );
}

export function getRawSupplier(id: number) {
  return requestClient.get<ProductionRawSupplierApi.RawSupplier>(
    '/production/raw/supplier/get',
    { params: { id } },
  );
}

export function createRawSupplier(data: ProductionRawSupplierApi.RawSupplier) {
  return requestClient.post('/production/raw/supplier/create', data);
}

export function updateRawSupplier(data: ProductionRawSupplierApi.RawSupplier) {
  return requestClient.put('/production/raw/supplier/update', data);
}

export function deleteRawSupplier(id: number) {
  return requestClient.delete('/production/raw/supplier/delete', {
    params: { id },
  });
}

export function getEvaluationList(supplierId: number) {
  return requestClient.get<ProductionRawSupplierApi.Evaluation[]>(
    '/evaluation/list',
    { params: { supplierId } },
  );
}

export function createEvaluation(data: ProductionRawSupplierApi.Evaluation) {
  return requestClient.post('/evaluation/create', data);
}

export function updateEvaluation(data: ProductionRawSupplierApi.Evaluation) {
  return requestClient.put('/evaluation/update', data);
}

export function getReevaluationList(supplierId: number) {
  return requestClient.get<ProductionRawSupplierApi.Reevaluation[]>(
    '/reevaluation/list',
    { params: { supplierId } },
  );
}

export function createReevaluation(
  data: ProductionRawSupplierApi.Reevaluation,
) {
  return requestClient.post('/reevaluation/create', data);
}

export function completeReevaluation(id: number) {
  return requestClient.put('/reevaluation/complete', null, {
    params: { id },
  });
}

export function getQualifiedList(supplierId: number) {
  return requestClient.get<ProductionRawSupplierApi.QualifiedRecord[]>(
    '/qualified/list',
    { params: { supplierId } },
  );
}

export function addQualified(data: ProductionRawSupplierApi.QualifiedRecord) {
  return requestClient.post('/qualified/add', data);
}

export function removeQualified(id: number) {
  return requestClient.delete('/qualified/remove', { params: { id } });
}

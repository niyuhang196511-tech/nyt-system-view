import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductionRawPurchaseApi {
  export interface PurchasePlanLine {
    id?: number;
    planId?: number;
    materialId: number;
    materialName?: string;
    quantity: number;
    unit?: string;
    remark?: string;
  }

  export interface PurchasePlan {
    id?: number;
    planNo: string;
    planDate: string;
    supplierId: number;
    supplierName?: string;
    status?: number;
    remark?: string;
    lines?: PurchasePlanLine[];
    createTime?: string;
  }

  export interface PurchasePlanPageQO extends PageParam {
    planNo?: string;
    supplierId?: number;
    status?: number;
  }

  export interface InboundLine {
    id?: number;
    inboundId?: number;
    materialId: number;
    materialName?: string;
    quantity: number;
    unit?: string;
  }

  export interface Inbound {
    id?: number;
    inboundNo: string;
    inboundDate: string;
    supplierId: number;
    supplierName?: string;
    planId?: number;
    status?: number;
    remark?: string;
    lines?: InboundLine[];
    createTime?: string;
  }

  export interface InboundPageQO extends PageParam {
    inboundNo?: string;
    supplierId?: number;
    status?: number;
  }

  export interface InspectionDetail {
    id?: number;
    inspectionId?: number;
    materialId: number;
    materialName?: string;
    quantity: number;
    qualifiedQuantity?: number;
    unqualifiedQuantity?: number;
    remark?: string;
  }

  export interface Inspection {
    id?: number;
    inboundId: number;
    inspectionDate: string;
    inspector?: string;
    result?: number;
    status?: number;
    details?: InspectionDetail[];
  }

  export interface Release {
    id?: number;
    inboundId: number;
    releaseDate: string;
    operator?: string;
    remark?: string;
  }
}

export function getPurchasePlanPage(
  params: ProductionRawPurchaseApi.PurchasePlanPageQO,
) {
  return requestClient.get<PageResult<ProductionRawPurchaseApi.PurchasePlan>>(
    '/production/raw/purchase-plan/page',
    { params },
  );
}

export function getPurchasePlan(id: number) {
  return requestClient.get<ProductionRawPurchaseApi.PurchasePlan>(
    '/purchase-plan/get',
    { params: { id } },
  );
}

export function createPurchasePlan(
  data: ProductionRawPurchaseApi.PurchasePlan,
) {
  return requestClient.post('/purchase-plan/create', data);
}

export function updatePurchasePlan(
  data: ProductionRawPurchaseApi.PurchasePlan,
) {
  return requestClient.put('/purchase-plan/update', data);
}

export function deletePurchasePlan(id: number) {
  return requestClient.delete('/purchase-plan/delete', { params: { id } });
}

export function approvePurchasePlan(id: number) {
  return requestClient.put('/purchase-plan/approve', null, {
    params: { id },
  });
}

export function getPurchasePlanLines(planId: number) {
  return requestClient.get<ProductionRawPurchaseApi.PurchasePlanLine[]>(
    '/purchase-plan/lines',
    { params: { planId } },
  );
}

export function getInboundPage(params: ProductionRawPurchaseApi.InboundPageQO) {
  return requestClient.get<PageResult<ProductionRawPurchaseApi.Inbound>>(
    '/production/raw/inbound/page',
    { params },
  );
}

export function getInbound(id: number) {
  return requestClient.get<ProductionRawPurchaseApi.Inbound>('/inbound/get', {
    params: { id },
  });
}

export function createInbound(data: ProductionRawPurchaseApi.Inbound) {
  return requestClient.post('/inbound/create', data);
}

export function approveInbound(id: number) {
  return requestClient.put('/inbound/approve', null, { params: { id } });
}

export function deleteInbound(id: number) {
  return requestClient.delete('/inbound/delete', { params: { id } });
}

export function getInboundLines(inboundId: number) {
  return requestClient.get<ProductionRawPurchaseApi.InboundLine[]>(
    '/inbound/lines',
    { params: { inboundId } },
  );
}

export function createInspection(data: ProductionRawPurchaseApi.Inspection) {
  return requestClient.post('/production/raw/inspection/create', data);
}

export function completeInspection(id: number, result: number) {
  return requestClient.put('/inspection/complete', null, {
    params: { id, result },
  });
}

export function getInspection(id: number) {
  return requestClient.get<ProductionRawPurchaseApi.Inspection>(
    '/inspection/get',
    { params: { id } },
  );
}

export function getInspectionDetails(inspectionId: number) {
  return requestClient.get<ProductionRawPurchaseApi.InspectionDetail[]>(
    '/inspection/details',
    { params: { inspectionId } },
  );
}

export function addInspectionDetail(
  data: ProductionRawPurchaseApi.InspectionDetail,
) {
  return requestClient.post('/inspection/detail/add', data);
}

export function createRelease(data: ProductionRawPurchaseApi.Release) {
  return requestClient.post('/production/raw/release/create', data);
}

export function getReleaseList(inboundId: number) {
  return requestClient.get<ProductionRawPurchaseApi.Release[]>(
    '/release/list',
    { params: { inboundId } },
  );
}

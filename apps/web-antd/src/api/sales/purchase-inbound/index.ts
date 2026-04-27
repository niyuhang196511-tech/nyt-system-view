import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesPurchaseInboundApi {
  export interface PurchaseInboundLine {
    id?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    batchNo: string;
    quantity: number;
    unitPrice: number;
    productionDate?: string;
    expiryDate?: string;
    registrationNo?: string;
    registrationExpiryDate?: string;
    qtyMatch?: boolean;
    packagingMatch?: boolean;
    expiryMatch?: boolean;
    transportMatch?: boolean;
    factoryInspectionReport?: string;
    customsDeclaration?: string;
    commodityInspectionReport?: string;
    disinfectionCertificate?: string;
    seq?: number;
  }

  export interface PurchaseInbound {
    id?: number;
    orderDate: string;
    orderNo: string;
    supplierId: number;
    supplierName?: string;
    salesmanId?: number;
    salesmanName?: string;
    remark?: string;
    status: number;
    totalAmount: number;
    lines: PurchaseInboundLine[];
  }

  export interface PurchaseInboundPageParam extends PageParam {
    orderNo?: string;
    status?: number;
    supplierId?: number;
  }
}

export function getPurchaseInboundPage(
  params: SalesPurchaseInboundApi.PurchaseInboundPageParam,
) {
  return requestClient.get<PageResult<SalesPurchaseInboundApi.PurchaseInbound>>(
    '/sales/purchase-inbound/page',
    { params },
  );
}

export function getPurchaseInbound(id: number) {
  return requestClient.get<SalesPurchaseInboundApi.PurchaseInbound>(
    '/sales/purchase-inbound/get',
    { params: { id } },
  );
}

export function createPurchaseInbound(
  data: SalesPurchaseInboundApi.PurchaseInbound,
) {
  return requestClient.post('/sales/purchase-inbound/create', data);
}

export function updatePurchaseInbound(
  data: SalesPurchaseInboundApi.PurchaseInbound,
) {
  return requestClient.put('/sales/purchase-inbound/update', data);
}

export function deletePurchaseInbound(id: number) {
  return requestClient.delete('/sales/purchase-inbound/delete', {
    params: { id },
  });
}

export function approvePurchaseInbound(id: number) {
  return requestClient.put('/sales/purchase-inbound/approve', null, {
    params: { id },
  });
}

export function cancelApprovePurchaseInbound(id: number) {
  return requestClient.put('/sales/purchase-inbound/cancel-approve', null, {
    params: { id },
  });
}

export function generatePurchaseInboundNumber(
  prefix: string,
  orderDate: string,
) {
  return requestClient.get<string>(
    '/sales/purchase-inbound/generate-order-number',
    { params: { prefix, orderDate } },
  );
}

export function getAvailableBySupplier(supplierId: number) {
  return requestClient.get<SalesPurchaseInboundApi.PurchaseInbound[]>(
    '/sales/purchase-inbound/available-by-supplier',
    { params: { supplierId } },
  );
}

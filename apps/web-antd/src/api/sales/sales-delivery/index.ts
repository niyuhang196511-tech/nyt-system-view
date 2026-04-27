import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesSalesDeliveryApi {
  export interface SalesDeliveryLine {
    id?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    batchNo: string;
    outQty: number;
    unitPrice: number;
    unit?: string;
    productionDate?: string;
    expiryDate?: string;
    manufacturerName?: string;
    registrationNo?: string;
    registrationExpiryDate?: string;
    qtyMatch?: boolean;
    packagingMatch?: boolean;
    expiryMatch?: boolean;
    transportMatch?: boolean;
    seq?: number;
  }

  export interface SalesDelivery {
    id?: number;
    orderDate: string;
    orderNo: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    salesmanName?: string;
    remark?: string;
    status: number;
    totalAmount: number;
    lines: SalesDeliveryLine[];
  }

  export interface SalesDeliveryPageParam extends PageParam {
    orderNo?: string;
    status?: number;
    customerId?: number;
  }
}

export function getSalesDeliveryPage(
  params: SalesSalesDeliveryApi.SalesDeliveryPageParam,
) {
  return requestClient.get<PageResult<SalesSalesDeliveryApi.SalesDelivery>>(
    '/sales/sales-delivery/page',
    { params },
  );
}

export function getSalesDelivery(id: number) {
  return requestClient.get<SalesSalesDeliveryApi.SalesDelivery>(
    '/sales/sales-delivery/get',
    { params: { id } },
  );
}

export function createSalesDelivery(data: SalesSalesDeliveryApi.SalesDelivery) {
  return requestClient.post('/sales/sales-delivery/create', data);
}

export function updateSalesDelivery(data: SalesSalesDeliveryApi.SalesDelivery) {
  return requestClient.put('/sales/sales-delivery/update', data);
}

export function deleteSalesDelivery(id: number) {
  return requestClient.delete('/sales/sales-delivery/delete', {
    params: { id },
  });
}

export function approveSalesDelivery(id: number) {
  return requestClient.put('/sales/sales-delivery/approve', null, {
    params: { id },
  });
}

export function cancelApproveSalesDelivery(id: number) {
  return requestClient.put('/sales/sales-delivery/cancel-approve', null, {
    params: { id },
  });
}

export function generateSalesDeliveryNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>(
    '/sales/sales-delivery/generate-order-number',
    { params: { prefix, orderDate } },
  );
}

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesSalesReturnApi {
  export interface SalesReturnLine {
    id?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    batchNo?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    remark?: string;
    seq?: number;
  }

  export interface SalesReturn {
    id?: number;
    orderDate: string;
    orderNo: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    remark?: string;
    status: number;
    totalAmount: number;
    lines: SalesReturnLine[];
  }

  export interface SalesReturnPageParam extends PageParam {
    orderNo?: string;
    status?: number;
    customerId?: number;
  }
}

export function getSalesReturnPage(
  params: SalesSalesReturnApi.SalesReturnPageParam,
) {
  return requestClient.get<PageResult<SalesSalesReturnApi.SalesReturn>>(
    '/sales/sales-return/page',
    { params },
  );
}

export function getSalesReturn(id: number) {
  return requestClient.get<SalesSalesReturnApi.SalesReturn>(
    '/sales/sales-return/get',
    { params: { id } },
  );
}

export function createSalesReturn(data: SalesSalesReturnApi.SalesReturn) {
  return requestClient.post('/sales/sales-return/create', data);
}

export function updateSalesReturn(data: SalesSalesReturnApi.SalesReturn) {
  return requestClient.put('/sales/sales-return/update', data);
}

export function deleteSalesReturn(id: number) {
  return requestClient.delete('/sales/sales-return/delete', {
    params: { id },
  });
}

export function approveSalesReturn(id: number) {
  return requestClient.put('/sales/sales-return/approve', null, {
    params: { id },
  });
}

export function cancelApproveSalesReturn(id: number) {
  return requestClient.put('/sales/sales-return/cancel-approve', null, {
    params: { id },
  });
}

export function generateSalesReturnNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>(
    '/sales/sales-return/generate-order-number',
    { params: { prefix, orderDate } },
  );
}

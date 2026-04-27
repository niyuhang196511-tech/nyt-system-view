import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesSalesOrderApi {
  export interface SalesOrderLine {
    id?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    quantity: number;
    unit?: string;
    unitPrice: number;
    totalPrice: number;
    currentStock?: number;
    seq?: number;
  }

  export interface SalesOrder {
    id?: number;
    orderDate: string;
    orderNo: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    salesmanName?: string;
    paymentMethod: number;
    invoiceType: number;
    remark?: string;
    status: number;
    totalAmount: number;
    lines: SalesOrderLine[];
  }

  export interface SalesOrderPageParam extends PageParam {
    orderNo?: string;
    status?: number;
    customerId?: number;
  }
}

export function getSalesOrderPage(
  params: SalesSalesOrderApi.SalesOrderPageParam,
) {
  return requestClient.get<PageResult<SalesSalesOrderApi.SalesOrder>>(
    '/sales/sales-order/page',
    { params },
  );
}

export function getSalesOrder(id: number) {
  return requestClient.get<SalesSalesOrderApi.SalesOrder>(
    '/sales/sales-order/get',
    { params: { id } },
  );
}

export function createSalesOrder(data: SalesSalesOrderApi.SalesOrder) {
  return requestClient.post('/sales/sales-order/create', data);
}

export function updateSalesOrder(data: SalesSalesOrderApi.SalesOrder) {
  return requestClient.put('/sales/sales-order/update', data);
}

export function deleteSalesOrder(id: number) {
  return requestClient.delete('/sales/sales-order/delete', {
    params: { id },
  });
}

export function approveSalesOrder(id: number) {
  return requestClient.put('/sales/sales-order/approve', null, {
    params: { id },
  });
}

export function cancelApproveSalesOrder(id: number) {
  return requestClient.put('/sales/sales-order/cancel-approve', null, {
    params: { id },
  });
}

export function generateSalesOrderNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>('/sales/sales-order/generate-order-number', {
    params: { prefix, orderDate },
  });
}

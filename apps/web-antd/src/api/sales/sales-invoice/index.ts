import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesSalesInvoiceApi {
  export interface SalesInvoiceLine {
    id?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    deliveryOrderId?: number;
    seq?: number;
  }

  export interface SalesInvoice {
    id?: number;
    orderDate: string;
    orderNo: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    invoiceType: number;
    remark?: string;
    status: number;
    totalAmount: number;
    deliveryOrderIds?: number[];
    lines: SalesInvoiceLine[];
  }

  export interface SalesInvoicePageParam extends PageParam {
    orderNo?: string;
    status?: number;
    customerId?: number;
  }
}

export function getSalesInvoicePage(
  params: SalesSalesInvoiceApi.SalesInvoicePageParam,
) {
  return requestClient.get<PageResult<SalesSalesInvoiceApi.SalesInvoice>>(
    '/sales/sales-invoice/page',
    { params },
  );
}

export function getSalesInvoice(id: number) {
  return requestClient.get<SalesSalesInvoiceApi.SalesInvoice>(
    '/sales/sales-invoice/get',
    { params: { id } },
  );
}

export function createSalesInvoice(data: SalesSalesInvoiceApi.SalesInvoice) {
  return requestClient.post('/sales/sales-invoice/create', data);
}

export function updateSalesInvoice(data: SalesSalesInvoiceApi.SalesInvoice) {
  return requestClient.put('/sales/sales-invoice/update', data);
}

export function deleteSalesInvoice(id: number) {
  return requestClient.delete('/sales/sales-invoice/delete', {
    params: { id },
  });
}

export function approveSalesInvoice(id: number) {
  return requestClient.put('/sales/sales-invoice/approve', null, {
    params: { id },
  });
}

export function cancelApproveSalesInvoice(id: number) {
  return requestClient.put('/sales/sales-invoice/cancel-approve', null, {
    params: { id },
  });
}

export function generateSalesInvoiceNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>(
    '/sales/sales-invoice/generate-order-number',
    { params: { prefix, orderDate } },
  );
}

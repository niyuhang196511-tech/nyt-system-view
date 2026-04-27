import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesPurchaseOrderApi {
  export interface PurchaseOrderLine {
    id?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    seq?: number;
  }

  export interface PurchaseOrder {
    id?: number;
    orderDate: string;
    orderNo: string;
    supplierId: number;
    supplierName?: string;
    salesmanId?: number;
    salesmanName?: string;
    paymentMethod: number; // 0=先货后款, 1=先款后货
    invoiceType: number; // 0=专票, 1=普票
    remark?: string;
    status: number; // 0=待审核, 1=审核通过
    totalAmount: number;
    lines: PurchaseOrderLine[];
  }

  export interface PurchaseOrderPageParam extends PageParam {
    orderNo?: string;
    status?: number;
    supplierId?: number;
  }
}

export function getPurchaseOrderPage(
  params: SalesPurchaseOrderApi.PurchaseOrderPageParam,
) {
  return requestClient.get<PageResult<SalesPurchaseOrderApi.PurchaseOrder>>(
    '/sales/purchase-order/page',
    { params },
  );
}

export function getPurchaseOrder(id: number) {
  return requestClient.get<SalesPurchaseOrderApi.PurchaseOrder>(
    '/sales/purchase-order/get',
    { params: { id } },
  );
}

export function createPurchaseOrder(data: SalesPurchaseOrderApi.PurchaseOrder) {
  return requestClient.post('/sales/purchase-order/create', data);
}

export function updatePurchaseOrder(data: SalesPurchaseOrderApi.PurchaseOrder) {
  return requestClient.put('/sales/purchase-order/update', data);
}

export function deletePurchaseOrder(id: number) {
  return requestClient.delete('/sales/purchase-order/delete', {
    params: { id },
  });
}

export function approvePurchaseOrder(id: number) {
  return requestClient.put('/sales/purchase-order/approve', null, {
    params: { id },
  });
}

export function cancelApprovePurchaseOrder(id: number) {
  return requestClient.put('/sales/purchase-order/cancel-approve', null, {
    params: { id },
  });
}

export function generatePurchaseOrderNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>(
    '/sales/purchase-order/generate-order-number',
    { params: { prefix, orderDate } },
  );
}

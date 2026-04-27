import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesPurchaseReturnApi {
  export interface PurchaseReturnLine {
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

  export interface PurchaseReturn {
    id?: number;
    orderDate: string;
    orderNo: string;
    supplierId: number;
    supplierName?: string;
    salesmanId?: number;
    remark?: string;
    status: number;
    totalAmount: number;
    lines: PurchaseReturnLine[];
  }

  export interface PurchaseReturnPageParam extends PageParam {
    orderNo?: string;
    status?: number;
    supplierId?: number;
  }
}

export function getPurchaseReturnPage(
  params: SalesPurchaseReturnApi.PurchaseReturnPageParam,
) {
  return requestClient.get<PageResult<SalesPurchaseReturnApi.PurchaseReturn>>(
    '/sales/purchase-return/page',
    { params },
  );
}

export function getPurchaseReturn(id: number) {
  return requestClient.get<SalesPurchaseReturnApi.PurchaseReturn>(
    '/sales/purchase-return/get',
    { params: { id } },
  );
}

export function createPurchaseReturn(
  data: SalesPurchaseReturnApi.PurchaseReturn,
) {
  return requestClient.post('/sales/purchase-return/create', data);
}

export function updatePurchaseReturn(
  data: SalesPurchaseReturnApi.PurchaseReturn,
) {
  return requestClient.put('/sales/purchase-return/update', data);
}

export function deletePurchaseReturn(id: number) {
  return requestClient.delete('/sales/purchase-return/delete', {
    params: { id },
  });
}

export function approvePurchaseReturn(id: number) {
  return requestClient.put('/sales/purchase-return/approve', null, {
    params: { id },
  });
}

export function cancelApprovePurchaseReturn(id: number) {
  return requestClient.put('/sales/purchase-return/cancel-approve', null, {
    params: { id },
  });
}

export function generatePurchaseReturnNumber(
  prefix: string,
  orderDate: string,
) {
  return requestClient.get<string>(
    '/sales/purchase-return/generate-order-number',
    { params: { prefix, orderDate } },
  );
}

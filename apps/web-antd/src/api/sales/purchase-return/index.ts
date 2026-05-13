import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesPurchaseReturnApi {
  export interface AvailableInboundLine {
    inboundId: number;
    inboundOrderNumber?: string;
    inboundOrderDate?: string;
    inboundLineId: number;
    productId?: number;
    productName?: string;
    modelId?: number;
    modelName?: string;
    batchNumber?: string;
    quantity?: number;
    availableQuantity?: number;
    unitId?: number;
    unitPrice?: number;
  }

  export interface PurchaseReturnLine {
    id?: number;
    inboundLineId?: number;
    sourceLineId?: number;
    productId?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    batchNumber?: string;
    batchNo?: string;
    quantity?: number;
    returnQuantity?: number;
    unitId?: number;
    unitName?: string;
    unit?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    unitPrice: number;
    totalPrice: number;
    remark?: string;
    seq?: number;
  }

  export interface PurchaseReturn {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    orderNo?: string;
    supplierId: number;
    supplierName?: string;
    salesmanId?: number;
    remark?: string;
    status: number;
    totalAmount: number;
    lines: PurchaseReturnLine[];
  }

  export interface PurchaseReturnPageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    status?: number;
    supplierId?: number;
  }
}

function normalizeLine(line: Record<string, any>): SalesPurchaseReturnApi.PurchaseReturnLine {
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.inboundLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    batchNo: line.batchNo ?? line.batchNumber,
    quantity: line.unitQuantity ?? line.quantity ?? line.returnQuantity,
    returnQuantity: line.returnQuantity ?? line.baseQuantity ?? line.quantity,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity:
      line.unitQuantity ?? line.quantity ?? line.returnQuantity ?? 0,
    baseQuantity:
      line.baseQuantity ??
      line.returnQuantity ??
      (line.unitQuantity ?? line.quantity ?? line.returnQuantity ?? 0) *
        (line.unitConversion ?? 1),
  } as SalesPurchaseReturnApi.PurchaseReturnLine;
}

function normalizeOrder(item: Record<string, any>): SalesPurchaseReturnApi.PurchaseReturn {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    lines: Array.isArray(item.lines) ? item.lines.map(normalizeLine) : [],
  } as SalesPurchaseReturnApi.PurchaseReturn;
}

function toRequestLine(line: SalesPurchaseReturnApi.PurchaseReturnLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(
    line.unitQuantity ?? line.returnQuantity ?? line.quantity ?? 0,
  );
  const baseQuantity = Number(
    line.baseQuantity ?? line.returnQuantity ?? unitQuantity * unitConversion,
  );
  return {
    ...line,
    inboundLineId: line.inboundLineId ?? line.sourceLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    returnQuantity: baseQuantity,
    unitName: line.unitName ?? line.unit,
    unitConversion,
    unitQuantity,
    baseQuantity,
  };
}

function toRequest(data: SalesPurchaseReturnApi.PurchaseReturn) {
  return {
    ...data,
    orderNumber: data.orderNumber ?? data.orderNo,
    lines: (data.lines ?? []).map(toRequestLine),
  };
}

export async function getPurchaseReturnPage(
  params: SalesPurchaseReturnApi.PurchaseReturnPageParam,
) {
  const result = await requestClient.get<PageResult<Record<string, any>>>(
    '/sales/purchase-return/page',
    {
      params: {
        ...params,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
  return {
    ...result,
    list: (result.list ?? []).map(normalizeOrder),
  } as PageResult<SalesPurchaseReturnApi.PurchaseReturn>;
}

export async function getPurchaseReturn(id: number) {
  const result = await requestClient.get<Record<string, any>>('/sales/purchase-return/get', {
    params: { id },
  });
  return normalizeOrder(result);
}

export function createPurchaseReturn(data: SalesPurchaseReturnApi.PurchaseReturn) {
  const payload = toRequest(data) as Record<string, any>;
  delete payload.orderNumber;
  delete payload.orderNo;
  return requestClient.post('/sales/purchase-return/create', payload);
}

export function updatePurchaseReturn(data: SalesPurchaseReturnApi.PurchaseReturn) {
  return requestClient.put('/sales/purchase-return/update', toRequest(data));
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

export function generatePurchaseReturnNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>('/sales/purchase-return/generate-order-number', {
    params: { prefix, orderDate },
  });
}

export function getAvailableInboundLinesBySupplier(
  supplierId: number,
  currentReturnId?: number,
) {
  return requestClient.get<SalesPurchaseReturnApi.AvailableInboundLine[]>(
    '/sales/purchase-return/available-inbound-lines',
    { params: { supplierId, currentReturnId } },
  );
}

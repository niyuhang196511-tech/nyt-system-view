import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';
import type { SalesSalesDeliveryApi } from '#/api/sales/sales-delivery';

export namespace SalesSalesReturnApi {
  export interface AvailableSourceLine {
    deliveryId: number;
    deliveryOrderNumber?: string;
    deliveryOrderDate?: string;
    deliveryLineId: number;
    sourcePurchaseReturnLineId?: number;
    productId?: number;
    productName?: string;
    modelId?: number;
    modelName?: string;
    batchNumber?: string;
    quantity?: number;
    availableQuantity?: number;
    returnQuantity?: number;
    unitId?: number;
    unitName?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    unitPrice?: number;
    registrationId?: number;
    regNumber?: string;
  }

  export interface AvailableSourceOrder {
    returnType: number;
    sourceOrderId: number;
    sourceOrderNumber?: string;
    sourceOrderDate?: string;
    customerId?: number;
    customerName?: string;
    totalAmount?: number;
    lines: AvailableSourceLine[];
  }

  export interface SalesReturnLine {
    id?: number;
    deliveryLineId?: number;
    sourcePurchaseReturnLineId?: number;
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
    registrationId?: number;
    regNumber?: string;
    availableQuantity?: number;
    remark?: string;
    seq?: number;
  }

  export interface SalesReturn {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    orderNo?: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    remark?: string;
    status: number;
    totalAmount: number;
    returnType?: number;
    sourceOrderId?: number;
    sourceOrderNumber?: string;
    sourceOrderDate?: string;
    lines: SalesReturnLine[];
  }

  export interface SalesReturnPageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    modelName?: string;
    status?: number;
    customerId?: number;
  }

  export interface AdjacentReturn {
    previousId?: number;
    nextId?: number;
  }
}

function normalizeLine(
  line: Record<string, any>,
): SalesSalesReturnApi.SalesReturnLine {
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.deliveryLineId,
    sourcePurchaseReturnLineId: line.sourcePurchaseReturnLineId,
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
  } as SalesSalesReturnApi.SalesReturnLine;
}

function normalizeOrder(
  item: Record<string, any>,
): SalesSalesReturnApi.SalesReturn {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    lines: Array.isArray(item.lines)
      ? item.lines.map((line) => normalizeLine(line))
      : [],
  } as SalesSalesReturnApi.SalesReturn;
}

function toRequestLine(line: SalesSalesReturnApi.SalesReturnLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(
    line.unitQuantity ?? line.returnQuantity ?? line.quantity ?? 0,
  );
  const baseQuantity = Number(
    line.baseQuantity ?? line.returnQuantity ?? unitQuantity * unitConversion,
  );
  return {
    ...line,
    deliveryLineId: line.deliveryLineId ?? line.sourceLineId,
    sourcePurchaseReturnLineId: line.sourcePurchaseReturnLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    returnQuantity: baseQuantity,
    unitName: line.unitName ?? line.unit,
    unitConversion,
    unitQuantity,
    baseQuantity,
  };
}

function toRequest(data: SalesSalesReturnApi.SalesReturn) {
  return {
    ...data,
    orderNumber: data.orderNumber ?? data.orderNo,
    lines: (data.lines ?? []).map((line) => toRequestLine(line)),
  };
}

export async function getSalesReturnPage(
  params: SalesSalesReturnApi.SalesReturnPageParam,
) {
  const result = await requestClient.get<PageResult<Record<string, any>>>(
    '/sales/sales-return/page',
    {
      params: {
        ...params,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
  return {
    ...result,
    list: (result.list ?? []).map((item) => normalizeOrder(item)),
  } as PageResult<SalesSalesReturnApi.SalesReturn>;
}

export async function getSalesReturn(id: number) {
  const result = await requestClient.get<Record<string, any>>(
    '/sales/sales-return/get',
    {
      params: { id },
    },
  );
  return normalizeOrder(result);
}

export function getSalesReturnAdjacent(
  id: number,
  params: SalesSalesReturnApi.SalesReturnPageParam,
) {
  return requestClient.get<SalesSalesReturnApi.AdjacentReturn>(
    '/sales/sales-return/adjacent',
    {
      params: {
        ...params,
        id,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
}

export function createSalesReturn(data: SalesSalesReturnApi.SalesReturn) {
  const payload = toRequest(data) as Record<string, any>;
  delete payload.orderNumber;
  delete payload.orderNo;
  return requestClient.post('/sales/sales-return/create', payload);
}

export function updateSalesReturn(data: SalesSalesReturnApi.SalesReturn) {
  const payload = toRequest(data) as Record<string, any>;
  return requestClient.put('/sales/sales-return/update', payload);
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

export function getAvailableSalesDeliveryOrders(currentReturnId?: number) {
  return requestClient.get<SalesSalesReturnApi.AvailableSourceOrder[]>(
    '/sales/sales-return/available-sales-delivery-orders',
    { params: { currentReturnId } },
  );
}

export function getAvailablePurchaseReturnOrders(currentReturnId?: number) {
  return requestClient.get<SalesSalesReturnApi.AvailableSourceOrder[]>(
    '/sales/sales-return/available-purchase-return-orders',
    { params: { currentReturnId } },
  );
}

export function getSalesReturnPrintPreview(id: number) {
  return requestClient.get<SalesSalesDeliveryApi.DeliveryNotePreview>(
    '/sales/sales-return/print-preview',
    { params: { id } },
  );
}

export function generateSalesReturnNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>(
    '/sales/sales-return/generate-order-number',
    {
      params: { prefix, orderDate },
    },
  );
}

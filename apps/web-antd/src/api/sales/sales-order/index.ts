import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesSalesOrderApi {
  export interface SalesOrderLine {
    id?: number;
    sourceLineId?: number;
    productId?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    quantity: number;
    unitId?: number;
    unitName?: string;
    unit?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    unitPrice: number;
    totalPrice: number;
    currentStock?: number;
    seq?: number;
  }

  export interface SalesOrder {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    orderNo?: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    salesmanName?: string;
    paymentMethod: number;
    invoiceType: number;
    remark?: string;
    status: number;
    totalAmount: number;
    sourcePurchaseOrderId?: number;
    sourcePurchaseOrderIds?: number[];
    lines: SalesOrderLine[];
  }

  export interface SalesOrderPageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    status?: number;
    customerId?: number;
  }
}

function normalizeLine(line: Record<string, any>): SalesSalesOrderApi.SalesOrderLine {
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.sourcePurchaseLineId,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity: line.unitQuantity ?? line.quantity ?? 0,
    baseQuantity:
      line.baseQuantity ?? (line.unitQuantity ?? line.quantity ?? 0) * (line.unitConversion ?? 1),
  } as SalesSalesOrderApi.SalesOrderLine;
}

function normalizeOrder(item: Record<string, any>): SalesSalesOrderApi.SalesOrder {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    sourcePurchaseOrderIds:
      item.sourcePurchaseOrderIds ??
      (item.sourcePurchaseOrderId ? [item.sourcePurchaseOrderId] : []),
    sourcePurchaseOrderId:
      item.sourcePurchaseOrderId ??
      (Array.isArray(item.sourcePurchaseOrderIds) &&
      item.sourcePurchaseOrderIds.length > 0
        ? item.sourcePurchaseOrderIds[0]
        : undefined),
    lines: Array.isArray(item.lines) ? item.lines.map(normalizeLine) : [],
  } as SalesSalesOrderApi.SalesOrder;
}

function toRequestLine(line: SalesSalesOrderApi.SalesOrderLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(line.unitQuantity ?? line.quantity ?? 0);
  const baseQuantity = Number(line.baseQuantity ?? unitQuantity * unitConversion);
  return {
    ...line,
    sourcePurchaseLineId: line.sourceLineId,
    quantity: baseQuantity,
    unitName: line.unitName ?? line.unit,
    unitConversion,
    unitQuantity,
    baseQuantity,
  };
}

function toRequest(data: SalesSalesOrderApi.SalesOrder) {
  return {
    ...data,
    orderNumber: data.orderNumber ?? data.orderNo,
    sourcePurchaseOrderIds:
      data.sourcePurchaseOrderIds ??
      (data.sourcePurchaseOrderId ? [data.sourcePurchaseOrderId] : []),
    sourcePurchaseOrderId:
      data.sourcePurchaseOrderId ??
      (data.sourcePurchaseOrderIds && data.sourcePurchaseOrderIds.length > 0
        ? data.sourcePurchaseOrderIds[0]
        : undefined),
    lines: (data.lines ?? []).map(toRequestLine),
  };
}

export async function getSalesOrderPage(params: SalesSalesOrderApi.SalesOrderPageParam) {
  const result = await requestClient.get<PageResult<Record<string, any>>>(
    '/sales/sales-order/page',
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
  } as PageResult<SalesSalesOrderApi.SalesOrder>;
}

export async function getSalesOrder(id: number) {
  const result = await requestClient.get<Record<string, any>>('/sales/sales-order/get', {
    params: { id },
  });
  return normalizeOrder(result);
}

export function createSalesOrder(data: SalesSalesOrderApi.SalesOrder) {
  return requestClient.post('/sales/sales-order/create', toRequest(data));
}

export function updateSalesOrder(data: SalesSalesOrderApi.SalesOrder) {
  return requestClient.put('/sales/sales-order/update', toRequest(data));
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

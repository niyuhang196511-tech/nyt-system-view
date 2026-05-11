import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesPurchaseOrderApi {
  export interface PurchaseOrderLine {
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
    seq?: number;
  }

  export interface PurchaseOrder {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    orderNo?: string;
    supplierId: number;
    supplierName?: string;
    salesmanId?: number;
    salesmanName?: string;
    paymentMethod: number;
    invoiceType: number;
    remark?: string;
    status: number;
    totalAmount: number;
    sourceSalesDeliveryIds?: number[];
    lines: PurchaseOrderLine[];
  }

  export interface PurchaseOrderPageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    status?: number;
    supplierId?: number;
  }
}

function toBackEnum(val?: number) {
  if (val == null) {
    return val;
  }
  return val <= 0 ? val + 1 : val;
}

function toFrontEnum(val?: number) {
  if (val == null) {
    return val;
  }
  return val >= 1 ? val - 1 : val;
}

function normalizeLine(line: Record<string, any>): SalesPurchaseOrderApi.PurchaseOrderLine {
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.sourceDeliveryLineId,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity: line.unitQuantity ?? line.quantity ?? 0,
    baseQuantity:
      line.baseQuantity ?? (line.unitQuantity ?? line.quantity ?? 0) * (line.unitConversion ?? 1),
  } as SalesPurchaseOrderApi.PurchaseOrderLine;
}

function normalizeOrder(item: Record<string, any>): SalesPurchaseOrderApi.PurchaseOrder {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    sourceSalesDeliveryIds:
      item.sourceSalesDeliveryIds ??
      (item.sourceSalesDeliveryId ? [item.sourceSalesDeliveryId] : []),
    paymentMethod: toFrontEnum(item.paymentMethod) ?? 0,
    invoiceType: toFrontEnum(item.invoiceType) ?? 0,
    lines: Array.isArray(item.lines) ? item.lines.map(normalizeLine) : [],
  } as SalesPurchaseOrderApi.PurchaseOrder;
}

function toRequestLine(line: SalesPurchaseOrderApi.PurchaseOrderLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(line.unitQuantity ?? line.quantity ?? 0);
  const baseQuantity = Number(line.baseQuantity ?? unitQuantity * unitConversion);
  return {
    ...line,
    sourceDeliveryLineId: line.sourceLineId,
    quantity: baseQuantity,
    unitName: line.unitName ?? line.unit,
    unitConversion,
    unitQuantity,
    baseQuantity,
  };
}

function toRequest(data: SalesPurchaseOrderApi.PurchaseOrder) {
  return {
    ...data,
    orderNumber: data.orderNumber ?? data.orderNo,
    sourceSalesDeliveryIds: data.sourceSalesDeliveryIds ?? [],
    paymentMethod: toBackEnum(data.paymentMethod),
    invoiceType: toBackEnum(data.invoiceType),
    lines: (data.lines ?? []).map(toRequestLine),
  };
}

export async function getPurchaseOrderPage(
  params: SalesPurchaseOrderApi.PurchaseOrderPageParam,
) {
  const result = await requestClient.get<PageResult<Record<string, any>>>(
    '/sales/purchase-order/page',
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
  } as PageResult<SalesPurchaseOrderApi.PurchaseOrder>;
}

export async function getPurchaseOrder(id: number) {
  const result = await requestClient.get<Record<string, any>>('/sales/purchase-order/get', {
    params: { id },
  });
  return normalizeOrder(result);
}

export function createPurchaseOrder(data: SalesPurchaseOrderApi.PurchaseOrder) {
  return requestClient.post('/sales/purchase-order/create', toRequest(data));
}

export function updatePurchaseOrder(data: SalesPurchaseOrderApi.PurchaseOrder) {
  return requestClient.put('/sales/purchase-order/update', toRequest(data));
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
  return requestClient.get<string>('/sales/purchase-order/generate-order-number', {
    params: { prefix, orderDate },
  });
}

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesSalesDeliveryApi {
  export interface SalesDeliveryLine {
    id?: number;
    sourceLineId?: number;
    productId?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    batchNumber?: string;
    batchNo?: string;
    quantity?: number;
    outQty?: number;
    unitId?: number;
    unitName?: string;
    unit?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    unitPrice: number;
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
    orderNumber?: string;
    orderNo?: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    salesmanName?: string;
    remark?: string;
    status: number;
    totalAmount: number;
    salesOrderId?: number;
    sourceSalesOrderIds?: number[];
    lines: SalesDeliveryLine[];
  }

  export interface SalesDeliveryPageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    status?: number;
    customerId?: number;
  }
}

function normalizeLine(
  line: Record<string, any>,
): SalesSalesDeliveryApi.SalesDeliveryLine {
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.sourceSalesOrderLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    batchNo: line.batchNo ?? line.batchNumber,
    quantity: line.quantity ?? line.baseQuantity ?? line.outQty,
    outQty: line.outQty ?? line.unitQuantity ?? line.quantity ?? 0,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity: line.unitQuantity ?? line.outQty ?? line.quantity ?? 0,
    baseQuantity:
      line.baseQuantity ??
      line.quantity ??
      (line.outQty ?? 0) * (line.unitConversion ?? 1),
    registrationNo: line.registrationNo ?? line.regNumber,
    registrationExpiryDate:
      line.registrationExpiryDate ?? line.regExpiryDate ?? undefined,
    qtyMatch:
      typeof line.qtyMatch === 'boolean'
        ? line.qtyMatch
        : line.quantityMatch === 1,
    packagingMatch:
      typeof line.packagingMatch === 'boolean'
        ? line.packagingMatch
        : line.packageMatch === 1,
    expiryMatch:
      typeof line.expiryMatch === 'boolean'
        ? line.expiryMatch
        : line.validityMatch === 1,
    transportMatch:
      typeof line.transportMatch === 'boolean'
        ? line.transportMatch
        : line.transportMatch === 1,
  } as SalesSalesDeliveryApi.SalesDeliveryLine;
}

function normalizeDelivery(
  item: Record<string, any>,
): SalesSalesDeliveryApi.SalesDelivery {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    sourceSalesOrderIds:
      item.sourceSalesOrderIds ??
      (item.salesOrderId ? [item.salesOrderId] : []),
    salesOrderId:
      item.salesOrderId ??
      (Array.isArray(item.sourceSalesOrderIds) &&
      item.sourceSalesOrderIds.length > 0
        ? item.sourceSalesOrderIds[0]
        : undefined),
    lines: Array.isArray(item.lines) ? item.lines.map(normalizeLine) : [],
  } as SalesSalesDeliveryApi.SalesDelivery;
}

function toRequestLine(line: SalesSalesDeliveryApi.SalesDeliveryLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(line.unitQuantity ?? line.outQty ?? line.quantity ?? 0);
  const baseQuantity = Number(line.baseQuantity ?? unitQuantity * unitConversion);
  return {
    ...line,
    sourceSalesOrderLineId: line.sourceLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    quantity: baseQuantity,
    unitName: line.unitName ?? line.unit,
    unitConversion,
    unitQuantity,
    baseQuantity,
    regNumber: line.registrationNo,
    regExpiryDate: line.registrationExpiryDate,
    quantityMatch:
      typeof line.qtyMatch === 'boolean' ? (line.qtyMatch ? 1 : 0) : undefined,
    packageMatch:
      typeof line.packagingMatch === 'boolean'
        ? line.packagingMatch
          ? 1
          : 0
        : undefined,
    validityMatch:
      typeof line.expiryMatch === 'boolean'
        ? line.expiryMatch
          ? 1
          : 0
        : undefined,
    transportMatch:
      typeof line.transportMatch === 'boolean'
        ? line.transportMatch
          ? 1
          : 0
        : undefined,
  };
}

function toRequest(
  data: SalesSalesDeliveryApi.SalesDelivery,
): Record<string, any> {
  return {
    ...data,
    orderNumber: data.orderNumber ?? data.orderNo,
    sourceSalesOrderIds:
      data.sourceSalesOrderIds ??
      (data.salesOrderId ? [data.salesOrderId] : []),
    salesOrderId:
      data.salesOrderId ??
      (data.sourceSalesOrderIds && data.sourceSalesOrderIds.length > 0
        ? data.sourceSalesOrderIds[0]
        : undefined),
    lines: (data.lines ?? []).map(toRequestLine),
  };
}

export async function getSalesDeliveryPage(
  params: SalesSalesDeliveryApi.SalesDeliveryPageParam,
) {
  const result = await requestClient.get<PageResult<Record<string, any>>>(
    '/sales/delivery/page',
    {
      params: {
        ...params,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
  return {
    ...result,
    list: (result.list ?? []).map(normalizeDelivery),
  } as PageResult<SalesSalesDeliveryApi.SalesDelivery>;
}

export async function getSalesDelivery(id: number) {
  const result = await requestClient.get<Record<string, any>>('/sales/delivery/get', {
    params: { id },
  });
  return normalizeDelivery(result);
}

export function createSalesDelivery(data: SalesSalesDeliveryApi.SalesDelivery) {
  const payload = toRequest(data) as Record<string, any>;
  delete payload.orderNumber;
  delete payload.orderNo;
  return requestClient.post('/sales/delivery/create', payload);
}

export function updateSalesDelivery(data: SalesSalesDeliveryApi.SalesDelivery) {
  return requestClient.put('/sales/delivery/update', toRequest(data));
}

export function deleteSalesDelivery(id: number) {
  return requestClient.delete('/sales/delivery/delete', {
    params: { id },
  });
}

export function approveSalesDelivery(id: number) {
  return requestClient.put('/sales/delivery/approve', null, {
    params: { id },
  });
}

export function cancelApproveSalesDelivery(id: number) {
  return requestClient.put('/sales/delivery/cancel-approve', null, {
    params: { id },
  });
}

export function generateSalesDeliveryNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>('/sales/delivery/generate-order-number', {
    params: { prefix, orderDate },
  });
}

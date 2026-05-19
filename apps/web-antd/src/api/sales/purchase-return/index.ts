import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesPurchaseReturnApi {
  export interface AvailableInboundLine {
    inboundId: number;
    inboundOrderNumber?: string;
    inboundOrderDate?: string;
    inboundLineId: number;
    sourceSaleDeliveryId?: number;
    sourceSaleDeliveryOrderNumber?: string;
    sourceSaleDeliveryOrderDate?: string;
    productId?: number;
    productName?: string;
    modelId?: number;
    modelName?: string;
    batchNumber?: string;
    quantity?: number;
    availableQuantity?: number;
    unitId?: number;
    unitName?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    unitPrice?: number;
    selectable?: boolean;
    disabledReason?: string;
  }

  export interface AvailableInboundOrder {
    inboundId: number;
    inboundOrderNumber?: string;
    inboundOrderDate?: string;
    supplierId?: number;
    supplierName?: string;
    totalAmount?: number;
    lines: AvailableInboundLine[];
  }

  export interface PurchaseReturnLine {
    id?: number;
    inboundId?: number;
    inboundOrderNumber?: string;
    inboundOrderDate?: string;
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
    availableQuantity?: number;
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
    modelName?: string;
    status?: number;
    supplierId?: number;
  }

  export interface AdjacentPurchaseReturn {
    previousId?: number;
    nextId?: number;
  }
}

function normalizeLine(
  line: Record<string, any>,
): SalesPurchaseReturnApi.PurchaseReturnLine {
  const quantity =
    line.returnQuantity ??
    line.baseQuantity ??
    line.quantity ??
    line.unitQuantity ??
    0;
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.inboundLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    batchNo: line.batchNo ?? line.batchNumber,
    quantity,
    returnQuantity: quantity,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity: quantity,
    baseQuantity: quantity,
    availableQuantity: line.availableQuantity ?? quantity,
  } as SalesPurchaseReturnApi.PurchaseReturnLine;
}

function normalizeOrder(
  item: Record<string, any>,
): SalesPurchaseReturnApi.PurchaseReturn {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    lines: Array.isArray(item.lines)
      ? item.lines.map((line) => normalizeLine(line))
      : [],
  } as SalesPurchaseReturnApi.PurchaseReturn;
}

function toRequestLine(line: SalesPurchaseReturnApi.PurchaseReturnLine) {
  const returnQuantity = Number(line.returnQuantity ?? line.quantity ?? 0);
  return {
    ...line,
    inboundLineId: line.inboundLineId ?? line.sourceLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    returnQuantity,
    unitName: line.unitName ?? line.unit,
    unitQuantity: returnQuantity,
    baseQuantity: returnQuantity,
  };
}

function toRequest(data: SalesPurchaseReturnApi.PurchaseReturn) {
  return {
    ...data,
    orderNumber: data.orderNumber ?? data.orderNo,
    lines: (data.lines ?? []).map((line) => toRequestLine(line)),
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
    list: (result.list ?? []).map((item) => normalizeOrder(item)),
  } as PageResult<SalesPurchaseReturnApi.PurchaseReturn>;
}

export async function getPurchaseReturn(id: number) {
  const result = await requestClient.get<Record<string, any>>(
    '/sales/purchase-return/get',
    {
      params: { id },
    },
  );
  return normalizeOrder(result);
}

export function getPurchaseReturnAdjacent(
  id: number,
  params: SalesPurchaseReturnApi.PurchaseReturnPageParam,
) {
  return requestClient.get<SalesPurchaseReturnApi.AdjacentPurchaseReturn>(
    '/sales/purchase-return/adjacent',
    {
      params: {
        ...params,
        id,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
}

export function createPurchaseReturn(
  data: SalesPurchaseReturnApi.PurchaseReturn,
) {
  const payload = toRequest(data) as Record<string, any>;
  delete payload.orderNumber;
  delete payload.orderNo;
  return requestClient.post('/sales/purchase-return/create', payload);
}

export function updatePurchaseReturn(
  data: SalesPurchaseReturnApi.PurchaseReturn,
) {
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

export function getAvailableInboundOrdersBySupplier(
  supplierId: number,
  currentReturnId?: number,
) {
  return requestClient.get<SalesPurchaseReturnApi.AvailableInboundOrder[]>(
    '/sales/purchase-return/available-inbound-orders',
    { params: { supplierId, currentReturnId } },
  );
}

export function getAvailableInboundOrders(currentReturnId?: number) {
  return requestClient.get<SalesPurchaseReturnApi.AvailableInboundOrder[]>(
    '/sales/purchase-return/available-inbound-orders',
    { params: { currentReturnId } },
  );
}

export function generatePurchaseReturnNumber(
  prefix: string,
  orderDate: string,
) {
  return requestClient.get<string>(
    '/sales/purchase-return/generate-order-number',
    {
      params: { prefix, orderDate },
    },
  );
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

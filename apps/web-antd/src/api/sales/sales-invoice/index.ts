import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesSalesInvoiceApi {
  export interface SalesInvoiceLine {
    id?: number;
    sourceLineId?: number;
    deliveryLineId?: number;
    productId?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    quantity?: number;
    invoiceQuantity?: number;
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
    deliveryOrderId?: number;
    deliveryId?: number;
    deliveryOrderNumber?: string;
    deliveryOrderDate?: string;
    availableQuantity?: number;
    isVoided?: boolean;
    remark?: string;
    seq?: number;
  }

  export interface AvailableDeliveryLine {
    deliveryId: number;
    deliveryOrderNumber?: string;
    deliveryOrderDate?: string;
    deliveryLineId: number;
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
    registrationId?: number;
    regNumber?: string;
  }

  export interface AvailableDeliveryOrder {
    deliveryId: number;
    deliveryOrderNumber?: string;
    deliveryOrderDate?: string;
    customerId?: number;
    customerName?: string;
    totalAmount?: number;
    lines: AvailableDeliveryLine[];
  }

  export interface SalesInvoice {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    orderNo?: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    invoiceType: number;
    remark?: string;
    status: number;
    redStatus?: number;
    totalAmount: number;
    sourceSalesDeliveryIds?: number[];
    sourceSaleDeliveryId?: number;
    deliveryOrderIds?: number[];
    lines: SalesInvoiceLine[];
  }

  export interface SalesInvoicePageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    modelName?: string;
    status?: number;
    redStatus?: number;
    customerId?: number;
  }

  export interface AdjacentInvoice {
    previousId?: number;
    nextId?: number;
  }
}

function normalizeLine(
  line: Record<string, any>,
): SalesSalesInvoiceApi.SalesInvoiceLine {
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.deliveryLineId,
    deliveryLineId: line.deliveryLineId ?? line.sourceLineId,
    quantity: line.quantity ?? line.unitQuantity ?? line.invoiceQuantity ?? 0,
    invoiceQuantity:
      line.invoiceQuantity ?? line.baseQuantity ?? line.quantity ?? 0,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity:
      line.unitQuantity ?? line.quantity ?? line.invoiceQuantity ?? 0,
    baseQuantity:
      line.baseQuantity ??
      line.invoiceQuantity ??
      (line.unitQuantity ?? line.quantity ?? 0) * (line.unitConversion ?? 1),
  } as SalesSalesInvoiceApi.SalesInvoiceLine;
}

function normalizeInvoice(
  item: Record<string, any>,
): SalesSalesInvoiceApi.SalesInvoice {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    sourceSalesDeliveryIds:
      item.sourceSalesDeliveryIds ?? item.deliveryOrderIds ?? [],
    lines: Array.isArray(item.lines)
      ? item.lines.map((line) => normalizeLine(line))
      : [],
  } as SalesSalesInvoiceApi.SalesInvoice;
}

function toRequestLine(line: SalesSalesInvoiceApi.SalesInvoiceLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(
    line.unitQuantity ?? line.quantity ?? line.invoiceQuantity ?? 0,
  );
  const baseQuantity = Number(
    line.baseQuantity ?? line.invoiceQuantity ?? unitQuantity * unitConversion,
  );
  return {
    ...line,
    deliveryLineId:
      line.deliveryLineId ?? line.sourceLineId ?? line.deliveryOrderId,
    invoiceQuantity: baseQuantity,
    unitName: line.unitName ?? line.unit,
    unitConversion,
    unitQuantity,
    baseQuantity,
  };
}

function toRequest(data: SalesSalesInvoiceApi.SalesInvoice) {
  return {
    ...data,
    orderNumber: data.orderNumber ?? data.orderNo,
    sourceSalesDeliveryIds:
      data.sourceSalesDeliveryIds ?? data.deliveryOrderIds ?? [],
    lines: (data.lines ?? []).map((line) => toRequestLine(line)),
  };
}

export async function getSalesInvoicePage(
  params: SalesSalesInvoiceApi.SalesInvoicePageParam,
) {
  const result = await requestClient.get<PageResult<Record<string, any>>>(
    '/sales/invoice/page',
    {
      params: {
        ...params,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
  return {
    ...result,
    list: (result.list ?? []).map((item) => normalizeInvoice(item)),
  } as PageResult<SalesSalesInvoiceApi.SalesInvoice>;
}

export async function getSalesInvoice(id: number) {
  const result = await requestClient.get<Record<string, any>>(
    '/sales/invoice/get',
    {
      params: { id },
    },
  );
  return normalizeInvoice(result);
}

export function createSalesInvoice(data: SalesSalesInvoiceApi.SalesInvoice) {
  const payload = toRequest(data) as Record<string, any>;
  delete payload.orderNumber;
  delete payload.orderNo;
  delete payload.sourceSaleDeliveryId;
  return requestClient.post('/sales/invoice/create', payload);
}

export function updateSalesInvoice(data: SalesSalesInvoiceApi.SalesInvoice) {
  const payload = toRequest(data) as Record<string, any>;
  delete payload.sourceSaleDeliveryId;
  return requestClient.put('/sales/invoice/update', payload);
}

export function deleteSalesInvoice(id: number) {
  return requestClient.delete('/sales/invoice/delete', {
    params: { id },
  });
}

export function approveSalesInvoice(id: number) {
  return requestClient.put('/sales/invoice/approve', null, {
    params: { id },
  });
}

export function cancelApproveSalesInvoice(id: number) {
  return requestClient.put('/sales/invoice/cancel-approve', null, {
    params: { id },
  });
}

export function voidSalesInvoice(id: number) {
  return requestClient.put('/sales/invoice/void', null, {
    params: { id },
  });
}

export function voidSalesInvoiceLine(id: number) {
  return requestClient.put('/sales/invoice/void-line', null, {
    params: { id },
  });
}

export function getSalesInvoiceAdjacent(
  id: number,
  params: SalesSalesInvoiceApi.SalesInvoicePageParam,
) {
  return requestClient.get<SalesSalesInvoiceApi.AdjacentInvoice>(
    '/sales/invoice/adjacent',
    {
      params: {
        ...params,
        id,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
}

export function getAvailableDeliveryOrders(currentInvoiceId?: number) {
  return requestClient.get<SalesSalesInvoiceApi.AvailableDeliveryOrder[]>(
    '/sales/invoice/available-delivery-orders',
    { params: { currentInvoiceId } },
  );
}

export function getSalesInvoicePrintPreview(id: number) {
  return requestClient.get('/sales/invoice/print-preview', {
    params: { id },
  });
}

export function getAvailableSourceLines(
  documentType: string,
  documentId: number,
) {
  return requestClient.get('/sales/invoice/available-source-lines', {
    params: { documentType, documentId },
  });
}

export function generateSalesInvoiceNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>('/sales/invoice/generate-order-number', {
    params: { prefix, orderDate },
  });
}

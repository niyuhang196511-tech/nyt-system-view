import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesSalesDeliveryApi {
  export interface SalesDeliveryLine {
    id?: number;
    sourceLineId?: number;
    sourceSalesOrderId?: number;
    sourceSalesOrderLineId?: number;
    sourceSalesOrderNumber?: string;
    availableQuantity?: number;
    sourceRemainingQuantity?: number;
    productId?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    modelCode?: string;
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
    manufacturerId?: number;
    manufacturerName?: string;
    registrationId?: number;
    registrationNo?: string;
    registrationExpiryDate?: string;
    regNumber?: string;
    regExpiryDate?: string;
    qtyMatch?: boolean;
    quantityMatchDesc?: string;
    packagingMatch?: boolean;
    packageMatchDesc?: string;
    expiryMatch?: boolean;
    validityMatchDesc?: string;
    transportMatch?: boolean;
    transportMatchDesc?: string;
    seq?: number;
  }

  export interface SalesDelivery {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    orderNo?: string;
    orderType?: number;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    salesmanName?: string;
    remark?: string;
    status: number;
    paymentStatus?: number;
    invoiceStatus?: number;
    deliveryNotePreviewed?: boolean;
    deliveryNotePreviewTime?: string;
    totalAmount: number;
    salesOrderId?: number;
    sourceSalesOrderIds?: number[];
    lines: SalesDeliveryLine[];
  }

  export interface SalesDeliveryPageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    modelName?: string;
    status?: number;
    paymentStatus?: number;
    invoiceStatus?: number;
    customerId?: number;
  }

  export interface AdjacentDelivery {
    previousId?: number;
    nextId?: number;
  }

  export interface AttachmentFile {
    fileType: string;
    fileTypeName: string;
    fileName: string;
    fileUrl: string;
    fileExtension?: string;
    pdf: boolean;
    convertible?: boolean;
    convertMessage?: string;
    sourceName?: string;
  }

  export interface DeliveryNoteLine {
    seq: number;
    productName?: string;
    modelName?: string;
    manufacturerName?: string;
    unitQuantity?: number;
    unitName?: string;
    unitPrice?: number;
    amount?: number;
    batchNumber?: string;
    productionDate?: string;
    expiryDate?: string;
    regNumber?: string;
    storageCondition?: string;
    qualityStatus?: string;
  }

  export interface DeliveryNotePreview {
    id: number;
    title?: string;
    orderNumber?: string;
    orderDate?: string;
    customerName?: string;
    customerAddress?: string;
    customerPhone?: string;
    warehouseAddress?: string;
    makerName?: string;
    outboundCompanyName?: string;
    remark?: string;
    deliveryNotePreviewed?: boolean;
    deliveryNotePreviewTime?: string;
    lines: DeliveryNoteLine[];
  }

  export interface SourceSalesOrderLine {
    id: number;
    orderId: number;
    orderNumber?: string;
    customerId?: number;
    customerName?: string;
    productId: number;
    productName: string;
    modelId: number;
    modelName?: string;
    modelCode?: string;
    quantity?: number;
    unitId?: number;
    unitName?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    deliveredQuantity?: number;
    remainingQuantity?: number;
    unitPrice?: number;
    totalPrice?: number;
  }

  export interface SourceSalesOrder {
    id: number;
    orderDate: string;
    orderNumber?: string;
    customerId: number;
    customerName?: string;
    salesmanId?: number;
    status: number;
    totalAmount?: number;
    remainingQuantity?: number;
    lines?: SourceSalesOrderLine[];
  }

  export interface SourceSalesOrderCustomer {
    companyId: number;
    companyName?: string;
    orderCount: number;
  }
}

function toTwoDigits(value: number) {
  return `${value}`.padStart(2, '0');
}

function normalizeDate(value: any): string | undefined {
  if (!value) {
    return undefined;
  }
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day] = value.map(Number);
    if ([year, month, day].some((item) => Number.isNaN(item))) {
      return undefined;
    }
    return `${year}-${toTwoDigits(month)}-${toTwoDigits(day)}`;
  }
  if (typeof value === 'object') {
    const year = Number(value.year);
    const month = Number(value.monthValue ?? value.month);
    const day = Number(value.dayOfMonth ?? value.day);
    if ([year, month, day].some((item) => Number.isNaN(item))) {
      return undefined;
    }
    return `${year}-${toTwoDigits(month)}-${toTwoDigits(day)}`;
  }
  return undefined;
}

function normalizeLine(
  line: Record<string, any>,
): SalesSalesDeliveryApi.SalesDeliveryLine {
  const toOptionalBoolean = (value: any) => {
    if (typeof value === 'boolean') {
      return value;
    }
    if (value === 1 || value === '1') {
      return true;
    }
    if (value === 0 || value === '0') {
      return false;
    }
    return undefined;
  };
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.sourceSalesOrderLineId,
    sourceSalesOrderLineId: line.sourceSalesOrderLineId ?? line.sourceLineId,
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
    productionDate: normalizeDate(line.productionDate),
    expiryDate: normalizeDate(line.expiryDate),
    manufacturerId: line.manufacturerId,
    manufacturerName: line.manufacturerName,
    registrationId: line.registrationId,
    registrationNo: line.registrationNo ?? line.regNumber,
    regNumber: line.regNumber ?? line.registrationNo,
    registrationExpiryDate:
      normalizeDate(line.registrationExpiryDate) ??
      normalizeDate(line.regExpiryDate),
    regExpiryDate:
      normalizeDate(line.regExpiryDate) ??
      normalizeDate(line.registrationExpiryDate),
    qtyMatch: toOptionalBoolean(line.qtyMatch ?? line.quantityMatch),
    quantityMatchDesc: line.quantityMatchDesc,
    packagingMatch: toOptionalBoolean(line.packagingMatch ?? line.packageMatch),
    packageMatchDesc: line.packageMatchDesc,
    expiryMatch: toOptionalBoolean(line.expiryMatch ?? line.validityMatch),
    validityMatchDesc: line.validityMatchDesc,
    transportMatch: toOptionalBoolean(line.transportMatch),
    transportMatchDesc: line.transportMatchDesc,
  } as SalesSalesDeliveryApi.SalesDeliveryLine;
}

function normalizeDelivery(
  item: Record<string, any>,
): SalesSalesDeliveryApi.SalesDelivery {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    orderDate: normalizeDate(item.orderDate) ?? item.orderDate,
    sourceSalesOrderIds:
      item.sourceSalesOrderIds ??
      (item.salesOrderId ? [item.salesOrderId] : []),
    salesOrderId:
      item.salesOrderId ??
      (Array.isArray(item.sourceSalesOrderIds) &&
      item.sourceSalesOrderIds.length > 0
        ? item.sourceSalesOrderIds[0]
        : undefined),
    lines: Array.isArray(item.lines)
      ? item.lines.map((line) => normalizeLine(line))
      : [],
  } as SalesSalesDeliveryApi.SalesDelivery;
}

function toRequestLine(line: SalesSalesDeliveryApi.SalesDeliveryLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(
    line.unitQuantity ?? line.outQty ?? line.quantity ?? 0,
  );
  const baseQuantity = Number(
    line.baseQuantity ?? unitQuantity * unitConversion,
  );
  return {
    ...line,
    sourceSalesOrderId: line.sourceSalesOrderId,
    sourceSalesOrderLineId: line.sourceSalesOrderLineId ?? line.sourceLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    quantity: baseQuantity,
    unitName: line.unitName ?? line.unit,
    unitConversion,
    unitQuantity,
    baseQuantity,
    regNumber: line.registrationNo,
    regExpiryDate: line.registrationExpiryDate,
    manufacturerId: line.manufacturerId,
    manufacturerName: line.manufacturerName,
    registrationId: line.registrationId,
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
    quantityMatchDesc: line.quantityMatchDesc,
    packageMatchDesc: line.packageMatchDesc,
    validityMatchDesc: line.validityMatchDesc,
    transportMatchDesc: line.transportMatchDesc,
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
    lines: (data.lines ?? []).map((line) => toRequestLine(line)),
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
    list: (result.list ?? []).map((item) => normalizeDelivery(item)),
  } as PageResult<SalesSalesDeliveryApi.SalesDelivery>;
}

export async function getSalesDelivery(id: number) {
  const result = await requestClient.get<Record<string, any>>(
    '/sales/delivery/get',
    {
      params: { id },
    },
  );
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

export function updateSalesDeliveryPaymentStatus(
  id: number,
  paymentStatus: number,
) {
  return requestClient.put('/sales/delivery/payment-status', {
    id,
    paymentStatus,
  });
}

export function getSalesDeliveryAdjacent(
  id: number,
  params: SalesSalesDeliveryApi.SalesDeliveryPageParam,
) {
  return requestClient.get<SalesSalesDeliveryApi.AdjacentDelivery>(
    '/sales/delivery/adjacent',
    {
      params: {
        ...params,
        id,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
}

export function getSalesDeliveryAttachmentFiles(id: number) {
  return requestClient.get<SalesSalesDeliveryApi.AttachmentFile[]>(
    '/sales/delivery/attachment-files',
    { params: { id } },
  );
}

export function mergeSalesDeliveryAttachmentFiles(
  id: number,
  fileTypes: string[],
) {
  return requestClient.instance({
    data: { id, fileTypes },
    method: 'POST',
    responseReturn: 'body',
    responseType: 'blob',
    url: '/sales/delivery/attachment-files/merge',
  } as any) as Promise<Blob>;
}

export function getSalesDeliveryNotePreview(id: number) {
  return requestClient.get<SalesSalesDeliveryApi.DeliveryNotePreview>(
    '/sales/delivery/delivery-note/preview',
    { params: { id } },
  );
}

export function markSalesDeliveryNotePreviewed(id: number) {
  return requestClient.put(
    '/sales/delivery/delivery-note/mark-previewed',
    null,
    {
      params: { id },
    },
  );
}

export function generateSalesDeliveryNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>('/sales/delivery/generate-order-number', {
    params: { prefix, orderDate },
  });
}

export async function getSourceSalesOrderPage(
  params: PageParam & {
    customerId?: number;
    orderNumber?: string;
  },
) {
  return requestClient.get<PageResult<SalesSalesDeliveryApi.SourceSalesOrder>>(
    '/sales/delivery/source-sales-orders/page',
    { params },
  );
}

export function getSourceSalesOrderCustomers() {
  return requestClient.get<SalesSalesDeliveryApi.SourceSalesOrderCustomer[]>(
    '/sales/delivery/source-sales-order-customers/list',
  );
}

export function getSourceSalesOrder(id: number) {
  return requestClient.get<SalesSalesDeliveryApi.SourceSalesOrder>(
    '/sales/delivery/source-sales-orders/get',
    { params: { id } },
  );
}

export function getSourceSalesOrderLines(ids: number[]) {
  return requestClient.get<SalesSalesDeliveryApi.SourceSalesOrderLine[]>(
    '/sales/delivery/source-sales-orders/lines',
    { params: { ids } },
  );
}

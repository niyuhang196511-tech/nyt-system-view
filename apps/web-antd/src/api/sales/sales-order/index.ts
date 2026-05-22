import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';
import { normalizeOrderDate } from '#/views/sales/common/normalizers';

export namespace SalesSalesOrderApi {
  export interface SalesOrderLine {
    id?: number;
    sourceLineId?: number;
    sourcePurchaseLineId?: number;
    productId?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    modelCode?: string;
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
    paymentStatus?: number;
    invoiceStatus?: number;
    returnStatus?: number;
    totalAmount: number;
    sourcePurchaseOrderId?: number;
    sourcePurchaseOrderIds?: number[];
    lines: SalesOrderLine[];
  }

  export interface SalesOrderPageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    modelName?: string;
    status?: number;
    paymentStatus?: number;
    invoiceStatus?: number;
    returnStatus?: number;
    customerId?: number;
  }

  export interface AdjacentOrder {
    previousId?: number;
    nextId?: number;
  }

  export interface SalesContractResult {
    contractId?: number;
    generateRecordId?: number;
    fileName?: string;
    fileUrl?: string;
    status?: number;
    errorMessage?: string;
  }

  export interface SalesContractRecord {
    id: number;
    salesOrderId: number;
    salesOrderNo?: string;
    customerId?: number;
    customerName?: string;
    companyId?: number;
    templateId?: number;
    versionId?: number;
    generateRecordId?: number;
    fileName?: string;
    fileUrl?: string;
    outputFormat?: string;
    status?: number;
    errorMessage?: string;
    sealSourceUrl?: string;
    createTime?: string;
  }

  export interface SourcePurchaseOrderLine {
    id?: number;
    orderId?: number;
    productId?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    modelCode?: string;
    quantity: number;
    unitId?: number;
    unitName?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    unitPrice: number;
    totalPrice: number;
    processedQuantity?: number;
    remainingQuantity?: number;
    processedStatus?: number;
  }

  export interface SourcePurchaseOrder {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    supplierId: number;
    supplierName?: string;
    companyId?: number;
    customerName?: string;
    paymentMethod?: number;
    invoiceType?: number;
    status: number;
    paymentStatus?: number;
    invoiceStatus?: number;
    returnStatus?: number;
    totalAmount: number;
    lines?: SourcePurchaseOrderLine[];
  }

  export interface SourcePurchaseCompany {
    companyId: number;
    companyName?: string;
    orderCount: number;
  }

  export interface SourcePurchaseOrderPageParam extends PageParam {
    companyId?: number;
  }
}

function normalizeLine(
  line: Record<string, any>,
): SalesSalesOrderApi.SalesOrderLine {
  return {
    ...line,
    sourceLineId: line.sourceLineId ?? line.sourcePurchaseLineId,
    sourcePurchaseLineId: line.sourcePurchaseLineId ?? line.sourceLineId,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity: line.unitQuantity ?? line.quantity ?? 0,
    baseQuantity:
      line.baseQuantity ??
      (line.unitQuantity ?? line.quantity ?? 0) * (line.unitConversion ?? 1),
  } as SalesSalesOrderApi.SalesOrderLine;
}

function normalizeOrder(
  item: Record<string, any>,
): SalesSalesOrderApi.SalesOrder {
  const orderDate = normalizeOrderDate(item.orderDate);
  return {
    ...item,
    ...(orderDate ? { orderDate } : {}),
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
    lines: Array.isArray(item.lines)
      ? item.lines.map((line) => normalizeLine(line))
      : [],
  } as SalesSalesOrderApi.SalesOrder;
}

function toRequestLine(line: SalesSalesOrderApi.SalesOrderLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(line.unitQuantity ?? line.quantity ?? 0);
  const baseQuantity = Number(
    line.baseQuantity ?? unitQuantity * unitConversion,
  );
  return {
    ...line,
    sourcePurchaseLineId: line.sourcePurchaseLineId ?? line.sourceLineId,
    quantity: baseQuantity,
    unitName: line.unitName ?? line.unit,
    unitConversion,
    unitQuantity,
    baseQuantity,
  };
}

function toRequest(data: SalesSalesOrderApi.SalesOrder) {
  const orderDate = normalizeOrderDate(data.orderDate);
  return {
    ...data,
    ...(orderDate ? { orderDate } : {}),
    orderNumber: data.orderNumber ?? data.orderNo,
    sourcePurchaseOrderIds:
      data.sourcePurchaseOrderIds ??
      (data.sourcePurchaseOrderId ? [data.sourcePurchaseOrderId] : []),
    sourcePurchaseOrderId:
      data.sourcePurchaseOrderId ??
      (data.sourcePurchaseOrderIds && data.sourcePurchaseOrderIds.length > 0
        ? data.sourcePurchaseOrderIds[0]
        : undefined),
    lines: (data.lines ?? []).map((line) => toRequestLine(line)),
  };
}

export async function getSalesOrderPage(
  params: SalesSalesOrderApi.SalesOrderPageParam,
) {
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
    list: (result.list ?? []).map((item) => normalizeOrder(item)),
  } as PageResult<SalesSalesOrderApi.SalesOrder>;
}

export async function getSalesOrder(id: number) {
  const result = await requestClient.get<Record<string, any>>(
    '/sales/sales-order/get',
    {
      params: { id },
    },
  );
  return normalizeOrder(result);
}

export function getSalesOrderAdjacent(
  id: number,
  params: SalesSalesOrderApi.SalesOrderPageParam,
) {
  return requestClient.get<SalesSalesOrderApi.AdjacentOrder>(
    '/sales/sales-order/adjacent',
    {
      params: {
        ...params,
        id,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
}

export async function getSourcePurchaseOrderPage(
  params: SalesSalesOrderApi.SourcePurchaseOrderPageParam,
) {
  return requestClient.get<PageResult<SalesSalesOrderApi.SourcePurchaseOrder>>(
    '/sales/sales-order/source-purchase-orders/page',
    { params },
  );
}

export async function getSourcePurchaseCompanies() {
  return requestClient.get<SalesSalesOrderApi.SourcePurchaseCompany[]>(
    '/sales/sales-order/source-purchase-companies/list',
  );
}

export async function getSourcePurchaseOrder(id: number) {
  return requestClient.get<SalesSalesOrderApi.SourcePurchaseOrder>(
    '/sales/sales-order/source-purchase-orders/get',
    {
      params: { id },
    },
  );
}

export function createSalesOrder(data: SalesSalesOrderApi.SalesOrder) {
  const payload = toRequest(data) as Record<string, any>;
  delete payload.orderNumber;
  delete payload.orderNo;
  return requestClient.post('/sales/sales-order/create', payload);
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

export function generateSalesContract(
  id: number,
  outputFormat: 'DOCX' | 'PDF' = 'PDF',
  preview = false,
) {
  return requestClient.post<SalesSalesOrderApi.SalesContractResult>(
    `/sales/sales-order/${id}/contract/generate`,
    null,
    {
      params: { outputFormat, preview },
    },
  );
}

export function getSalesContractList(id: number) {
  return requestClient.get<SalesSalesOrderApi.SalesContractRecord[]>(
    `/sales/sales-order/${id}/contracts`,
  );
}

export function getSalesContractDownloadUrl(contractId: number) {
  return requestClient.get<string>(
    `/sales/sales-order/contract/${contractId}/download`,
  );
}

export function getLatestSalesContractDownloadUrl(id: number) {
  return requestClient.get<string>(`/sales/sales-order/${id}/contract/download`);
}

export function downloadSalesContractFile(contractId: number) {
  return requestClient.download(
    `/sales/sales-order/contract/${contractId}/download-file`,
  );
}

export function downloadLatestSalesContractFile(id: number) {
  return requestClient.download(
    `/sales/sales-order/${id}/contract/download-file`,
  );
}

export function generateSalesOrderNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>('/sales/sales-order/generate-order-number', {
    params: { prefix, orderDate },
  });
}

/**
 * 校验客户和当前公司是否具备型号对应产品经营范围。
 */
export function checkSalesOrderModelScope(customerId: number, modelId: number) {
  return requestClient.get<boolean>('/sales/sales-order/check-model-scope', {
    params: { customerId, modelId },
  });
}

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesPurchaseInboundApi {
  export interface SourceSalesDelivery {
    id: number;
    orderNumber?: string;
    orderDate?: string;
    customerId?: number;
    customerName?: string;
    totalAmount?: number;
  }

  export interface SourceSalesDeliveryCompany {
    companyId?: number;
    companyName?: string;
    orderCount?: number;
  }

  export interface PurchaseInboundLineFileRecord {
    id?: number;
    inboundId: number;
    inboundLineId: number;
    batchNumber: string;
    inspectionReportUrl?: string;
    customsDeclarationUrl?: string;
    commodityInspectionUrl?: string;
    disinfectionCertUrl?: string;
    remark?: string;
    createTime?: string;
  }

  export interface PurchaseInboundAvailableLine {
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
    unitName?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    unitPrice?: number;
  }

  export interface PurchaseInboundLine {
    id?: number;
    sourceLineId?: number;
    sourceSaleDeliveryLineId?: number;
    sourceSaleDeliveryOrderNumber?: string;
    sourceSaleDeliveryOrderDate?: string;
    inboundLineId?: number;
    productId?: number;
    productName: string;
    modelId: number;
    modelName?: string;
    batchNumber?: string;
    batchNo?: string;
    quantity: number;
    unitId?: number;
    unitName?: string;
    unit?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    unitPrice: number;
    productionDate?: string;
    expiryDate?: string;
    registrationId?: number;
    registrationNo?: string;
    registrationExpiryDate?: string;
    availableQuantity?: number;
    qtyMatch?: boolean;
    packagingMatch?: boolean;
    expiryMatch?: boolean;
    transportMatch?: boolean;
    quantityMatchDesc?: string;
    packageMatchDesc?: string;
    validityMatchDesc?: string;
    transportMatchDesc?: string;
    factoryInspectionReport?: string;
    customsDeclaration?: string;
    commodityInspectionReport?: string;
    disinfectionCertificate?: string;
    inspectionReportUrl?: string;
    customsDeclarationUrl?: string;
    commodityInspectionUrl?: string;
    disinfectionCertUrl?: string;
    seq?: number;
  }

  export interface SourceSalesDeliveryLine {
    sourceSaleDeliveryId: number;
    sourceSaleDeliveryOrderNumber?: string;
    sourceSaleDeliveryOrderDate?: string;
    sourceSaleDeliveryLineId: number;
    productId?: number;
    productName?: string;
    modelId?: number;
    modelName?: string;
    batchNumber?: string;
    quantity?: number;
    availableQuantity?: number;
    unitPrice?: number;
    unitId?: number;
    unitName?: string;
    unitConversion?: number;
    unitQuantity?: number;
    baseQuantity?: number;
    productionDate?: string;
    expiryDate?: string;
    registrationId?: number;
    regNumber?: string;
    regExpiryDate?: string;
    qtyMatch?: boolean;
    packagingMatch?: boolean;
    expiryMatch?: boolean;
    transportMatch?: boolean;
    quantityMatchDesc?: string;
    packageMatchDesc?: string;
    validityMatchDesc?: string;
    transportMatchDesc?: string;
    factoryInspectionReport?: string;
    customsDeclaration?: string;
    commodityInspectionReport?: string;
    disinfectionCertificate?: string;
  }

  export interface PurchaseInbound {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    orderNo?: string;
    supplierId: number;
    supplierName?: string;
    salesmanId?: number;
    salesmanName?: string;
    remark?: string;
    orderType?: number;
    status: number;
    paymentStatus?: number;
    invoiceStatus?: number;
    returnStatus?: number;
    totalAmount: number;
    sourceType?: number;
    sourceSaleDeliveryId?: number;
    sourceInboundId?: number;
    sourceReturnId?: number;
    saleDeliveryId?: number;
    lines: PurchaseInboundLine[];
  }

  export interface PurchaseInboundPageParam extends PageParam {
    orderNumber?: string;
    orderNo?: string;
    modelName?: string;
    status?: number;
    paymentStatus?: number;
    invoiceStatus?: number;
    returnStatus?: number;
    supplierId?: number;
  }

  export interface AdjacentPurchaseInbound {
    previousId?: number;
    nextId?: number;
  }
}

function normalizeLine(
  line: Record<string, any>,
): SalesPurchaseInboundApi.PurchaseInboundLine {
  return {
    ...line,
    sourceSaleDeliveryLineId:
      line.sourceSaleDeliveryLineId ?? line.sourceLineId,
    sourceLineId: line.sourceLineId ?? line.inboundLineId,
    batchNumber: line.batchNumber ?? line.batchNo,
    batchNo: line.batchNo ?? line.batchNumber,
    unitName: line.unitName ?? line.unit,
    unit: line.unit ?? line.unitName,
    unitConversion: line.unitConversion ?? 1,
    unitQuantity: line.unitQuantity ?? line.quantity ?? 0,
    baseQuantity:
      line.baseQuantity ??
      (line.unitQuantity ?? line.quantity ?? 0) * (line.unitConversion ?? 1),
    registrationNo: line.registrationNo ?? line.regNumber,
    registrationExpiryDate: line.registrationExpiryDate ?? line.regExpiryDate,
    qtyMatch:
      typeof line.qtyMatch === 'boolean'
        ? line.qtyMatch
        : line.quantityMatch === undefined || line.quantityMatch === null
          ? true
          : line.quantityMatch === 1,
    packagingMatch:
      typeof line.packagingMatch === 'boolean'
        ? line.packagingMatch
        : line.packageMatch === undefined || line.packageMatch === null
          ? true
          : line.packageMatch === 1,
    expiryMatch:
      typeof line.expiryMatch === 'boolean'
        ? line.expiryMatch
        : line.validityMatch === undefined || line.validityMatch === null
          ? true
          : line.validityMatch === 1,
    transportMatch:
      typeof line.transportMatch === 'boolean'
        ? line.transportMatch
        : line.transportMatch === undefined || line.transportMatch === null
          ? true
          : line.transportMatch === 1,
    quantityMatchDesc: line.quantityMatchDesc,
    packageMatchDesc: line.packageMatchDesc,
    validityMatchDesc: line.validityMatchDesc,
    transportMatchDesc: line.transportMatchDesc,
    factoryInspectionReport:
      line.factoryInspectionReport ?? line.inspectionReportUrl,
    customsDeclaration: line.customsDeclaration ?? line.customsDeclarationUrl,
    commodityInspectionReport:
      line.commodityInspectionReport ?? line.commodityInspectionUrl,
    disinfectionCertificate:
      line.disinfectionCertificate ?? line.disinfectionCertUrl,
  } as SalesPurchaseInboundApi.PurchaseInboundLine;
}

function normalizeOrder(
  item: Record<string, any>,
): SalesPurchaseInboundApi.PurchaseInbound {
  return {
    ...item,
    orderNumber: item.orderNumber ?? item.orderNo,
    orderNo: item.orderNo ?? item.orderNumber,
    sourceSaleDeliveryId: item.sourceSaleDeliveryId ?? item.saleDeliveryId,
    saleDeliveryId: item.saleDeliveryId ?? item.sourceSaleDeliveryId,
    lines: Array.isArray(item.lines)
      ? item.lines.map((line) => normalizeLine(line))
      : [],
  } as SalesPurchaseInboundApi.PurchaseInbound;
}

function toRequestLine(line: SalesPurchaseInboundApi.PurchaseInboundLine) {
  const unitConversion = Number(line.unitConversion ?? 1);
  const unitQuantity = Number(line.unitQuantity ?? line.quantity ?? 0);
  const baseQuantity = Number(
    line.baseQuantity ?? unitQuantity * unitConversion,
  );
  return {
    ...line,
    sourceSaleDeliveryLineId:
      line.sourceSaleDeliveryLineId ?? line.sourceLineId,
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
    quantityMatchDesc: line.quantityMatchDesc,
    packageMatchDesc: line.packageMatchDesc,
    validityMatchDesc: line.validityMatchDesc,
    transportMatchDesc: line.transportMatchDesc,
    inspectionReportUrl: line.factoryInspectionReport,
    customsDeclarationUrl: line.customsDeclaration,
    commodityInspectionUrl: line.commodityInspectionReport,
    disinfectionCertUrl: line.disinfectionCertificate,
  };
}

function toRequest(data: SalesPurchaseInboundApi.PurchaseInbound) {
  return {
    ...data,
    orderNumber: data.orderNumber ?? data.orderNo,
    sourceSaleDeliveryId: data.sourceSaleDeliveryId ?? data.saleDeliveryId,
    saleDeliveryId: data.saleDeliveryId ?? data.sourceSaleDeliveryId,
    lines: (data.lines ?? []).map((line) => toRequestLine(line)),
  };
}

export async function getPurchaseInboundPage(
  params: SalesPurchaseInboundApi.PurchaseInboundPageParam,
) {
  const result = await requestClient.get<PageResult<Record<string, any>>>(
    '/sales/purchase-inbound/page',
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
  } as PageResult<SalesPurchaseInboundApi.PurchaseInbound>;
}

export async function getPurchaseInbound(id: number) {
  const result = await requestClient.get<Record<string, any>>(
    '/sales/purchase-inbound/get',
    {
      params: { id },
    },
  );
  return normalizeOrder(result);
}

export function getPurchaseInboundAdjacent(
  id: number,
  params: SalesPurchaseInboundApi.PurchaseInboundPageParam,
) {
  return requestClient.get<SalesPurchaseInboundApi.AdjacentPurchaseInbound>(
    '/sales/purchase-inbound/adjacent',
    {
      params: {
        ...params,
        id,
        orderNumber: params.orderNumber ?? params.orderNo,
      },
    },
  );
}

export function createPurchaseInbound(
  data: SalesPurchaseInboundApi.PurchaseInbound,
) {
  const payload = toRequest(data) as Record<string, any>;
  delete payload.orderNumber;
  delete payload.orderNo;
  return requestClient.post('/sales/purchase-inbound/create', payload);
}

export function updatePurchaseInbound(
  data: SalesPurchaseInboundApi.PurchaseInbound,
) {
  return requestClient.put('/sales/purchase-inbound/update', toRequest(data));
}

export function deletePurchaseInbound(id: number) {
  return requestClient.delete('/sales/purchase-inbound/delete', {
    params: { id },
  });
}

export function approvePurchaseInbound(id: number) {
  return requestClient.put('/sales/purchase-inbound/approve', null, {
    params: { id },
  });
}

export function cancelApprovePurchaseInbound(id: number) {
  return requestClient.put('/sales/purchase-inbound/cancel-approve', null, {
    params: { id },
  });
}

export function checkPurchaseInboundModelScope(modelId: number) {
  return requestClient.get<boolean>(
    '/sales/purchase-inbound/check-model-scope',
    {
      params: { modelId },
    },
  );
}

export function generatePurchaseInboundNumber(
  prefix: string,
  orderDate: string,
) {
  return requestClient.get<string>(
    '/sales/purchase-inbound/generate-order-number',
    {
      params: { prefix, orderDate },
    },
  );
}

export function getAvailableBySupplier(supplierId: number) {
  return requestClient
    .get<
      Record<string, any>[]
    >('/sales/purchase-inbound/available-by-supplier', { params: { supplierId } })
    .then((list) => (list ?? []).map((item) => normalizeOrder(item)));
}

export function getAvailableSalesDeliveriesBySupplier(supplierId: number) {
  return requestClient.get<SalesPurchaseInboundApi.SourceSalesDelivery[]>(
    '/sales/delivery/available-by-customer',
    { params: { customerId: supplierId } },
  );
}

export function getSourceSalesDeliveries(
  supplierId: number,
  currentInboundId?: number,
) {
  return requestClient.get<SalesPurchaseInboundApi.SourceSalesDelivery[]>(
    '/sales/purchase-inbound/source-sales-deliveries',
    { params: { supplierId, currentInboundId } },
  );
}

export function getSourceSalesDeliveryCompanies(currentInboundId?: number) {
  return requestClient.get<
    SalesPurchaseInboundApi.SourceSalesDeliveryCompany[]
  >('/sales/purchase-inbound/source-sales-delivery-companies', {
    params: { currentInboundId },
  });
}

export function getSourceSalesDeliveryLines(
  supplierId: number,
  sourceSaleDeliveryId: number,
  currentInboundId?: number,
) {
  return requestClient.get<SalesPurchaseInboundApi.SourceSalesDeliveryLine[]>(
    '/sales/purchase-inbound/source-sales-delivery-lines',
    {
      params: {
        supplierId,
        sourceSaleDeliveryId,
        currentInboundId,
      },
    },
  );
}

export function getAvailableInboundLinesBySupplier(
  supplierId: number,
  currentReturnId?: number,
) {
  return requestClient.get<
    SalesPurchaseInboundApi.PurchaseInboundAvailableLine[]
  >('/sales/purchase-inbound/available-lines-by-supplier', {
    params: { supplierId, currentReturnId },
  });
}

export function getInboundLineFileRecordList(inboundLineId: number) {
  return requestClient.get<
    SalesPurchaseInboundApi.PurchaseInboundLineFileRecord[]
  >('/sales/purchase-inbound/line-file-record/list', {
    params: { inboundLineId },
  });
}

export function updateInboundLineFile(
  data: Pick<
    SalesPurchaseInboundApi.PurchaseInboundLine,
    | 'commodityInspectionReport'
    | 'customsDeclaration'
    | 'disinfectionCertificate'
    | 'factoryInspectionReport'
    | 'id'
  >,
) {
  return requestClient.put('/sales/purchase-inbound/update-line-file', {
    id: data.id,
    inspectionReportUrl: data.factoryInspectionReport,
    customsDeclarationUrl: data.customsDeclaration,
    commodityInspectionUrl: data.commodityInspectionReport,
    disinfectionCertUrl: data.disinfectionCertificate,
  });
}

export function saveInboundLineFileRecord(
  data: SalesPurchaseInboundApi.PurchaseInboundLineFileRecord,
) {
  return requestClient.post<number>(
    '/sales/purchase-inbound/line-file-record/save',
    data,
  );
}

export function deleteInboundLineFileRecord(id: number) {
  return requestClient.delete(
    '/sales/purchase-inbound/line-file-record/delete',
    {
      params: { id },
    },
  );
}

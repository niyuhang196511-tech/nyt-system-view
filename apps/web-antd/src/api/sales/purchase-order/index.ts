import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SalesPurchaseOrderApi {
  export interface ProductModelLite {
    id: number;
    modelName: string;
    modelCode?: string;
    productId?: number;
    productName?: string;
  }

  export interface PurchaseOrderLine {
    id?: number;
    sourceDeliveryLineId?: number;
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
    seq?: number;
  }

  export interface PurchaseOrder {
    id?: number;
    orderDate: string;
    orderNumber?: string;
    supplierId: number;
    supplierName?: string;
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
    sourceSalesDeliveryIds?: number[];
    lines: PurchaseOrderLine[];
  }

  export interface PurchaseOrderPageParam extends PageParam {
    orderNumber?: string;
    modelName?: string;
    status?: number;
    paymentStatus?: number;
    invoiceStatus?: number;
    returnStatus?: number;
    supplierId?: number;
  }

  export interface AdjacentPurchaseOrder {
    previousId?: number;
    nextId?: number;
  }
}

/**
 * 分页查询采购订单。
 */
export async function getPurchaseOrderPage(
  params: SalesPurchaseOrderApi.PurchaseOrderPageParam,
) {
  return requestClient.get<PageResult<SalesPurchaseOrderApi.PurchaseOrder>>(
    '/sales/purchase-order/page',
    { params },
  );
}

/**
 * 查询采购订单详情。
 */
export async function getPurchaseOrder(id: number) {
  return requestClient.get<SalesPurchaseOrderApi.PurchaseOrder>(
    '/sales/purchase-order/get',
    {
      params: { id },
    },
  );
}

/**
 * 按当前列表筛选条件查询采购订单上下条。
 */
export function getPurchaseOrderAdjacent(
  id: number,
  params: SalesPurchaseOrderApi.PurchaseOrderPageParam,
) {
  return requestClient.get<SalesPurchaseOrderApi.AdjacentPurchaseOrder>(
    '/sales/purchase-order/adjacent',
    { params: { ...params, id } },
  );
}

/**
 * 创建采购订单。
 *
 * 订单编号由后端按订单日期自动生成，前端创建时不上传 orderNumber/orderNo。
 */
export function createPurchaseOrder(data: SalesPurchaseOrderApi.PurchaseOrder) {
  const payload = { ...data };
  delete payload.orderNumber;
  return requestClient.post('/sales/purchase-order/create', payload);
}

/**
 * 更新采购订单。
 */
export function updatePurchaseOrder(data: SalesPurchaseOrderApi.PurchaseOrder) {
  return requestClient.put('/sales/purchase-order/update', data);
}

/**
 * 删除采购订单。
 */
export function deletePurchaseOrder(id: number) {
  return requestClient.delete('/sales/purchase-order/delete', {
    params: { id },
  });
}

/**
 * 审核采购订单。
 */
export function approvePurchaseOrder(id: number) {
  return requestClient.put('/sales/purchase-order/approve', null, {
    params: { id },
  });
}

/**
 * 取消审核采购订单。
 */
export function cancelApprovePurchaseOrder(id: number) {
  return requestClient.put('/sales/purchase-order/cancel-approve', null, {
    params: { id },
  });
}

/**
 * 兼容旧接口：按前缀和日期生成采购订单号。
 */
export function generatePurchaseOrderNumber(prefix: string, orderDate: string) {
  return requestClient.get<string>(
    '/sales/purchase-order/generate-order-number',
    {
      params: { prefix, orderDate },
    },
  );
}

/**
 * 校验供应商是否具备型号经营范围。
 */
export function checkPurchaseOrderModelScope(
  supplierId: number,
  modelId: number,
) {
  return requestClient.get<boolean>('/sales/purchase-order/check-model-scope', {
    params: { supplierId, modelId },
  });
}

/**
 * 查询供应商+型号最近一条已审核采购价。
 */
export function fetchPurchaseOrderLatestPrice(
  supplierId: number,
  modelId: number,
) {
  return requestClient.get<null | {
    orderDate: string;
    orderId: number;
    unitPrice: number;
  }>('/sales/purchase-order/latest-price', {
    params: { supplierId, modelId },
  });
}

/**
 * 查询最近采购型号（默认候选）。
 */
export function getPurchaseOrderRecentModels(limit = 20) {
  return requestClient.get<
    {
      modelCode?: string;
      modelId: number;
      modelName: string;
      productId?: number;
      productName?: string;
    }[]
  >('/sales/purchase-order/recent-models', {
    params: { limit },
  });
}

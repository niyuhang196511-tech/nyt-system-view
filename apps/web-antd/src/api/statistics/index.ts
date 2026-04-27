import { requestClient } from '#/api/request';

export namespace StatisticsApi {
  export interface CustomerSalesStatVO {
    customerId: number;
    customerName: string;
    orderCount: number;
    totalSalesQty: number;
    totalSalesAmount: number;
  }

  export interface ProductSalesStatVO {
    modelId: number;
    productName: string;
    modelName: string;
    totalSalesQty: number;
    totalSalesAmount: number;
  }

  export interface PurchaseStatVO {
    supplierId: number;
    supplierName: string;
    orderCount: number;
    totalPurchaseQty: number;
    totalPurchaseAmount: number;
  }

  export interface ReturnStatVO {
    partnerId: number;
    partnerName: string;
    orderCount: number;
    totalReturnQty: number;
    totalReturnAmount: number;
  }

  export interface ProductDetailVO {
    productName: string;
    modelName: string;
    orderCount: number;
    totalQty: number;
    totalAmount: number;
  }

  export interface CustomerDetailVO {
    customerId: number;
    customerName: string;
    orderCount: number;
    totalQty: number;
    totalAmount: number;
  }
}

/** 查询客户销售统计列表 */
export function getCustomerSalesStats(startDate?: string, endDate?: string) {
  return requestClient.get<StatisticsApi.CustomerSalesStatVO[]>(
    '/statistics/customer-sales',
    { params: { startDate, endDate } },
  );
}

/** 查询客户销售产品明细 */
export function getCustomerSalesProductDetails(
  customerId: number,
  startDate?: string,
  endDate?: string,
) {
  return requestClient.get<StatisticsApi.ProductDetailVO[]>(
    `/statistics/customer-sales/${customerId}/products`,
    { params: { startDate, endDate } },
  );
}

/** 查询产品销售统计列表 */
export function getProductSalesStats(startDate?: string, endDate?: string) {
  return requestClient.get<StatisticsApi.ProductSalesStatVO[]>(
    '/statistics/product-sales',
    { params: { startDate, endDate } },
  );
}

/** 查询产品销售客户明细 */
export function getProductSalesCustomerDetails(
  modelId: number,
  startDate?: string,
  endDate?: string,
) {
  return requestClient.get<StatisticsApi.CustomerDetailVO[]>(
    `/statistics/product-sales/${modelId}/customers`,
    { params: { startDate, endDate } },
  );
}

/** 查询采购统计列表 */
export function getPurchaseStats(startDate?: string, endDate?: string) {
  return requestClient.get<StatisticsApi.PurchaseStatVO[]>(
    '/statistics/purchase',
    { params: { startDate, endDate } },
  );
}

/** 查询采购产品明细 */
export function getPurchaseProductDetails(
  supplierId: number,
  startDate?: string,
  endDate?: string,
) {
  return requestClient.get<StatisticsApi.ProductDetailVO[]>(
    `/statistics/purchase/${supplierId}/products`,
    { params: { startDate, endDate } },
  );
}

/** 查询采购退货统计列表 */
export function getPurchaseReturnStats(startDate?: string, endDate?: string) {
  return requestClient.get<StatisticsApi.ReturnStatVO[]>(
    '/statistics/purchase-return',
    { params: { startDate, endDate } },
  );
}

/** 查询采购退货产品明细 */
export function getPurchaseReturnProductDetails(
  supplierId: number,
  startDate?: string,
  endDate?: string,
) {
  return requestClient.get<StatisticsApi.ProductDetailVO[]>(
    `/statistics/purchase-return/${supplierId}/products`,
    { params: { startDate, endDate } },
  );
}

/** 查询销售退货统计列表 */
export function getSalesReturnStats(startDate?: string, endDate?: string) {
  return requestClient.get<StatisticsApi.ReturnStatVO[]>(
    '/statistics/sales-return',
    { params: { startDate, endDate } },
  );
}

/** 查询销售退货产品明细 */
export function getSalesReturnProductDetails(
  customerId: number,
  startDate?: string,
  endDate?: string,
) {
  return requestClient.get<StatisticsApi.ProductDetailVO[]>(
    `/statistics/sales-return/${customerId}/products`,
    { params: { startDate, endDate } },
  );
}

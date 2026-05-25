import { requestClient } from '#/api/request';

export namespace StatisticsApi {
  export interface StatisticsQuery {
    customerId?: number;
    endDate?: string;
    modelId?: number;
    productCategoryId?: number;
    productId?: number;
    reasonKeyword?: string;
    returnStatus?: number;
    salesmanId?: number;
    startDate?: string;
    status?: number;
    supplierId?: number;
    targetDate?: string;
  }

  export interface CustomerSalesStatVO {
    customerId: number;
    customerName: string;
    orderCount: number;
    averageUnitPrice: number;
    lastOrderDate?: string;
    returnQuantity?: number;
    returnRate?: number;
    totalAmount: number;
    totalQuantity: number;
  }

  export interface ProductSalesStatVO {
    modelId: number;
    modelName: string;
    orderCount: number;
    averageUnitPrice: number;
    lastOrderDate?: string;
    productCategoryId?: number;
    productCategoryName?: string;
    productId: number;
    productName: string;
    returnQuantity?: number;
    returnRate?: number;
    totalAmount: number;
    totalQuantity: number;
  }

  export interface PurchaseStatVO {
    orderCount: number;
    averageUnitPrice: number;
    lastOrderDate?: string;
    modelId?: number;
    modelName?: string;
    productCategoryId?: number;
    productCategoryName?: string;
    productId: number;
    productName: string;
    supplierId?: number;
    supplierName?: string;
    totalAmount: number;
    totalQuantity: number;
  }

  export interface ReturnStatVO {
    modelId?: number;
    modelName?: string;
    orderCount: number;
    averageUnitPrice: number;
    lastOrderDate?: string;
    partnerId?: number;
    partnerName?: string;
    productCategoryId?: number;
    productCategoryName?: string;
    productId?: number;
    productName?: string;
    reason?: string;
    returnRate?: number;
    totalAmount: number;
    totalQuantity: number;
  }

  export interface ProductDetailVO {
    modelId: number;
    modelName: string;
    orderCount: number;
    averageUnitPrice: number;
    lastOrderDate?: string;
    productId: number;
    productName: string;
    reason?: string;
    returnRate?: number;
    totalAmount: number;
    totalQuantity: number;
  }

  export interface CustomerDetailVO {
    customerId: number;
    customerName: string;
    orderCount: number;
    averageUnitPrice: number;
    lastOrderDate?: string;
    returnQuantity?: number;
    returnRate?: number;
    totalAmount: number;
    totalQuantity: number;
  }

  export interface SupplierDetailVO {
    orderCount: number;
    averageUnitPrice: number;
    lastOrderDate?: string;
    modelId?: number;
    modelName?: string;
    productId?: number;
    productName?: string;
    supplierId: number;
    supplierName: string;
    totalAmount: number;
    totalQuantity: number;
  }

  export interface ChartItemVO {
    amount: number;
    id: number;
    name: string;
    quantity: number;
    rate: number;
  }

  export interface TrendItemVO {
    amount: number;
    date: string;
    orderCount: number;
    quantity: number;
  }

  export interface AlertVO {
    content: string;
    title: string;
    type: string;
  }

  export interface StatisticsChartVO {
    alerts: AlertVO[];
    overview: {
      modelCount: number;
      orderCount: number;
      partnerCount: number;
      customerCount: number;
      productCount: number;
      returnAmount: number;
      returnQuantity: number;
      returnRate: number;
      supplierCount: number;
      averageUnitPrice: number;
      totalAmount: number;
      totalQuantity: number;
    };
    pie: ChartItemVO[];
    ranking: ChartItemVO[];
    trend: TrendItemVO[];
  }

  export interface StatisticsForecastVO {
    averageCycleDays?: number;
    confidence: string;
    customerId?: number;
    customerName?: string;
    forecastDate?: string;
    forecastQuantity: number;
    lastOrderDate?: string;
    modelId: number;
    modelName: string;
    productId: number;
    productName: string;
    reason: string;
    supplierId?: number;
    supplierName?: string;
  }
}

function cleanParams(params?: StatisticsApi.StatisticsQuery) {
  return Object.fromEntries(
    Object.entries(params ?? {}).filter(([, value]) => value !== undefined && value !== ''),
  );
}

/** 查询客户销售统计列表 */
export function getCustomerSalesStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.CustomerSalesStatVO[]>(
    '/statistics/customer-sales',
    { params: cleanParams(params) },
  );
}

export function getCustomerSalesCharts(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.StatisticsChartVO>(
    '/statistics/customer-sales/charts',
    { params: cleanParams(params) },
  );
}

export function exportCustomerSalesStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.download('/statistics/customer-sales/export-excel', {
    params: cleanParams(params),
  });
}

/** 查询客户销售产品明细 */
export function getCustomerSalesProductDetails(
  customerId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.ProductDetailVO[]>(
    `/statistics/customer-sales/${customerId}/products`,
    { params: cleanParams(params) },
  );
}

export function getCustomerSalesForecast(
  customerId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.StatisticsForecastVO[]>(
    `/statistics/customer-sales/${customerId}/forecast`,
    { params: cleanParams(params) },
  );
}

/** 查询产品销售统计列表 */
export function getProductSalesStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.ProductSalesStatVO[]>(
    '/statistics/product-sales',
    { params: cleanParams(params) },
  );
}

export function getProductSalesCharts(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.StatisticsChartVO>(
    '/statistics/product-sales/charts',
    { params: cleanParams(params) },
  );
}

export function exportProductSalesStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.download('/statistics/product-sales/export-excel', {
    params: cleanParams(params),
  });
}

/** 查询产品销售客户明细 */
export function getProductSalesCustomerDetails(
  modelId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.CustomerDetailVO[]>(
    `/statistics/product-sales/${modelId}/customers`,
    { params: cleanParams(params) },
  );
}

export function getProductSalesForecast(
  modelId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.StatisticsForecastVO[]>(
    `/statistics/product-sales/${modelId}/forecast`,
    { params: cleanParams(params) },
  );
}

/** 查询采购统计列表 */
export function getPurchaseStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.PurchaseStatVO[]>('/statistics/purchase', {
    params: cleanParams(params),
  });
}

export function getPurchaseCharts(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.StatisticsChartVO>(
    '/statistics/purchase/charts',
    { params: cleanParams(params) },
  );
}

export function exportPurchaseStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.download('/statistics/purchase/export-excel', {
    params: cleanParams(params),
  });
}

/** 查询采购供应商明细 */
export function getPurchaseSupplierDetails(
  modelId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.SupplierDetailVO[]>(
    `/statistics/purchase/${modelId}/suppliers`,
    { params: cleanParams(params) },
  );
}

export function getPurchaseSupplierProductDetails(
  supplierId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.PurchaseStatVO[]>(
    `/statistics/purchase/suppliers/${supplierId}/products`,
    { params: cleanParams(params) },
  );
}

export function getPurchaseForecast(
  modelId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.StatisticsForecastVO[]>(
    `/statistics/purchase/${modelId}/forecast`,
    { params: cleanParams(params) },
  );
}

/** 查询采购退货统计列表 */
export function getPurchaseReturnStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.ReturnStatVO[]>(
    '/statistics/purchase-return',
    { params: cleanParams(params) },
  );
}

export function getPurchaseReturnCharts(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.StatisticsChartVO>(
    '/statistics/purchase-return/charts',
    { params: cleanParams(params) },
  );
}

export function getPurchaseReturnProductStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.ReturnStatVO[]>(
    '/statistics/purchase-return/products',
    { params: cleanParams(params) },
  );
}

export function exportPurchaseReturnStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.download('/statistics/purchase-return/export-excel', {
    params: cleanParams(params),
  });
}

/** 查询采购退货供应商明细 */
export function getPurchaseReturnSupplierDetails(
  modelId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.SupplierDetailVO[]>(
    `/statistics/purchase-return/${modelId}/suppliers`,
    { params: cleanParams(params) },
  );
}

export function getPurchaseReturnSupplierProductDetails(
  supplierId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.ReturnStatVO[]>(
    `/statistics/purchase-return/suppliers/${supplierId}/products`,
    { params: cleanParams(params) },
  );
}

/** 查询销售退货客户统计列表 */
export function getSalesReturnStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.ReturnStatVO[]>('/statistics/sales-return', {
    params: cleanParams(params),
  });
}

export function getSalesReturnProductStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.ReturnStatVO[]>(
    '/statistics/sales-return/products',
    { params: cleanParams(params) },
  );
}

export function getSalesReturnCharts(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.get<StatisticsApi.StatisticsChartVO>(
    '/statistics/sales-return/charts',
    { params: cleanParams(params) },
  );
}

export function exportSalesReturnStats(params?: StatisticsApi.StatisticsQuery) {
  return requestClient.download('/statistics/sales-return/export-excel', {
    params: cleanParams(params),
  });
}

/** 查询销售退货产品明细 */
export function getSalesReturnProductDetails(
  customerId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.ProductDetailVO[]>(
    `/statistics/sales-return/${customerId}/products`,
    { params: cleanParams(params) },
  );
}

export function getSalesReturnCustomerDetails(
  modelId: number,
  params?: StatisticsApi.StatisticsQuery,
) {
  return requestClient.get<StatisticsApi.CustomerDetailVO[]>(
    `/statistics/sales-return/${modelId}/customers`,
    { params: cleanParams(params) },
  );
}

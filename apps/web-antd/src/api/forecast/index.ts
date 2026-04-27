import { requestClient } from '#/api/request';

export namespace ForecastApi {
  export interface ForecastVO {
    modelId: number;
    productName: string;
    modelName: string;
    currentStock: number;
    productionDate?: string;
    expiryDate?: string;
    registrationNo?: string;
    registrationExpiryDate?: string;
    manufacturerName?: string;
    yoyPeriod?: number;
    purchasePeriod?: number;
    forecastPeriod?: number;
    forecastPurchaseQty?: number;
    suggestedPurchaseDate?: string;
  }
}

/** 查询产品库存预测列表 */
export function getProductInventoryForecast() {
  return requestClient.get<ForecastApi.ForecastVO[]>(
    '/forecast/product-inventory',
  );
}

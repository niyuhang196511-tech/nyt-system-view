import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductModelApi {
  export interface ProductModel {
    id?: number;
    productId: number;
    productName?: string;
    modelName: string;
    modelCode: string;
    modelSpec?: string;
    manufacturerId: number;
    productionAddress?: string;
    isSterile?: boolean;
    sterilizationMethod?: string;
    specialStorageMethod?: string;
    yoyPeriod?: number;
    purchasePeriod?: number;
    forecastPeriod?: number;
    units?: ProductModelUnit[];
  }

  export interface ProductModelUnit {
    id?: number;
    modelId: number;
    unitName: string;
    conversionQuantity: number;
    isDefault: boolean | number;
  }

  export interface ProductModelPageParam extends PageParam {
    name?: string;
    productId?: number;
  }

  export interface ProductModelSearchPageParam extends PageParam {
    keyword?: string;
  }
}

export function getProductModelPage(
  params: ProductModelApi.ProductModelPageParam,
) {
  return requestClient.get<PageResult<ProductModelApi.ProductModel>>(
    '/product/model/page',
    { params },
  );
}

export function getProductModelList(productId?: number) {
  return requestClient.get<ProductModelApi.ProductModel[]>(
    '/product/model/list',
    {
      params: productId ? { productId } : {},
    },
  );
}

/**
 * 按关键词搜索型号列表（支持产品名称/型号名称/型号编码）
 */
export function searchProductModelList(keyword?: string) {
  return requestClient.get<ProductModelApi.ProductModel[]>(
    '/product/model/list',
    {
      params: { keyword },
    },
  );
}

/**
 * 按关键词分页搜索型号（支持产品名称/型号名称/型号编码）
 */
export function getProductModelSearchPage(
  params: ProductModelApi.ProductModelSearchPageParam,
) {
  return requestClient.get<PageResult<ProductModelApi.ProductModel>>(
    '/product/model/search-page',
    { params },
  );
}

export function getProductModel(id: number) {
  return requestClient.get<ProductModelApi.ProductModel>(
    `/product/model/get?id=${id}`,
  );
}

export function createProductModel(data: ProductModelApi.ProductModel) {
  return requestClient.post('/product/model/create', data);
}

export function updateProductModel(data: ProductModelApi.ProductModel) {
  return requestClient.put('/product/model/update', data);
}

export function deleteProductModel(id: number) {
  return requestClient.delete(`/product/model/delete?id=${id}`);
}

export function deleteProductModelList(ids: number[]) {
  return requestClient.delete('/product/model/delete-list', {
    params: { ids: ids.join(',') },
  });
}

export function exportProductModel(params: any) {
  return requestClient.download('/product/model/export-excel', { params });
}

export function getUnitList(modelId: number) {
  return requestClient.get<ProductModelApi.ProductModelUnit[]>(
    `/product/model/unit/list?modelId=${modelId}`,
  );
}

export function createUnit(data: ProductModelApi.ProductModelUnit) {
  return requestClient.post('/product/model/unit/create', data);
}

export function updateUnit(data: ProductModelApi.ProductModelUnit) {
  return requestClient.put('/product/model/unit/update', data);
}

export function deleteUnit(id: number) {
  return requestClient.delete(`/product/model/unit/delete?id=${id}`);
}

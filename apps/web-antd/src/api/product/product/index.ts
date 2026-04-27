import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductApi {
  export type ProductType = 1 | 2;

  export interface Product {
    id?: number;
    productName: string;
    productType: ProductType;
    unsalableRatio?: number;
    registrantName: string;
    registrantContact: string;
    registrantAddress: string;
    agentName?: string;
    dateCalcYear?: number;
    dateCalcMonth?: number;
    dateCalcDay?: number;
    managementCategory: number;
    productCategoryId?: number;
    productCategoryName?: string;
    medicalInsuranceCode?: string;
    registrations?: ProductRegistration[];
  }

  export interface ProductRegistration {
    id?: number;
    productId: number;
    productName: string;
    regName: string;
    regNumber: string;
    regFileUrl?: string;
    regApprovalDate?: string;
    regExpiryDate?: string;
    sort?: number;
  }

  export interface ProductPageParam extends PageParam {
    name?: string;
    productType?: ProductType;
  }
}

export function getProductPage(params: ProductApi.ProductPageParam) {
  return requestClient.get<PageResult<ProductApi.Product>>(
    '/product/product/page',
    { params },
  );
}

/**
 * 获取产品简单列表，用于关联选择
 */
export function getProductSimpleList(productType?: ProductApi.ProductType) {
  return requestClient.get<ProductApi.Product[]>(
    `/product/product/simple-list`,
    {
      params: { productType },
    },
  );
}

export function getProduct(id: number) {
  return requestClient.get<ProductApi.Product>(`/product/product/get?id=${id}`);
}

export function createProduct(data: ProductApi.Product) {
  return requestClient.post('/product/product/create', data);
}

export function updateProduct(data: ProductApi.Product) {
  return requestClient.put('/product/product/update', data);
}

export function deleteProduct(id: number) {
  return requestClient.delete(`/product/product/delete?id=${id}`);
}

export function exportProduct(params: any) {
  return requestClient.download('/product/product/export-excel', { params });
}

export function getRegistrationList(productId: number) {
  return requestClient.get<ProductApi.ProductRegistration[]>(
    `/product/product/registration/list?productId=${productId}`,
  );
}

export function createRegistration(data: ProductApi.ProductRegistration) {
  return requestClient.post('/product/product/registration/create', data);
}

export function updateRegistration(data: ProductApi.ProductRegistration) {
  return requestClient.put('/product/product/registration/update', data);
}

export function deleteRegistration(id: number) {
  return requestClient.delete(`/product/product/registration/delete?id=${id}`);
}

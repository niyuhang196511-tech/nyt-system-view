import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';
import type { ProductApi } from '#/api/product/product';

export namespace ProductCompanyTypeApi {
  export interface CompanyProductType {
    id?: number;
    companyId?: number;
    companyName?: string;
    productId: number;
    productName?: string;
    defaultProductType?: ProductApi.ProductType;
    productType: ProductApi.ProductType;
    createTime?: string;
  }

  export interface CompanyProductTypePageParam extends PageParam {
    productId?: number;
    productType?: ProductApi.ProductType;
  }
}

export function getCompanyProductTypePage(
  params: ProductCompanyTypeApi.CompanyProductTypePageParam,
) {
  return requestClient.get<
    PageResult<ProductCompanyTypeApi.CompanyProductType>
  >('/product/company-type/page', { params });
}

export function getCompanyProductType(id: number) {
  return requestClient.get<ProductCompanyTypeApi.CompanyProductType>(
    '/product/company-type/get',
    { params: { id } },
  );
}

export function createCompanyProductType(
  data: ProductCompanyTypeApi.CompanyProductType,
) {
  return requestClient.post('/product/company-type/create', data);
}

export function updateCompanyProductType(
  data: ProductCompanyTypeApi.CompanyProductType,
) {
  return requestClient.put('/product/company-type/update', data);
}

export function deleteCompanyProductType(id: number) {
  return requestClient.delete('/product/company-type/delete', {
    params: { id },
  });
}

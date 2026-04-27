/** 成品放行 API（对应后端 ProductReleaseController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductReleaseApi {
  /** 成品放行单 */
  export interface ProductRelease {
    id?: number;
    planId: number;
    releaseNumber?: string;
    releaseDate: string;
    productId?: number;
    modelId?: number;
    batchNumber: string;
    quantity: number;
    /** 放行结果：1-合格放行，0-不合格 */
    result?: number;
    releaser: string;
    remark?: string;
  }
}

export function getProductReleasePage(params: PageParam & { planId?: number }) {
  return requestClient.get<PageResult<ProductReleaseApi.ProductRelease>>(
    '/production/execute/release/page',
    { params },
  );
}

export function getProductRelease(id: number) {
  return requestClient.get<ProductReleaseApi.ProductRelease>(
    '/production/execute/release/get',
    { params: { id } },
  );
}

export function createProductRelease(data: ProductReleaseApi.ProductRelease) {
  return requestClient.post('/production/execute/release/create', data);
}

export function updateProductRelease(data: ProductReleaseApi.ProductRelease) {
  return requestClient.put('/production/execute/release/update', data);
}

export function deleteProductRelease(id: number) {
  return requestClient.delete('/production/execute/release/delete', {
    params: { id },
  });
}

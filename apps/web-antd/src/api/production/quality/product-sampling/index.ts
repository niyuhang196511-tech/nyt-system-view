/** 成品请检及抽样 API（对应后端 ProductSamplingController） */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductSamplingApi {
  /** 成品抽样记录 */
  export interface ProductSampling {
    id?: number;
    samplingNo?: string;
    planId?: number;
    planNo?: string;
    productName?: string;
    batchNo: string;
    sampleQuantity: number;
    totalQuantity: number;
    result?: number;
    inspector?: string;
    samplingDate: string;
    remark?: string;
    createTime?: string;
  }

  /** 成品抽样分页查询参数 */
  export interface ProductSamplingPageQO extends PageParam {
    samplingNo?: string;
    batchNo?: string;
    result?: number;
  }

  /** AQL 计算结果 */
  export interface AqlResult {
    totalQuantity: number;
    sampleSize: number;
    acceptanceNumber: number;
    rejectionNumber: number;
  }
}

export function getProductSamplingPage(
  params: ProductSamplingApi.ProductSamplingPageQO,
) {
  return requestClient.get<PageResult<ProductSamplingApi.ProductSampling>>(
    '/production/quality/product-sampling/page',
    { params },
  );
}

export function createProductSampling(data: ProductSamplingApi.ProductSampling) {
  return requestClient.post(
    '/production/quality/product-sampling/create',
    data,
  );
}

export function getProductSampling(id: number) {
  return requestClient.get<ProductSamplingApi.ProductSampling>(
    '/production/quality/product-sampling/get',
    { params: { id } },
  );
}

/** 根据总数量计算 AQL 抽样方案 */
export function calculateAql(totalQuantity: number) {
  return requestClient.get<ProductSamplingApi.AqlResult>(
    '/production/quality/aql/calculate',
    { params: { totalQuantity } },
  );
}

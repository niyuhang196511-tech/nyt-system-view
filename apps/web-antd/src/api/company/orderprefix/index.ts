import type { PageParam, PageResult } from '@vben/request';
import type { Dayjs } from 'dayjs';

import { requestClient } from '#/api/request';

export namespace CompanyOrderPrefixApi {
  /** 企业订单前缀信息 */
  export interface OrderPrefix {
    id: number; // id
    orderType?: number; // 订单类型
    orderPrefix?: string; // 订单前缀
  }
}

/** 查询企业订单前缀分页 */
export function getOrderPrefixPage(params: PageParam) {
  return requestClient.get<PageResult<CompanyOrderPrefixApi.OrderPrefix>>(
    '/company/order-prefix/page',
    { params },
  );
}

/** 查询企业订单前缀详情 */
export function getOrderPrefix(id: number) {
  return requestClient.get<CompanyOrderPrefixApi.OrderPrefix>(
    `/company/order-prefix/get?id=${id}`,
  );
}

/** 新增企业订单前缀 */
export function createOrderPrefix(data: CompanyOrderPrefixApi.OrderPrefix) {
  return requestClient.post('/company/order-prefix/create', data);
}

/** 修改企业订单前缀 */
export function updateOrderPrefix(data: CompanyOrderPrefixApi.OrderPrefix) {
  return requestClient.put('/company/order-prefix/update', data);
}

/** 删除企业订单前缀 */
export function deleteOrderPrefix(id: number) {
  return requestClient.delete(`/company/order-prefix/delete?id=${id}`);
}

/** 批量删除企业订单前缀 */
export function deleteOrderPrefixList(ids: number[]) {
  return requestClient.delete(
    `/company/order-prefix/delete-list?ids=${ids.join(',')}`,
  );
}

/** 导出企业订单前缀 */
export function exportOrderPrefix(params: any) {
  return requestClient.download('/company/order-prefix/export-excel', { params });
}
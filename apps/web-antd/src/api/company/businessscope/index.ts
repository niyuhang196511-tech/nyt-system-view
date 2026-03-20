import { requestClient } from '#/api/request';

export namespace CompanyBusinessScopeApi {
  export interface BusinessScope {
    businessScopeIds: number[];
  }
}

const BASE_URL = '/company/business-scope';

/**
 * 更新企业经营范围
 * @param data
 * @returns
 */
export function updateBusinessScope(
  data: CompanyBusinessScopeApi.BusinessScope,
) {
  return requestClient.put(`${BASE_URL}`, data);
}

/**
 * 获取企业经营范围
 * @returns
 */
export function getBusinessScope() {
  return requestClient.get<CompanyBusinessScopeApi.BusinessScope>(
    `${BASE_URL}`,
  );
}

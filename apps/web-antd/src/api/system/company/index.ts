import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace SystemCompanyApi {
  /** 公司信息信息 */
  export interface Company {
    id: number;
    companyName: string; // 公司名称
    companyCode: string; // 社会信用代码
    legalPerson: string; // 法人代表
    legalPersonPhone: string; // 法人代表联系电话
    companyAddress: string; // 公司地址
    deliveryProvince?: string; // 发货地址-省
    deliveryCity?: string; // 发货地址-市
    deliveryDistrict?: string; // 发货地址-区/县
    deliveryDetailAddress?: string; // 发货地址-详细地址
    deliveryFullAddress?: string; // 发货完整地址
    warehouseProvince?: string; // 仓库地址-省
    warehouseCity?: string; // 仓库地址-市
    warehouseDistrict?: string; // 仓库地址-区/县
    warehouseDetailAddress?: string; // 仓库地址-详细地址
    warehouseFullAddress?: string; // 仓库完整地址
    contractSignProvince?: string; // 合同签订地址-省
    contractSignCity?: string; // 合同签订地址-市
    contractSignDistrict?: string; // 合同签订地址-区/县
    contractSignDetailAddress?: string; // 合同签订地址-详细地址
    contractSignFullAddress?: string; // 合同签订完整地址
    outboundDescription?: string; // 出库单说明信息
    defaultContractTerms?: string; // 默认合同约定项
    landlineNumber: string; // 座机号
    openingBank: string; // 开户行
    openingBankAccount: string; // 开户行账号
    companySeal: string; // 公章
    registrationCertificate: string; // 备案凭证
    businessPermits: string; // 经营许可证
    roleId: number; // 角色ID
  }
}

/** 查询公司信息分页 */
export function getCompanyPage(params: PageParam) {
  return requestClient.get<PageResult<SystemCompanyApi.Company>>(
    '/system/company/page',
    { params },
  );
}

/** 查询公司信息详情 */
export function getCompany(id: number) {
  return requestClient.get<SystemCompanyApi.Company>(
    `/system/company/get?id=${id}`,
  );
}

/** 新增公司信息 */
export function createCompany(data: SystemCompanyApi.Company) {
  return requestClient.post('/system/company/create', data);
}

/** 修改公司信息 */
export function updateCompany(data: SystemCompanyApi.Company) {
  return requestClient.put('/system/company/update', data);
}

/** 查询当前公司信息 */
export function getCurrentCompany() {
  return requestClient.get<SystemCompanyApi.Company>('/system/company/current');
}

/** 修改当前公司信息 */
export function updateCurrentCompany(data: SystemCompanyApi.Company) {
  return requestClient.put('/system/company/current', data);
}

/** 删除公司信息 */
export function deleteCompany(id: number) {
  return requestClient.delete(`/system/company/delete?id=${id}`);
}

/** 批量删除公司信息 */
export function deleteCompanyList(ids: number[]) {
  return requestClient.delete(
    `/system/company/delete-list?ids=${ids.join(',')}`,
  );
}

/** 导出公司信息 */
export function exportCompany(params: any) {
  return requestClient.download('/system/company/export-excel', { params });
}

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

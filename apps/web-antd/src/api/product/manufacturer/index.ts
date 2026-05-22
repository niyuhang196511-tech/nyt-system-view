import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ManufacturerApi {
  export interface Manufacturer {
    id?: number;
    manufacturerName: string;
    manufacturerAddress: string;
    contactPerson: string;
    contactPhone: string;
    businessLicenseUrl?: string;
    licenses?: ManufacturerLicense[];
    records?: ManufacturerRecord[];
  }

  export interface ManufacturerLicense {
    id?: number;
    manufacturerId: number;
    licenseNumber: string;
    licenseFileUrl?: string;
    approvalDate?: string;
    expiryDate?: string;
  }

  export interface ManufacturerRecord {
    id?: number;
    manufacturerId: number;
    recordNumber: string;
    recordFileUrl?: string;
    approvalDate?: string;
    expiryDate?: string;
  }

  export interface ManufacturerPageParam extends PageParam {
    manufacturerName?: string;
  }
}

export function getManufacturerPage(
  params: ManufacturerApi.ManufacturerPageParam,
) {
  return requestClient.get<PageResult<ManufacturerApi.Manufacturer>>(
    '/product/manufacturer/page',
    { params },
  );
}

export function getManufacturerList() {
  return requestClient.get<ManufacturerApi.Manufacturer[]>(
    '/product/manufacturer/list',
  );
}

export function getManufacturer(id: number) {
  return requestClient.get<ManufacturerApi.Manufacturer>(
    `/product/manufacturer/get?id=${id}`,
  );
}

export function createManufacturer(data: ManufacturerApi.Manufacturer) {
  return requestClient.post('/product/manufacturer/create', data);
}

export function updateManufacturer(data: ManufacturerApi.Manufacturer) {
  return requestClient.put('/product/manufacturer/update', data);
}

export function deleteManufacturer(id: number) {
  return requestClient.delete(`/product/manufacturer/delete?id=${id}`);
}

export function deleteManufacturerList(ids: number[]) {
  return requestClient.delete('/product/manufacturer/delete-list', {
    params: { ids: ids.join(',') },
  });
}

export function exportManufacturer(params: any) {
  return requestClient.download('/product/manufacturer/export-excel', {
    params,
  });
}

export function getLicenseList(manufacturerId: number) {
  return requestClient.get<ManufacturerApi.ManufacturerLicense[]>(
    `/product/manufacturer/license/list?manufacturerId=${manufacturerId}`,
  );
}

export function createLicense(data: ManufacturerApi.ManufacturerLicense) {
  return requestClient.post('/product/manufacturer/license/create', data);
}

export function updateLicense(data: ManufacturerApi.ManufacturerLicense) {
  return requestClient.put('/product/manufacturer/license/update', data);
}

export function deleteLicense(id: number) {
  return requestClient.delete(`/product/manufacturer/license/delete?id=${id}`);
}

export function getRecordList(manufacturerId: number) {
  return requestClient.get<ManufacturerApi.ManufacturerRecord[]>(
    `/product/manufacturer/record/list?manufacturerId=${manufacturerId}`,
  );
}

export function createRecord(data: ManufacturerApi.ManufacturerRecord) {
  return requestClient.post('/product/manufacturer/record/create', data);
}

export function updateRecord(data: ManufacturerApi.ManufacturerRecord) {
  return requestClient.put('/product/manufacturer/record/update', data);
}

export function deleteRecord(id: number) {
  return requestClient.delete(`/product/manufacturer/record/delete?id=${id}`);
}

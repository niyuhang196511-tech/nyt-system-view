import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductionDeviceApi {
  export interface DeviceInfo {
    id?: number;
    deviceCode: string;
    deviceName: string;
    deviceType?: string;
    manufacturer?: string;
    purchaseDate?: string;
    location?: string;
    status?: number;
    remark?: string;
    createTime?: string;
  }

  export interface DeviceInfoPageQO extends PageParam {
    deviceName?: string;
    deviceType?: string;
    status?: number;
  }

  export interface MaintenanceRecord {
    id?: number;
    deviceId: number;
    deviceName?: string;
    maintenanceDate: string;
    maintainer: string;
    content: string;
    result?: string;
    cost?: number;
    remark?: string;
  }

  export interface MaintenancePageQO extends PageParam {
    deviceId?: number;
  }

  export interface MaintenanceSchedule {
    id?: number;
    deviceId: number;
    scheduleName: string;
    cycleType: number;
    cycleDays?: number;
    lastDate?: string;
    nextDate?: string;
    remark?: string;
  }

  export interface RepairRecord {
    id?: number;
    deviceId: number;
    deviceName?: string;
    faultDate: string;
    faultDesc: string;
    repairPerson?: string;
    repairDate?: string;
    repairResult?: string;
    cost?: number;
    status?: number;
    remark?: string;
  }

  export interface RepairPageQO extends PageParam {
    deviceId?: number;
    status?: number;
  }

  export interface ScrapRecord {
    id?: number;
    deviceId: number;
    deviceName?: string;
    scrapDate: string;
    reason: string;
    applicant: string;
    approver?: string;
    approveDate?: string;
    status?: number;
  }

  export interface UsageDetail {
    id?: number;
    usageId?: number;
    startTime: string;
    endTime?: string;
    operator: string;
    purpose: string;
    remark?: string;
  }

  export interface UsageRecord {
    id?: number;
    deviceId: number;
    deviceName?: string;
    usageDate: string;
    operator: string;
    purpose: string;
    remark?: string;
    details?: UsageDetail[];
  }
}

export function getDeviceInfoPage(
  params: ProductionDeviceApi.DeviceInfoPageQO,
) {
  return requestClient.get<PageResult<ProductionDeviceApi.DeviceInfo>>(
    '/production/device/info/page',
    { params },
  );
}

export function getDeviceInfo(id: number) {
  return requestClient.get<ProductionDeviceApi.DeviceInfo>(
    '/production/device/info/get',
    { params: { id } },
  );
}

export function createDeviceInfo(data: ProductionDeviceApi.DeviceInfo) {
  return requestClient.post('/production/device/info/create', data);
}

export function updateDeviceInfo(data: ProductionDeviceApi.DeviceInfo) {
  return requestClient.put('/production/device/info/update', data);
}

export function deleteDeviceInfo(id: number) {
  return requestClient.delete('/production/device/info/delete', {
    params: { id },
  });
}

export function getMaintenancePage(
  params: ProductionDeviceApi.MaintenancePageQO,
) {
  return requestClient.get<PageResult<ProductionDeviceApi.MaintenanceRecord>>(
    '/production/device/maintenance/page',
    { params },
  );
}

export function createMaintenanceRecord(
  data: ProductionDeviceApi.MaintenanceRecord,
) {
  return requestClient.post('/production/device/maintenance/create', data);
}

export function getMaintenanceScheduleList(deviceId: number) {
  return requestClient.get<ProductionDeviceApi.MaintenanceSchedule[]>(
    '/production/device/maintenance/schedule/list',
    { params: { deviceId } },
  );
}

export function createMaintenanceSchedule(
  data: ProductionDeviceApi.MaintenanceSchedule,
) {
  return requestClient.post(
    '/production/device/maintenance/schedule/create',
    data,
  );
}

export function updateMaintenanceSchedule(
  data: ProductionDeviceApi.MaintenanceSchedule,
) {
  return requestClient.put(
    '/production/device/maintenance/schedule/update',
    data,
  );
}

export function deleteMaintenanceSchedule(id: number) {
  return requestClient.delete(
    '/production/device/maintenance/schedule/delete',
    { params: { id } },
  );
}

export function getRepairPage(params: ProductionDeviceApi.RepairPageQO) {
  return requestClient.get<PageResult<ProductionDeviceApi.RepairRecord>>(
    '/production/device/repair/page',
    { params },
  );
}

export function createRepairRecord(data: ProductionDeviceApi.RepairRecord) {
  return requestClient.post('/production/device/repair/create', data);
}

export function completeRepair(id: number) {
  return requestClient.put('/production/device/repair/complete', null, {
    params: { id },
  });
}

export function createScrapRecord(data: ProductionDeviceApi.ScrapRecord) {
  return requestClient.post('/production/device/scrap/create', data);
}

export function approveScrap(id: number) {
  return requestClient.put('/production/device/scrap/approve', null, {
    params: { id },
  });
}

export function createUsageRecord(data: ProductionDeviceApi.UsageRecord) {
  return requestClient.post('/production/device/usage/create', data);
}

export function addUsageDetail(data: ProductionDeviceApi.UsageDetail) {
  return requestClient.post('/production/device/usage/detail/add', data);
}

export function getUsageDetailList(usageId: number) {
  return requestClient.get<ProductionDeviceApi.UsageDetail[]>(
    '/production/device/usage/detail/list',
    { params: { usageId } },
  );
}

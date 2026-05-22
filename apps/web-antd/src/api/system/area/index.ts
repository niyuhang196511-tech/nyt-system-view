import { requestClient } from '#/api/request';

export namespace SystemAreaApi {
  /** 地区信息 */
  export interface Area {
    id?: number;
    name: string;
    code: string;
    parentId?: number;
    level?: number;
    sort?: number;
    status?: number;
    createTime?: Date;
    children?: Area[];
  }
}

/** 获得地区树 */
export function getAreaTree() {
  return requestClient.get<SystemAreaApi.Area[]>('/system/region/tree');
}

/** 获得地区详情 */
export function getArea(id: number) {
  return requestClient.get<SystemAreaApi.Area>('/system/region/get', {
    params: { id },
  });
}

/** 新增地区 */
export function createArea(data: SystemAreaApi.Area) {
  return requestClient.post('/system/region/create', data);
}

/** 修改地区 */
export function updateArea(data: SystemAreaApi.Area) {
  return requestClient.put('/system/region/update', data);
}

/** 删除地区 */
export function deleteArea(id: number) {
  return requestClient.delete('/system/region/delete', { params: { id } });
}

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductionRawMaterialApi {
  export interface RawMaterial {
    id?: number;
    materialCode: string;
    materialName: string;
    classificationId?: number;
    classificationName?: string;
    unit: string;
    spec?: string;
    remark?: string;
    createTime?: string;
  }

  export interface PageQO extends PageParam {
    materialName?: string;
    classificationId?: number;
  }

  export interface MaterialModel {
    id?: number;
    materialId: number;
    modelCode: string;
    modelName: string;
    spec?: string;
  }

  export interface Classification {
    id?: number;
    name: string;
    parentId?: number;
    remark?: string;
  }
}

export function getRawMaterialPage(params: ProductionRawMaterialApi.PageQO) {
  return requestClient.get<PageResult<ProductionRawMaterialApi.RawMaterial>>(
    '/production/raw/material/page',
    { params },
  );
}

export function getRawMaterial(id: number) {
  return requestClient.get<ProductionRawMaterialApi.RawMaterial>(
    '/production/raw/material/get',
    { params: { id } },
  );
}

export function createRawMaterial(data: ProductionRawMaterialApi.RawMaterial) {
  return requestClient.post('/production/raw/material/create', data);
}

export function updateRawMaterial(data: ProductionRawMaterialApi.RawMaterial) {
  return requestClient.put('/production/raw/material/update', data);
}

export function deleteRawMaterial(id: number) {
  return requestClient.delete('/production/raw/material/delete', {
    params: { id },
  });
}

export function getMaterialModelList(materialId: number) {
  return requestClient.get<ProductionRawMaterialApi.MaterialModel[]>(
    '/material/model/list',
    { params: { materialId } },
  );
}

export function createMaterialModel(
  data: ProductionRawMaterialApi.MaterialModel,
) {
  return requestClient.post('/material/model/create', data);
}

export function updateMaterialModel(
  data: ProductionRawMaterialApi.MaterialModel,
) {
  return requestClient.put('/material/model/update', data);
}

export function deleteMaterialModel(id: number) {
  return requestClient.delete('/material/model/delete', { params: { id } });
}

export function getClassificationList() {
  return requestClient.get<ProductionRawMaterialApi.Classification[]>(
    '/classification/list',
  );
}

export function createClassification(
  data: ProductionRawMaterialApi.Classification,
) {
  return requestClient.post('/classification/create', data);
}

export function updateClassification(
  data: ProductionRawMaterialApi.Classification,
) {
  return requestClient.put('/classification/update', data);
}

export function deleteClassification(id: number) {
  return requestClient.delete('/classification/delete', { params: { id } });
}

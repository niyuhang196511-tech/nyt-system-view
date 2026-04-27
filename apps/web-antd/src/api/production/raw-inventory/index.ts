import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductionRawInventoryApi {
  export interface RawInventory {
    id?: number;
    materialId: number;
    materialCode?: string;
    materialName?: string;
    classificationName?: string;
    unit?: string;
    stockQuantity: number;
    safetyStock?: number;
    warehouseLocation?: string;
    updateTime?: string;
  }

  export interface PageQO extends PageParam {
    materialName?: string;
    classificationId?: number;
  }
}

export function getRawInventoryPage(params: ProductionRawInventoryApi.PageQO) {
  return requestClient.get<PageResult<ProductionRawInventoryApi.RawInventory>>(
    '/production/raw/inventory/page',
    { params },
  );
}

export function getRawInventory(id: number) {
  return requestClient.get<ProductionRawInventoryApi.RawInventory>(
    '/inventory/get',
    { params: { id } },
  );
}

export function getRawInventoryListByMaterial(materialId: number) {
  return requestClient.get<ProductionRawInventoryApi.RawInventory[]>(
    '/inventory/list',
    { params: { materialId } },
  );
}

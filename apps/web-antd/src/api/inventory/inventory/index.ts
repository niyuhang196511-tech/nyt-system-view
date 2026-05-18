import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace InventoryApi {
  /** 库存信息 */
  export interface Inventory {
    id?: number;
    productId?: number; // 产品ID
    modelId: number; // 型号ID
    modelName?: string; // 型号名称
    productName?: string; // 产品名称
    batchNumber?: string; // 批号（主字段）
    batchNo?: string; // 批号（兼容字段）
    quantity: number; // 库存数量
    productionDate?: string; // 生产日期
    expiryDate?: string; // 失效日期
    registrationId?: number; // 注册证ID
    regNumber?: string; // 注册证号
    regExpiryDate?: string; // 注册证有效期
  }

  /** 库存操作记录 */
  export interface InventoryOperation {
    id?: number;
    inventoryId: number;
    operationType: number; // 1=采购入库 2=采购退货 3=销货出库 4=销售退货 5=销货取消审核入库 6=采购入库取消审核出库 7=采购退货取消审核入库
    operationTypeName?: string;
    quantity: number;
    partnerId?: number;
    partnerName?: string;
    orderId?: number;
    orderType?: number;
    orderTypeName?: string;
    operationTime?: string;
    createTime?: string;
  }
}

/** 查询库存分页 */
export function getInventoryPage(params: PageParam) {
  return requestClient.get<PageResult<InventoryApi.Inventory>>(
    '/inventory/inventory/page',
    { params },
  );
}

/** 查询库存详情 */
export function getInventory(id: number) {
  return requestClient.get<InventoryApi.Inventory>(
    `/inventory/inventory/get?id=${id}`,
  );
}

/** 根据型号查询库存列表（含批号和数量） */
export function getInventoryListByModel(modelId: number, includeZero = false) {
  return requestClient.get<InventoryApi.Inventory[]>(
    '/inventory/inventory/list-by-model',
    { params: { modelId, includeZero } },
  );
}

/** 查询型号的库存总量 */
export function getInventoryTotalByModel(modelId: number) {
  return requestClient.get<number>(
    `/inventory/inventory/total-by-model?modelId=${modelId}`,
  );
}

/** 查询库存操作记录 */
export function getInventoryOperationList(inventoryId: number) {
  return requestClient.get<InventoryApi.InventoryOperation[]>(
    `/inventory/inventory/operation/list?inventoryId=${inventoryId}`,
  );
}

/** 导出库存 Excel */
export function exportInventory(params: any) {
  return requestClient.download('/inventory/inventory/export-excel', {
    params,
  });
}

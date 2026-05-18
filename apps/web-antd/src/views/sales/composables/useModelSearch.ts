/**
 * 型号搜索组合工具（仅保留组合层与类型导出，不直接维护请求地址）。
 */
export type {
  ModelPickerItem,
  PurchaseLatestPrice,
} from '#/api/sales/model-search';

/**
 * 按关键词搜索型号（无分页，默认候选场景）。
 */
export { searchModelsByKeyword } from '#/api/sales/model-search';

/**
 * 按关键词分页搜索型号（弹窗列表场景）。
 */
export { searchModelsPage } from '#/api/sales/model-search';

/**
 * 获取默认候选型号（最近采购 + 全量型号合并去重）。
 */

/**
 * 获取最近采购型号列表（用于未输入时默认候选）。
 */

/**
 * 获取产品简单列表（用于型号关联产品名称回填）。
 */

/**
 * 获取型号单位换算信息。
 */

/**
 * 获取供应商+型号最近采购价。
 */

/**
 * 校验供应商对型号的经营范围。
 */

export {
  ensurePurchaseInboundModelScope,
  ensurePurchaseOrderModelScope,
  ensureSalesOrderModelScope,
  fetchDefaultModelCandidates,
  fetchLatestPurchasePrice,
  fetchProductModelUnits,
  fetchProductsSimpleList,
  fetchRecentPurchaseModels,
  type ProductModelUnit,
  type SiteProduct,
} from '#/api/sales/model-search';

import {
  getProductModelSearchPage,
  getUnitList,
  searchProductModelList,
} from '#/api/product/model';
import { getProductSimpleList } from '#/api/product/product';
import { checkPurchaseInboundModelScope } from '#/api/sales/purchase-inbound';
import {
  checkPurchaseOrderModelScope,
  fetchPurchaseOrderLatestPrice,
  getPurchaseOrderRecentModels,
} from '#/api/sales/purchase-order';
import { checkSalesOrderModelScope } from '#/api/sales/sales-order';

export interface ModelPickerItem {
  modelId: number;
  modelName: string;
  modelCode?: string;
  productId?: number;
  productName?: string;
}

export interface ProductModelUnit {
  id: number;
  unitName: string;
  conversionQuantity: number;
  isDefault?: boolean | number;
}

export interface PurchaseLatestPrice {
  unitPrice: number;
  orderId: number;
  orderDate: string;
}

export interface SiteProduct {
  id: number;
  name?: string;
  productName?: string;
}

export interface ModelSearchPageResult {
  list: ModelPickerItem[];
  pageNo: number;
  pageSize: number;
  total: number;
}

function normalizeText(value?: string) {
  const text = value?.trim();
  return text || undefined;
}

function toSafeId(value?: number) {
  const id = Number(value ?? 0);
  return Number.isFinite(id) && id > 0 ? id : undefined;
}

function buildProductNameMap(products: SiteProduct[]) {
  const map = new Map<number, string>();
  products.forEach((item) => {
    const id = toSafeId(item.id);
    const name = normalizeText(item.productName ?? item.name);
    if (id && name) {
      map.set(id, name);
    }
  });
  return map;
}

async function getProductNameMap() {
  const productNameMap = new Map<number, string>();
  try {
    const productList = await getProductSimpleList();
    const map = buildProductNameMap(productList ?? []);
    map.forEach((name, id) => productNameMap.set(id, name));
  } catch {
    // 产品名补齐失败时不阻断型号检索。
  }

  return productNameMap;
}

function toPickerItem(model: {
  id?: number;
  modelCode?: string;
  modelName?: string;
  productId?: number;
  productName?: string;
}): ModelPickerItem {
  return {
    modelId: Number(model.id ?? 0),
    modelName: model.modelName ?? '',
    modelCode: model.modelCode,
    productId: toSafeId(model.productId),
    productName: normalizeText(model.productName),
  };
}

function mergePickerItem(base: ModelPickerItem, incoming: ModelPickerItem) {
  return {
    ...base,
    modelName: base.modelName || incoming.modelName,
    modelCode: base.modelCode || incoming.modelCode,
    productId: base.productId ?? incoming.productId,
    productName: normalizeText(base.productName ?? incoming.productName),
  } as ModelPickerItem;
}

async function enrichProductName(
  list: ModelPickerItem[],
): Promise<ModelPickerItem[]> {
  if (list.length === 0) {
    return list;
  }

  const hasMissingProductName = list.some(
    (item) =>
      !normalizeText(item.productName) && Number(item.productId ?? 0) > 0,
  );

  if (!hasMissingProductName) {
    return list;
  }

  const productMap = await getProductNameMap();
  if (productMap.size === 0) {
    return list;
  }

  return list.map((item) => {
    if (normalizeText(item.productName)) {
      return item;
    }
    const productId = toSafeId(item.productId);
    const fallbackName = productId ? productMap.get(productId) : undefined;
    return fallbackName
      ? {
          ...item,
          productName: fallbackName,
        }
      : item;
  });
}

/**
 * 按关键词搜索型号列表，默认返回前 limit 条结果。
 */
export async function searchModelsByKeyword(keyword: string, limit = 20) {
  const list = await searchProductModelList(keyword);
  const mapped = (list ?? [])
    .slice(0, limit)
    .map((item) => toPickerItem(item))
    .filter((item) => item.modelId > 0);
  return enrichProductName(mapped);
}

/**
 * 分页搜索型号数据。
 */
export async function searchModelsPage(
  keyword: string,
  pageNo = 1,
  pageSize = 10,
) {
  const page = await getProductModelSearchPage({ keyword, pageNo, pageSize });
  const mapped = (page?.list ?? [])
    .map((item) => toPickerItem(item))
    .filter((item) => item.modelId > 0);
  const enriched = await enrichProductName(mapped);
  return {
    list: enriched,
    total: page?.total ?? 0,
    pageNo,
    pageSize,
  } as ModelSearchPageResult;
}

/**
 * 获取最近采购型号作为默认候选。
 */
export async function fetchRecentPurchaseModels(limit = 20) {
  const list = await getPurchaseOrderRecentModels(limit);
  const mapped = (list ?? [])
    .map((item) => ({
      modelId: Number(item.modelId ?? 0),
      modelName: item.modelName ?? '',
      modelCode: item.modelCode,
      productId: toSafeId(item.productId),
      productName: normalizeText(item.productName),
    }))
    .filter((item) => item.modelId > 0);
  return enrichProductName(mapped);
}

/**
 * 获取默认候选（最近采购 + 全量型号），按“最近优先”合并并去重。
 */
export async function fetchDefaultModelCandidates(limit = 20) {
  const [recentResult, allResult] = await Promise.allSettled([
    fetchRecentPurchaseModels(limit),
    searchModelsPage('', 1, Math.max(limit, 50)),
  ]);

  const recent =
    recentResult.status === 'fulfilled' ? (recentResult.value ?? []) : [];
  const all =
    allResult.status === 'fulfilled' ? (allResult.value.list ?? []) : [];

  const mergedMap = new Map<number, ModelPickerItem>();
  [...recent, ...all].forEach((item) => {
    if (!item || !item.modelId) {
      return;
    }
    const existing = mergedMap.get(item.modelId);
    if (!existing) {
      mergedMap.set(item.modelId, item);
      return;
    }
    mergedMap.set(item.modelId, mergePickerItem(existing, item));
  });

  return enrichProductName([...mergedMap.values()].slice(0, limit));
}

/**
 * 获取产品简单列表。
 */
export async function fetchProductsSimpleList() {
  const list = await getProductSimpleList();
  return (list ?? [])
    .map((item) => ({
      id: Number(item.id ?? 0),
      name: item.productName ?? item.name,
    }))
    .filter((item) => item.id > 0);
}

/**
 * 获取型号单位换算列表。
 */
export function fetchProductModelUnits(modelId: number) {
  return getUnitList(modelId) as Promise<ProductModelUnit[]>;
}

/**
 * 获取供应商+型号最近已审核采购价。
 */
export function fetchLatestPurchasePrice(supplierId: number, modelId: number) {
  return fetchPurchaseOrderLatestPrice(
    supplierId,
    modelId,
  ) as Promise<null | PurchaseLatestPrice>;
}

/**
 * 校验供应商是否具备型号经营范围。
 */
export function ensurePurchaseOrderModelScope(
  supplierId: number,
  modelId: number,
) {
  return checkPurchaseOrderModelScope(supplierId, modelId);
}

/**
 * 校验采购入库当前公司是否具备型号经营范围。
 */
export function ensurePurchaseInboundModelScope(modelId: number) {
  return checkPurchaseInboundModelScope(modelId);
}

/**
 * 校验销售订单客户和当前公司是否具备型号经营范围。
 */
export function ensureSalesOrderModelScope(
  customerId: number,
  modelId: number,
) {
  return checkSalesOrderModelScope(customerId, modelId);
}

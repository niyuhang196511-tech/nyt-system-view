import { message } from 'ant-design-vue';

import { requestClient } from '#/api/request';

export const SALES_ORDER_TYPE = {
  PURCHASE_ORDER: 1,
  PURCHASE_STORAGE_ORDER: 2,
  PURCHASE_RETURN_ORDER: 3,
  SALE_ORDER: 4,
  SALE_DELIVERY_ORDER: 5,
  SALE_INVOICE_ORDER: 6,
  SALE_RETURN_ORDER: 7,
} as const;

type SalesOrderType =
  | keyof typeof SALES_ORDER_TYPE
  | (typeof SALES_ORDER_TYPE)[keyof typeof SALES_ORDER_TYPE];

interface OrderPrefixItem {
  id: number;
  orderType?: number;
  orderPrefix?: string;
}

const warnedKeys = new Set<string>();

function resolveOrderType(orderType: SalesOrderType): number {
  if (typeof orderType === 'number') {
    return orderType;
  }
  return SALES_ORDER_TYPE[orderType];
}

function warnOnce(key: string, text: string) {
  if (warnedKeys.has(key)) {
    return;
  }
  warnedKeys.add(key);
  message.warning(text);
}

export function getCurrentOrderDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function fetchOrderPrefixByType(
  orderType: SalesOrderType,
): Promise<OrderPrefixItem | null> {
  try {
    return await requestClient.get<OrderPrefixItem>(
      '/company/order-prefix/get-by-type',
      {
        params: { orderType: resolveOrderType(orderType) },
      },
    );
  } catch {
    return null;
  }
}

export async function generateOrderNumber(
  orderType: SalesOrderType,
  orderDate: string,
): Promise<string> {
  return requestClient.get<string>('/sales/order-number/generate', {
    params: {
      orderType: resolveOrderType(orderType),
      orderDate,
    },
  });
}

export async function initOrderNumber(params: {
  orderType: SalesOrderType;
  orderDate: string;
  setOrderNo: (orderNo: string) => void | Promise<void>;
  onMissingPrefix?: () => void | Promise<void>;
  missingPrefixMessage?: string;
  generationFailedMessage?: string;
}) {
  const {
    orderType,
    orderDate,
    setOrderNo,
    onMissingPrefix,
    missingPrefixMessage = '未配置订单前缀，请在企业设置中配置',
    generationFailedMessage = '订单编号生成失败，请稍后重试',
  } = params;
  const normalizedType = resolveOrderType(orderType);
  const prefix = await fetchOrderPrefixByType(orderType);
  if (!prefix?.orderPrefix) {
    if (onMissingPrefix) {
      await onMissingPrefix();
      return;
    }
    warnOnce(`missing-prefix-${normalizedType}`, missingPrefixMessage);
    return;
  }
  try {
    const generatedOrderNo = await generateOrderNumber(orderType, orderDate);
    await setOrderNo(generatedOrderNo);
  } catch {
    warnOnce(`order-no-failed-${normalizedType}`, generationFailedMessage);
  }
}

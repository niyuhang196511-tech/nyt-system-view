import { message } from 'ant-design-vue';

import { requestClient } from '#/api/request';

interface OrderPrefix {
  id: number;
  prefixCode: string;
  orderType: string;
  remark?: string;
}

export async function fetchOrderPrefixes(): Promise<OrderPrefix[]> {
  try {
    return await requestClient.get<OrderPrefix[]>('/company/orderprefix/list');
  } catch {
    return [];
  }
}

export async function generateOrderNumber(
  apiPath: string,
  prefix: string,
  orderDate: string,
): Promise<string> {
  return requestClient.get<string>(`${apiPath}/generate-order-number`, {
    params: { prefix, orderDate },
  });
}

export async function initOrderNumber(
  apiPath: string,
  orderType: string,
  orderDate: string,
  setOrderNo: (no: string) => void,
) {
  const prefixes = await fetchOrderPrefixes();
  const found = prefixes.find((p) => p.orderType === orderType);
  if (!found) {
    message.warning('未配置订单前缀，请在企业设置中配置');
    return;
  }
  const no = await generateOrderNumber(apiPath, found.prefixCode, orderDate);
  setOrderNo(no);
}

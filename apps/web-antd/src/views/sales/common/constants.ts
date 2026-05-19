/** 付款方式选项 */
export const PAYMENT_METHOD_OPTIONS = [
  { label: '先货后款', value: 0 },
  { label: '先款后货', value: 1 },
];

/** 开票类型选项 */
export const INVOICE_TYPE_OPTIONS = [
  { label: '专票', value: 0 },
  { label: '普票', value: 1 },
];

/** 状态选项 */
export const STATUS_OPTIONS = [
  { label: '待审核', value: 0 },
  { label: '审核通过', value: 1 },
  { label: '退货', value: 2 },
];

/** 状态类字段统一使用 Ant Design Vue Tag 颜色，便于销售管理列表保持一致。 */
export const PAYMENT_METHOD_TAG_COLORS: Record<number, string> = {
  0: 'processing',
  1: 'success',
};

export const INVOICE_TYPE_TAG_COLORS: Record<number, string> = {
  0: 'blue',
  1: 'cyan',
};

export const STATUS_TAG_COLORS: Record<number, string> = {
  0: 'warning',
  1: 'success',
  2: 'error',
};

export const PREVIEW_TAG_COLORS = {
  previewed: 'processing',
  unpreviewed: 'default',
} as const;

export function getOptionLabel(
  options: Array<{ label: string; value: number }>,
  value?: number,
) {
  return options.find((option) => option.value === value)?.label ?? '-';
}

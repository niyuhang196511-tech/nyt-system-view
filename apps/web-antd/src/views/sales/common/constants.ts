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

/** 常规审核状态选项 */
export const AUDIT_STATUS_OPTIONS = [
  { label: '待审核', value: 0 },
  { label: '审核通过', value: 1 },
];

/** 付款状态选项 */
export const PAYMENT_STATUS_OPTIONS = [
  { label: '未付款', value: 0 },
  { label: '已付款', value: 1 },
];

/** 开票进度状态选项 */
export const INVOICE_STATUS_OPTIONS = [
  { label: '未开票', value: 0 },
  { label: '部分开票', value: 1 },
  { label: '已开票', value: 2 },
];

/** 退货进度状态选项 */
export const RETURN_STATUS_OPTIONS = [
  { label: '未退货', value: 0 },
  { label: '部分退货', value: 1 },
  { label: '已退货', value: 2 },
];

/** 发票冲红状态选项 */
export const INVOICE_RED_STATUS_OPTIONS = [
  { label: '未冲红', value: 0 },
  { label: '部分冲红', value: 1 },
  { label: '已冲红', value: 2 },
];

/** @deprecated 审核状态请使用 AUDIT_STATUS_OPTIONS */
export const STATUS_OPTIONS = AUDIT_STATUS_OPTIONS;

/** @deprecated 发票审核状态请使用 AUDIT_STATUS_OPTIONS，冲红状态请使用 INVOICE_RED_STATUS_OPTIONS */
export const INVOICE_DOCUMENT_STATUS_OPTIONS = AUDIT_STATUS_OPTIONS;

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

export const PROGRESS_STATUS_TAG_COLORS: Record<number, string> = {
  0: 'default',
  1: 'processing',
  2: 'success',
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

/**
 * 采购订单 Word 文档生成
 */
import type { SalesPurchaseOrderApi } from '#/api/sales/purchase-order';

import {
  AlignmentType,
  Document,
  Paragraph,
  Table,
  TableRow,
  TextRun,
} from 'docx';

import {
  dataCell,
  downloadDocx,
  emptyParagraph,
  fmtAmount,
  fmtDate,
  headerCell,
  infoParagraph,
  titleParagraph,
} from './index';

/**
 * 导出采购订单 Word 文档（含采购产品明细）。
 */
export async function exportPurchaseOrderDocx(
  order: SalesPurchaseOrderApi.PurchaseOrder,
): Promise<void> {
  const statusText = order.status === 1 ? '已审核' : '待审核';
  const paymentMethodText = order.paymentMethod === 1 ? '先货后款' : '先款后货';
  const invoiceTypeText = order.invoiceType === 1 ? '专票' : '普票';

  const headerRow = new TableRow({
    children: [
      headerCell('序号', 600),
      headerCell('产品名称', 1800),
      headerCell('型号名称', 1600),
      headerCell('型号唯一码', 1700),
      headerCell('数量', 900),
      headerCell('单位', 900),
      headerCell('单价', 900),
      headerCell('小计', 1000),
    ],
  });

  const dataRows = (order.lines ?? []).map(
    (line, index) =>
      new TableRow({
        children: [
          dataCell(String(index + 1), AlignmentType.CENTER),
          dataCell(line.productName || ''),
          dataCell(line.modelName || ''),
          dataCell(line.modelCode || ''),
          dataCell(String(line.quantity ?? ''), AlignmentType.RIGHT),
          dataCell(line.unitName || line.unit || ''),
          dataCell(fmtAmount(line.unitPrice), AlignmentType.RIGHT),
          dataCell(fmtAmount(line.totalPrice), AlignmentType.RIGHT),
        ],
      }),
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, bottom: 720, left: 720, right: 720 },
          },
        },
        children: [
          titleParagraph('采购订单'),
          infoParagraph('订单编号', order.orderNumber || ''),
          infoParagraph('订单日期', fmtDate(order.orderDate)),
          infoParagraph('采购商', order.supplierName || ''),
          infoParagraph('付款方式', paymentMethodText),
          infoParagraph('开票类型', invoiceTypeText),
          infoParagraph('状态', statusText),
          infoParagraph('备注', order.remark || ''),
          emptyParagraph(),
          new Table({ rows: [headerRow, ...dataRows] }),
          emptyParagraph(),
          new Paragraph({
            children: [
              new TextRun({
                text: '合计金额：',
                bold: true,
                size: 24,
                font: '宋体',
              }),
              new TextRun({
                text: `¥ ${fmtAmount(order.totalAmount)}`,
                size: 24,
                font: '宋体',
              }),
            ],
            alignment: AlignmentType.RIGHT,
            spacing: { before: 200 },
          }),
          emptyParagraph(),
          new Paragraph({
            children: [
              new TextRun({
                text: '经办人：________________    ',
                size: 22,
                font: '宋体',
              }),
              new TextRun({
                text: '审核人：________________    ',
                size: 22,
                font: '宋体',
              }),
              new TextRun({
                text: '日期：________________',
                size: 22,
                font: '宋体',
              }),
            ],
            spacing: { before: 400 },
          }),
        ],
      },
    ],
  });

  await downloadDocx(doc, `采购订单_${order.orderNumber}.docx`);
}

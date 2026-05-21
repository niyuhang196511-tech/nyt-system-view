/**
 * 采购入库单 Word 文档生成
 */
import type { SalesPurchaseInboundApi } from '#/api/sales/purchase-inbound';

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
  fmtBool,
  fmtDate,
  headerCell,
  infoParagraph,
  titleParagraph,
} from './index';

export async function exportPurchaseInboundDocx(
  order: SalesPurchaseInboundApi.PurchaseInbound,
): Promise<void> {
  const statusText = order.status === 1 ? '已审核' : '待审核';

  const headerRow = new TableRow({
    children: [
      headerCell('序号', 600),
      headerCell('产品名称', 2000),
      headerCell('型号', 1800),
      headerCell('批次号', 1400),
      headerCell('数量', 800),
      headerCell('单价', 900),
      headerCell('小计', 900),
      headerCell('生产日期', 1200),
      headerCell('失效日期', 1200),
      headerCell('注册证号', 1600),
      headerCell('数量相符', 900),
      headerCell('包装相符', 900),
      headerCell('效期相符', 900),
    ],
  });

  const dataRows = (order.lines ?? []).map(
    (line, idx) =>
      new TableRow({
        children: [
          dataCell(String(idx + 1), AlignmentType.CENTER),
          dataCell(line.productName ?? ''),
          dataCell(line.modelName ?? ''),
          dataCell(line.batchNo ?? ''),
          dataCell(String(line.quantity ?? ''), AlignmentType.RIGHT),
          dataCell(fmtAmount(line.unitPrice), AlignmentType.RIGHT),
          dataCell(
            fmtAmount((line.quantity ?? 0) * (line.unitPrice ?? 0)),
            AlignmentType.RIGHT,
          ),
          dataCell(fmtDate(line.productionDate)),
          dataCell(fmtDate(line.expiryDate)),
          dataCell(line.registrationNo ?? ''),
          dataCell(fmtBool(line.qtyMatch), AlignmentType.CENTER),
          dataCell(fmtBool(line.packagingMatch), AlignmentType.CENTER),
          dataCell(fmtBool(line.expiryMatch), AlignmentType.CENTER),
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
          titleParagraph('采购入库单'),
          infoParagraph('单据编号', order.orderNo ?? ''),
          infoParagraph('入库日期', fmtDate(order.orderDate)),
          infoParagraph('供货商', order.supplierName ?? ''),
          infoParagraph('业务员', order.salesmanName ?? ''),
          infoParagraph('单据状态', statusText),
          infoParagraph('备注', order.remark ?? ''),
          emptyParagraph(),
          new Table({ rows: [headerRow, ...dataRows] }),
          emptyParagraph(),
          new Paragraph({
            children: [
              new TextRun({
                text: `合计金额：`,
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

  await downloadDocx(doc, `采购入库单_${order.orderNo}.docx`);
}

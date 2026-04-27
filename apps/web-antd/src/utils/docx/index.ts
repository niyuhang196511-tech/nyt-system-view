/**
 * Word 文档生成工具
 * 使用 docx 库生成标准 Word 文档，支持采购入库单、销货单、生产流程卡
 */
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { saveAs } from 'file-saver';

export {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  saveAs,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
};

/** 单元格边框样式 */
export const CELL_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 1 },
  bottom: { style: BorderStyle.SINGLE, size: 1 },
  left: { style: BorderStyle.SINGLE, size: 1 },
  right: { style: BorderStyle.SINGLE, size: 1 },
};

/** 标题段落 */
export function titleParagraph(text: string): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, size: 32, font: '宋体' })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
  });
}

/** 信息行段落（标签：值） */
export function infoParagraph(label: string, value: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({ text: `${label}：`, bold: true, size: 24, font: '宋体' }),
      new TextRun({ text: value || '', size: 24, font: '宋体' }),
    ],
    spacing: { after: 100 },
  });
}

/** 空行段落 */
export function emptyParagraph(): Paragraph {
  return new Paragraph({
    children: [new TextRun('')],
    spacing: { after: 100 },
  });
}

/** 表头单元格 */
export function headerCell(text: string, width?: number): TableCell {
  return new TableCell({
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true, size: 20, font: '宋体' })],
        alignment: AlignmentType.CENTER,
      }),
    ],
    borders: CELL_BORDERS,
    shading: { fill: 'E8E8E8' },
    width: width ? { size: width, type: WidthType.DXA } : undefined,
  });
}

/** 数据单元格 */
export function dataCell(
  text: string,
  align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT,
): TableCell {
  return new TableCell({
    children: [
      new Paragraph({
        children: [new TextRun({ text: text ?? '', size: 20, font: '宋体' })],
        alignment: align,
      }),
    ],
    borders: CELL_BORDERS,
  });
}

/** 生成并下载 Word 文档 */
export async function downloadDocx(
  doc: Document,
  filename: string,
): Promise<void> {
  const blob = await Packer.toBlob(doc);
  saveAs(blob, filename);
}

/** 格式化日期（取 yyyy-MM-dd） */
export function fmtDate(dateStr?: string): string {
  if (!dateStr) return '';
  return dateStr.slice(0, 10);
}

/** 格式化金额（两位小数） */
export function fmtAmount(amount?: number): string {
  if (amount === undefined || amount === null) return '0.00';
  return Number(amount).toFixed(2);
}

/** 是/否 */
export function fmtBool(val?: boolean): string {
  if (val === undefined || val === null) return '';
  return val ? '是' : '否';
}

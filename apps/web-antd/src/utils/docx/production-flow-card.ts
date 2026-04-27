/**
 * 生产流转卡 Word 文档生成
 */
import type { ProductionPlanApi } from '#/api/production/production-plan';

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
  fmtDate,
  headerCell,
  infoParagraph,
  titleParagraph,
} from './index';

const STATUS_MAP: Record<number, string> = {
  0: '待执行',
  1: '执行中',
  2: '已完成',
  3: '已取消',
};

const PLAN_STATUS_MAP: Record<number, string> = {
  0: '草稿',
  1: '进行中',
  2: '已完成',
  3: '已取消',
};

export async function exportProductionFlowCardDocx(
  plan: ProductionPlanApi.ProductionPlan,
  flowCards: ProductionPlanApi.FlowCard[],
): Promise<void> {
  const children: (Paragraph | Table)[] = [
    titleParagraph('生产流转卡'),
    infoParagraph('计划编号', plan.planNo),
    infoParagraph('计划日期', fmtDate(plan.planDate)),
    infoParagraph('产品名称', plan.productName ?? ''),
    infoParagraph('型号', plan.modelName ?? ''),
    infoParagraph('计划数量', String(plan.plannedQuantity ?? '')),
    infoParagraph('实际数量', String(plan.actualQuantity ?? '')),
    infoParagraph('开始日期', fmtDate(plan.startDate)),
    infoParagraph('结束日期', fmtDate(plan.endDate)),
    infoParagraph('状态', PLAN_STATUS_MAP[plan.status ?? 0] ?? ''),
    infoParagraph('备注', plan.remark ?? ''),
    emptyParagraph(),
  ];

  for (const card of flowCards) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `流转卡编号：${card.flowCardNo}    数量：${card.quantity}    状态：${STATUS_MAP[card.status ?? 0] ?? ''}`,
            bold: true,
            size: 22,
            font: '宋体',
          }),
        ],
        spacing: { before: 200, after: 100 },
      }),
    );

    if (card.processes && card.processes.length > 0) {
      const headerRow = new TableRow({
        children: [
          headerCell('序号', 600),
          headerCell('工序名称', 2000),
          headerCell('状态', 1000),
          headerCell('操作人', 1400),
          headerCell('开始时间', 1800),
          headerCell('结束时间', 1800),
        ],
      });

      const processRows = [...card.processes]
        .sort((a, b) => (a.processOrder ?? 0) - (b.processOrder ?? 0))
        .map(
          (proc, idx) =>
            new TableRow({
              children: [
                dataCell(String(idx + 1), AlignmentType.CENTER),
                dataCell(proc.processName),
                dataCell(
                  STATUS_MAP[proc.status ?? 0] ?? '',
                  AlignmentType.CENTER,
                ),
                dataCell(proc.operator ?? ''),
                dataCell(proc.startTime ? proc.startTime.slice(0, 16) : ''),
                dataCell(proc.endTime ? proc.endTime.slice(0, 16) : ''),
              ],
            }),
        );

      children.push(new Table({ rows: [headerRow, ...processRows] }));
    }

    children.push(emptyParagraph());
  }

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: '制单人：________________    ',
          size: 22,
          font: '宋体',
        }),
        new TextRun({
          text: '审核人：________________    ',
          size: 22,
          font: '宋体',
        }),
        new TextRun({ text: '日期：________________', size: 22, font: '宋体' }),
      ],
      spacing: { before: 400 },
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
        children,
      },
    ],
  });

  await downloadDocx(doc, `生产流转卡_${plan.planNo}.docx`);
}

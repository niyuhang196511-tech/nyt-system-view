import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const BUSINESS_TEMPLATE_SCENE = 'SALES_CONTRACT';

export const templateKeyOptions = [
  { label: '销售合同-自研/生产类', value: 'SALES_CONTRACT_PRODUCTION' },
  { label: '销售合同-经营类', value: 'SALES_CONTRACT_BUSINESS' },
];

export const templateStatusOptions = [
  { color: 'success', label: '启用', value: 0 },
  { color: 'default', label: '停用', value: 1 },
];

export const defaultWatermarkState = {
  enabled: false,
  text: `\${companyName}`,
};

export const sampleData = {
  salesOrderNo: 'SO20260521001',
  contractNo: 'ASXS-260521054-001',
  orderDate: '2026-05-21',
  customerName: '青岛悦宏医疗器械有限公司',
  companyName: '青岛安枢医疗科技有限公司',
  paymentMethod: '电汇',
  invoiceType: '增值税专用发票',
  productTypeName: '经营类产品',
  totalAmount: '8700.00',
  amountUpper: '捌仟柒佰圆整',
  totalQuantity: '3',
  lineSummary: '一次性使用刨刀/磨头/锯片 7205313 3盒',
  lines: [
    {
      productName: '一次性使用刨刀/磨头/锯片',
      manufacturerName: '美国施乐辉有限公司内窥镜事业部',
      modelName: '7205313',
      unitName: '盒',
      quantity: 3,
      unitPrice: '2900.00',
      totalPrice: '8700.00',
    },
  ],
  lineTableRowsHtml:
    '<tr><td class="text-left">一次性使用刨刀/磨头/锯片</td><td class="text-left">美国施乐辉有限公司内窥镜事业部</td><td>7205313</td><td>盒</td><td>3</td><td>2900.00</td><td>8700.00</td></tr>',
  contractClauses:
    '1. 双方按销售订单约定履行交付与验收。\n2. 质量标准以双方确认的技术资料为准。',
  signPlace: '山东省济南市',
  deliveryTimeClause: '甲方收到货款后，当日或第二个工作日发货。',
  transportClause: '物流送货至乙方指定地址，甲方承担运费。',
  settlementClause: '乙方以电汇方式汇款，款到发货。开具13%增值税专用发票',
  qualityClause:
    '须为生产企业原厂出品，原装进口，并符合中国医疗器械管理政策，否则无条件退货退款。',
  acceptanceClause: '请先验货，再签收物流。签收后视为验收合格。',
  jurisdictionPlace: '山东省济南市',
  companyAddress: '山东省青岛市莱西市河头店镇长莱路1号5602室',
  companyPhone: '18615603399',
  companyBankName: '招商银行股份有限公司青岛城阳支行',
  companyBankAccount: '532916163610008',
  companyCreditCode: '91370285MAEJDT5W3E',
  companySigner: '李秋菊',
  customerAddress: '山东省青岛市市北区哈尔滨路52号1号楼1411户',
  customerPhone: '0532-83680809',
  customerBankName: '中国工商银行股份有限公司青岛延安三路支行',
  customerBankAccount: '3803053509100000787',
  customerCreditCode: '91370203MA3MAY78X6',
  customerSigner: '尹作平',
  companySeal: '',
  customerSeal: '',
  companySealDisplay: 'none',
  customerSealDisplay: 'none',
  remark: '模板预览数据',
};

export const defaultDesignerContent = ` <style>
      @page { size: A4; margin: 5mm 5mm; }
      body { margin: 0; color: #111; font-size: 12px; }
      .title {font-weight: normal;}
      .purchase-contract { width: 100%; line-height: 1.72; }
      .doc-header, .doc-footer { position: fixed; left: 0; right: 0; color: #666; font-size: 10px; }
      .doc-header { top: -12mm; text-align: right; }
      .doc-footer { bottom: -12mm; display: flex; justify-content: space-between; }
      .avoid-break { break-inside: avoid; page-break-inside: avoid; }
      .purchase-contract h1 { margin: 0 0 14px; text-align: center; font-size: 25px; letter-spacing: 10px;  }
      .contract-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; margin-bottom: 8px; }
      .section-title { margin: 8px 0 5px;  }
      .goods-table { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 4px 0 8px; }
      .goods-table th, .goods-table td { border: 1px solid #111; padding: 5px 4px; text-align: center; vertical-align: middle; word-break: break-all; }
      .goods-table th { font-weight: normal; }
      .goods-table .text-left { text-align: left; }



      .party-table {
        width: 100%;
        margin-top: 16px;
        border-collapse: collapse;
        table-layout: fixed;
      }

      .party-table > tbody > tr > td {
        width: 50%;
        vertical-align: top;
        padding-right: 24px;
        position: relative;
      }

      .party-table > tbody > tr > td:last-child {
        padding-right: 0;
      }

      .party-col {
        position: relative;
        min-height: 174px;
      }

      .party-title {
        font-size: 14px;
        margin-bottom: 8px;
      }

      .party-line {
        margin-bottom: 4px;
        line-height: 1.72;
      }

      .party-label {
        display: inline-block;
        vertical-align: top;
      }

      .party-value {
        display: inline-block;
        vertical-align: top;
        word-break: break-all;
      }

      .sign-line {
        margin-top: 10px;
      }

      .party-seal { position: absolute; right: 18px; bottom: 8px; width: 118px; height: 118px; object-fit: contain; opacity: .9; }
      .company-seal { display: \${companySealDisplay}; }
      .customer-seal { display: \${customerSealDisplay}; }
    </style>
    <article class="purchase-contract">
      <h1 class="title">购销合同</h1>
      <div class="contract-meta">
        <div></div>
        <div>合同编号：\${contractNo}</div>
        <div>甲方（供货方）：\${companyName}</div>
        <div>签订日期：\${orderDate}</div>
        <div>乙方（采购方）：\${customerName}</div>
        <div>签订地点：\${signPlace}</div>
      </div>
      <div class="section-title">一、货物名称及价格</div>
      <table class="goods-table">
        <thead>
          <tr>
            <th style="width: 22%">产品名称</th>
            <th style="width: 24%">生产厂家</th>
            <th style="width: 15%">规格型号</th>
            <th style="width: 7%">单位</th>
            <th style="width: 8%">数量</th>
            <th style="width: 12%">含税单价</th>
            <th style="width: 12%">含税金额</th>
          </tr>
        </thead>
        <tbody>
          {{#each lines}}
          <tr>
            <td>\${productName}</td>
            <td>\${manufacturerName}</td>
            <td>\${modelName}</td>
            <td>\${unitName}</td>
            <td>\${quantity}</td>
            <td>\${unitPrice}</td>
            <td>\${totalPrice}</td>
          </tr>
          {{/each}}
          <tr>
            <td>合计</td>
            <td></td>
            <td></td>
            <td></td>
            <td>\${totalQuantity}</td>
            <td></td>
            <td>\${totalAmount}</td>
          </tr>
        </tbody>
      </table>
      <div>合计人民币(大写)：\${amountUpper}</div>
      <section>
        <div>二、交货时间：\${deliveryTimeClause}</div>
        <div>三、运输及费用承担方式：\${transportClause}</div>
        <div>四、货款结算方式：\${settlementClause}</div>
        <div>五、质保与违约责任：\${qualityClause}</div>
        <div>六、质量验收时效：\${acceptanceClause}</div>
        <div>七、本协议法律争议管辖地为\${jurisdictionPlace}。</div>
        <div>
          八、合同一式两份，双方签字盖章后生效。扫描件具有同等法律效力。
        </div>
      </section>

      <table class="party-table avoid-break">
        <tbody>
          <tr>
            <td>
              <div class="party-col">
                <div class="party-line">
                  <span class="party-label">甲方：</span>
                  <span class="party-value">\${companyName}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">地址：</span>
                  <span class="party-value">\${companyAddress}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">电话：</span>
                  <span class="party-value">\${companyPhone}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">开户行：</span>
                  <span class="party-value">\${companyBankName}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">账号：</span>
                  <span class="party-value">\${companyBankAccount}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">统一社会信用代码：</span>
                  <span class="party-value">\${companyCreditCode}</span>
                </div>

                <div class="party-line sign-line">
                  <span class="party-label">签约代表：</span>
                  <span class="party-value">\${companySigner}</span>
                </div>

                <img class="party-seal company-seal" src="\${companySeal}" />
              </div>
            </td>

            <td>
              <div class="party-col">
                <div class="party-line">
                  <span class="party-label">乙方：</span>
                  <span class="party-value">\${customerName}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">地址：</span>
                  <span class="party-value">\${customerAddress}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">电话：</span>
                  <span class="party-value">\${customerPhone}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">开户行：</span>
                  <span class="party-value">\${customerBankName}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">账号：</span>
                  <span class="party-value">\${customerBankAccount}</span>
                </div>

                <div class="party-line">
                  <span class="party-label">统一社会信用代码：</span>
                  <span class="party-value">\${customerCreditCode}</span>
                </div>

                <div class="party-line sign-line">
                  <span class="party-label">签约代表：</span>
                  <span class="party-value">\${customerSigner}</span>
                </div>

                <img class="party-seal customer-seal" src="\${customerSeal}" />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </article>`;

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'name',
      label: '模板名称',
      component: 'Input',
      componentProps: {
        allowClear: true,
        placeholder: '请输入模板名称',
      },
    },
    {
      fieldName: 'templateKey',
      label: '模板标识',
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: templateKeyOptions,
        placeholder: '请选择模板标识',
      },
    },
  ];
}

/** 固定业务模板列表字段 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'name',
      title: '模板名称',
      minWidth: 180,
    },
    {
      field: 'templateKey',
      title: '模板标识',
      minWidth: 260,
    },
    {
      field: 'outputFormat',
      title: '输出格式',
      width: 100,
      align: 'center',
    },
    {
      field: 'fixed',
      title: '固定模板',
      width: 110,
      align: 'center',
      slots: { default: 'fixed' },
    },
    {
      field: 'status',
      title: '状态',
      width: 100,
      align: 'center',
      slots: { default: 'status' },
    },
    {
      field: 'createTime',
      title: '创建时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

export function getStatusMeta(status?: number) {
  return (
    templateStatusOptions.find((item) => item.value === status) ??
    templateStatusOptions[1]!
  );
}

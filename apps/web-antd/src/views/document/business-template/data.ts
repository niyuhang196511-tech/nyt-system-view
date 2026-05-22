import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

export const BUSINESS_TEMPLATE_SCENE = 'SALES_CONTRACT';

export const templateKeyOptions = [
  { label: '销售合同-自研/生产类', value: 'SALES_CONTRACT_PRODUCTION' },
  { label: '销售合同-经营类', value: 'SALES_CONTRACT_BUSINESS' },
];

export type BusinessTemplateKey =
  | 'SALES_CONTRACT_BUSINESS'
  | 'SALES_CONTRACT_PRODUCTION';

export interface TemplateVariableItem {
  label: string;
  placeholder: string;
  description?: string;
}

export interface TemplateVariableGroup {
  title: string;
  items: TemplateVariableItem[];
}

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
  contractTerms: [
    { contractTermParagraphsHtml: '二、双方按销售订单约定履行交付与验收。' },
    { contractTermParagraphsHtml: '三、质量标准以双方确认的技术资料为准。' },
  ],
  contractTermParagraphsHtml:
    '二、双方按销售订单约定履行交付与验收。\n三、质量标准以双方确认的技术资料为准。',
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

export const defaultDesignerContent = `<style>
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

  .party-seal{position:absolute;top:18px;right:18px;width:180px;height:180px;object-fit:contain;opacity:.9;pointer-events:none}.company-seal{display:\${companySealDisplay}}.customer-seal{display:\${customerSealDisplay}}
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
    {{#each contractTerms}}
    <div>\${contractTermParagraphsHtml}</div>
    {{/each}}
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
</article>
`;

const productionDesignerContent = `<style>
  @page{size:A4;margin:10mm}*{box-sizing:border-box}body{margin:0;color:#111;font-family:"SimSun","Microsoft YaHei",Arial,sans-serif;font-size:12px;line-height:1.72}.contract{width:100%}.avoid-break{break-inside:avoid;page-break-inside:avoid}.contract-title{margin:0 0 14px;text-align:center;font-size:25px;font-weight:400;letter-spacing:10px;line-height:1.3}.contract-meta{display:table;width:100%;margin-bottom:8px;table-layout:fixed}.meta-row{display:table-row}.meta-cell{display:table-cell;width:50%;padding:0 12px 2px 0;vertical-align:top}.section{margin-top:10px}.section-title{margin:0 0 4px;text-indent:2em;line-height:1.5}.clause{margin:6px 0;text-align:justify;text-indent:2em}.party-table{width:100%;margin-top:14px;border-collapse:collapse;table-layout:fixed}.party-table td{width:50%;padding-right:24px;vertical-align:top}.party-table td:last-child{padding-right:0}.party-card{position:relative;min-height:174px}.party-line{margin-bottom:4px;table-layout:fixed}.party-label,.party-value{display:table-cell;vertical-align:top}.party-label{white-space:nowrap}.party-value{word-break:break-all}.party-line.short-label .party-label{}.party-line.signer{margin-top:10px}.party-seal{position:absolute;top:18px;right:18px;width:180px;height:180px;object-fit:contain;opacity:.9;pointer-events:none}.company-seal{display:\${companySealDisplay}}.customer-seal{display:\${customerSealDisplay}}.list-title{margin:10px 0 4px;text-align:center;font-size:16px;font-weight:400}.goods-table{width:100%;margin:4px 0 8px;border-collapse:collapse;table-layout:fixed}.goods-table th,.goods-table td{border:1px solid #111;padding:5px 4px;text-align:center;vertical-align:middle;word-break:break-all;line-height:1.45}.goods-table th{font-weight:400}.goods-table .text-left{text-align:left}.goods{position: relative;}.goods .goods-seal {position: absolute; left: 20px; top: 20px; width: 180px; height: 180px; object-fit: contain; opacity: .9;;display:\${companySealDisplay}; }
</style>
<article class="contract">
  <h1 class="contract-title">购销合同</h1>
  <div class="contract-meta">
    <div class="meta-row">
      <div class="meta-cell"></div>
      <div class="meta-cell">合同编号：\${contractNo}</div>
    </div>
    <div class="meta-row">
      <div class="meta-cell">甲方（供货方）：\${companyName}</div>
      <div class="meta-cell">签订日期：\${orderDate}</div>
    </div>
    <div class="meta-row">
      <div class="meta-cell">乙方（采购方）：\${customerName}</div>
      <div class="meta-cell">签订地点：\${signPlace}</div>
    </div>
  </div>
  <section class="section">
    <div class="section-title">一、合同标的</div>
    <p class="clause">
      乙方根据实际需求，以“采购订单”形式确定需采购的医疗器械产品名称、型号规格、数量等信息，订单详见附页采购清单，与本合同具有同等法律效力。
    </p>
  </section>
  <section class="section">
    <div class="section-title">二、价款支付</div>
    <p class="clause">
      1.预付款：本合同签订之日起 3
      个工作日内，乙方（采购方）向甲方（供货方）一次性支付100%全额合同款。
    </p>
    <p class="clause">
      2.发票开具：甲方在收到全额货款后，向乙方开具对应金额的 13%
      增值税专用发票。
    </p>
  </section>
  <section class="section">
    <div class="section-title">三、交货条款</div>
    <p class="clause">
      1.交货期限：甲方应在收到约定的预付款/全额货款后 3
      个工作日内，按照合同约定的产品规格、数量安排发货（针对定制产品或大批量订单，交货期由双方另行协商确认）。
    </p>
    <p class="clause">
      2.缺货处理：如遇不可抗力或生产产能原因导致交货延迟，甲方应及时书面通知乙方，双方可协商顺延交货期或部分发货。
    </p>
    <p class="clause">
      3.运输方式及费用：甲方负责通过公路物流/快递将货物发往乙方指定收货地址。
    </p>
    <p class="clause">
      4.风险转移：货物毁损、灭失的风险，在货物交付（即乙方或乙方指定收货人签字/盖章确认收货）之前由甲方承担；交付之后由乙方承担。
    </p>
  </section>
  <section class="section">
    <div class="section-title">四、质量验收时效条款</div>
    <p class="clause">
      1.表面瑕疵检验：乙方应在签收货物之日起 3
      个工作日内，对货物的品名、规格型号、数量、外包装等进行验收。如有不符或破损，须在上述期限内以书面形式（含照片/视频证据）向甲方提出异议；逾期未提出的，视为表面检验合格。
    </p>
    <p class="clause">
      2.隐蔽瑕疵检验：对于非外观可直接识别的产品质量或性能问题，乙方应在发现问题之日起5个工作日内向甲方书面反馈。
    </p>
  </section>
  <section class="section">
    <div class="section-title">五、质保与违约责任条款</div>
    <p class="clause">
      质量保证：甲方保证所供产品为本厂生产的原装正品，具备合法有效的医疗器械注册证/备案凭证，且符合国家相关医疗器械质量管理标准。乙方应当有符合规定的医疗器械经营资质，且符合国家相关医疗器械质量管理标准。
    </p>
  </section>
  <section class="section">
    <div class="section-title">六、换货条款</div>
    <p class="clause">
      1.为支持乙方开展终端销售，针对常规备货产品，甲方提供以下换货支持：
    </p>
    <p class="clause">
      （1）换货期限：自乙方签收货物之日起 6 个月（180天）内。
    </p>
    <p class="clause">
      （2）换货条件：申请换货的产品必须满足外包装完好无损、封贴未拆、未经使用、配件及说明书齐全、未受潮受污染，且产品剩余有效期不得少于总有效期的2/3（或具体剩余月数），完全不影响甲方进行二次销售。
    </p>
    <p class="clause">
      2.费用承担：因乙方业务调整导致的换货，由乙方自行承担往返的所有物流运输费用。
    </p>
    <p class="clause">
      3.排除限制：定制化产品、因储存不当导致损坏的产品，以及属于低值易耗且已拆封的抛弃式耗材，不在本换货条款范围内。
    </p>
  </section>
  <section class="section">
    <div class="section-title">七、违约责任</div>
    <p class="clause">
      1.乙方无正当理由逾期提货、拒收货物的，应承担由此产生的仓储费、物流费及合同总金额10%的违约金。
    </p>
    <p class="clause">
      2.乙方未按本合同约定条件申请换货或强行要求换货的，甲方有权拒绝，因此造成的损失由乙方自行承担。
    </p>
  </section>
  <section class="section">
    <div class="section-title">八、争议处理条款</div>
    <p class="clause">
      本合同在履行过程中如发生争议，双方应本着诚实信用的原则友好协商解决。协商不成的，任何一方均有权向甲方所在地山东省济南市具有管辖权的人民法院提起诉讼。
    </p>
  </section>
  <section class="section">
    <div class="section-title">
      九、本合同一式两份，双方签字盖章后生效。扫描件具有同等法律效力。
    </div>
  </section>
  <table class="party-table avoid-break">
    <tbody>
      <tr>
        <td>
          <div class="party-card">
            <div class="party-line short-label">
              <span class="party-label">甲方：</span
              ><span class="party-value">\${companyName}</span>
            </div>
            <div class="party-line short-label">
              <span class="party-label">地址：</span
              ><span class="party-value">\${companyAddress}</span>
            </div>
            <div class="party-line short-label">
              <span class="party-label">电话：</span
              ><span class="party-value">\${companyPhone}</span>
            </div>
            <div class="party-line">
              <span class="party-label">开户行：</span
              ><span class="party-value">\${companyBankName}</span>
            </div>
            <div class="party-line short-label">
              <span class="party-label">账号：</span
              ><span class="party-value">\${companyBankAccount}</span>
            </div>
            <div class="party-line">
              <span class="party-label">统一社会信用代码：</span
              ><span class="party-value">\${companyCreditCode}</span>
            </div>
            <div class="party-line signer">
              <span class="party-label">签约代表：</span
              ><span class="party-value">\${companySigner}</span>
            </div>
            <img
              class="party-seal company-seal"
              src="\${companySeal}"
              alt="甲方印章"
            />
          </div>
        </td>
        <td>
          <div class="party-card">
            <div class="party-line">
              <span class="party-label">乙方：</span
              ><span class="party-value">\${customerName}</span>
            </div>
            <div class="party-line short-label">
              <span class="party-label">地址：</span
              ><span class="party-value">\${customerAddress}</span>
            </div>
            <div class="party-line short-label">
              <span class="party-label">电话：</span
              ><span class="party-value">\${customerPhone}</span>
            </div>
            <div class="party-line">
              <span class="party-label">开户行：</span
              ><span class="party-value">\${customerBankName}</span>
            </div>
            <div class="party-line short-label">
              <span class="party-label">账号：</span
              ><span class="party-value">\${customerBankAccount}</span>
            </div>
            <div class="party-line">
              <span class="party-label">统一社会信用代码：</span
              ><span class="party-value">\${customerCreditCode}</span>
            </div>
            <div class="party-line signer">
              <span class="party-label">签约代表：</span
              ><span class="party-value">\${customerSigner}</span>
            </div>
            <img
              class="party-seal customer-seal"
              src="\${customerSeal}"
              alt="乙方印章"
            />
          </div>
        </td>
      </tr>
    </tbody>
  </table>
  <section class="goods avoid-break">
    <div class="list-title">采购清单</div>
    <table class="goods-table">
      <thead>
        <tr>
          <th style="width: 15%">产品名称</th>
          <th style="width: 18%">生产厂家</th>
          <th style="width: 10%">规格型号</th>
          <th style="width: 5.5%">单位</th>
          <th style="width: 5.5%">数量</th>
          <th style="width: 8.5%">含税单价</th>
          <th style="width: 9.5%">含税金额</th>
          <th style="width: 13%">注册证号</th>
          <th style="width: 15%">生产备案编号</th>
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
          <td>\${registrationNo}</td>
          <td>\${productionRecordNumber}</td>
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
          <td></td>
          <td></td>
        </tr>
        <tr>
          <td class="text-left" colspan="9">
            合计人民币（大写）：\${amountUpper}
          </td>
        </tr>
      </tbody>
    </table>
    <img class="goods-seal" src="\${companySeal}" alt="甲方印章" />
  </section>
</article>
`;

const productionSampleData = {
  ...sampleData,
  contractNo: 'ASXS-SC-260521001',
  productTypeName: '自研/生产类产品',
  totalAmount: '12600.00',
  amountUpper: '壹万贰仟陆佰圆整',
  totalQuantity: '6',
  lineSummary: '医用冲洗器械包 NYT-CX-01 6套',
  lines: [
    {
      productName: '医用冲洗器械包',
      manufacturerName: '青岛安枢医疗科技有限公司',
      modelName: 'NYT-CX-01',
      unitName: '套',
      quantity: 6,
      unitPrice: '2100.00',
      totalPrice: '12600.00',
      registrationNo: '鲁济械备20170177号',
      productionRecordNumber: '鲁济食药监械生产备20170031号',
    },
  ],
  qualityClause:
    '甲方保证产品为自研/生产类合格产品，符合双方确认的技术资料、注册资料及质量验收要求。',
  deliveryTimeClause:
    '甲方按生产排期完成质检后发货，具体发货时间以双方确认为准。',
};

export const defaultDesignerContentMap: Record<BusinessTemplateKey, string> = {
  SALES_CONTRACT_BUSINESS: defaultDesignerContent,
  SALES_CONTRACT_PRODUCTION: productionDesignerContent,
};

export const sampleDataMap: Record<BusinessTemplateKey, Record<string, any>> = {
  SALES_CONTRACT_BUSINESS: sampleData,
  SALES_CONTRACT_PRODUCTION: productionSampleData,
};

export const templateVariableGroups: Record<
  BusinessTemplateKey,
  TemplateVariableGroup[]
> = {
  SALES_CONTRACT_BUSINESS: buildVariableGroups(
    '经营类合同按购销条款、配送和验收信息组织。',
  ),
  SALES_CONTRACT_PRODUCTION: buildVariableGroups(
    '自研/生产类合同按生产质检、技术资料和验收标准组织。',
  ),
};

export function getDefaultDesignerContent(templateKey?: string) {
  return (
    defaultDesignerContentMap[normalizeTemplateKey(templateKey)] ??
    defaultDesignerContent
  );
}

export function getSampleData(templateKey?: string) {
  return JSON.parse(
    JSON.stringify(
      sampleDataMap[normalizeTemplateKey(templateKey)] ?? sampleData,
    ),
  );
}

export function getVariableGroups(templateKey?: string) {
  return templateVariableGroups[normalizeTemplateKey(templateKey)] ?? [];
}

function normalizeTemplateKey(templateKey?: string): BusinessTemplateKey {
  return templateKey === 'SALES_CONTRACT_PRODUCTION'
    ? 'SALES_CONTRACT_PRODUCTION'
    : 'SALES_CONTRACT_BUSINESS';
}

function buildVariableGroups(note: string): TemplateVariableGroup[] {
  return [
    {
      title: '模板说明',
      items: [
        {
          label: note,
          placeholder: '.avoid-break',
          description: '整块换页样式',
        },
      ],
    },
    {
      title: '基础信息',
      items: [
        { label: '合同编号', placeholder: '\${contractNo}' },
        { label: '销售订单号', placeholder: '\${salesOrderNo}' },
        { label: '订单日期', placeholder: '\${orderDate}' },
        { label: '签订地点', placeholder: '\${signPlace}' },
        { label: '产品类型', placeholder: '\${productTypeName}' },
        { label: '总金额', placeholder: '\${totalAmount}' },
        { label: '大写金额', placeholder: '\${amountUpper}' },
        { label: '备注', placeholder: '\${remark}' },
      ],
    },
    {
      title: '双方信息',
      items: [
        { label: '甲方名称', placeholder: '\${companyName}' },
        { label: '甲方地址', placeholder: '\${companyAddress}' },
        { label: '甲方电话', placeholder: '\${companyPhone}' },
        { label: '甲方开户行', placeholder: '\${companyBankName}' },
        { label: '甲方账号', placeholder: '\${companyBankAccount}' },
        { label: '甲方信用代码', placeholder: '\${companyCreditCode}' },
        { label: '甲方代表', placeholder: '\${companySigner}' },
        { label: '乙方名称', placeholder: '\${customerName}' },
        { label: '乙方地址', placeholder: '\${customerAddress}' },
        { label: '乙方电话', placeholder: '\${customerPhone}' },
        { label: '乙方开户行', placeholder: '\${customerBankName}' },
        { label: '乙方账号', placeholder: '\${customerBankAccount}' },
        { label: '乙方信用代码', placeholder: '\${customerCreditCode}' },
        { label: '乙方代表', placeholder: '\${customerSigner}' },
      ],
    },
    {
      title: '明细列表',
      items: [
        {
          label: '明细循环',
          placeholder: '{{#each lines}}...{{/each}}',
          description: '在循环内部使用行字段',
        },
        { label: '序号', placeholder: '\${@index}' },
        { label: '产品名称', placeholder: '\${productName}' },
        { label: '生产厂家', placeholder: '\${manufacturerName}' },
        { label: '规格型号', placeholder: '\${modelName}' },
        { label: '单位', placeholder: '\${unitName}' },
        { label: '数量', placeholder: '\${quantity}' },
        { label: '单价', placeholder: '\${unitPrice}' },
        { label: '金额', placeholder: '\${totalPrice}' },
        { label: '注册证号', placeholder: '\${registrationNo}' },
        {
          label: '生产备案/许可证编号',
          placeholder: '\${productionRecordNumber}',
        },
        { label: '总数量', placeholder: '\${totalQuantity}' },
      ],
    },
    {
      title: '条款与印章',
      items: [
        { label: '交货时间', placeholder: '\${deliveryTimeClause}' },
        { label: '运输方式', placeholder: '\${transportClause}' },
        { label: '结算方式', placeholder: '\${settlementClause}' },
        { label: '质保条款', placeholder: '\${qualityClause}' },
        {
          label: '合作约定项循环',
          placeholder: '{{#each contractTerms}}...{{/each}}',
        },
        {
          label: '合作约定项段落文本',
          placeholder: '\${contractTermParagraphsHtml}',
        },
        { label: '验收条款', placeholder: '\${acceptanceClause}' },
        { label: '管辖地', placeholder: '\${jurisdictionPlace}' },
        { label: '甲方印章图片', placeholder: '\${companySeal}' },
        { label: '甲方印章显示', placeholder: '\${companySealDisplay}' },
        { label: '乙方印章图片', placeholder: '\${customerSeal}' },
        { label: '乙方印章显示', placeholder: '\${customerSealDisplay}' },
      ],
    },
  ];
}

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

<script lang="ts" setup>
import type { SystemAreaApi } from '#/api/system/area';
import type { SystemCompanyApi } from '#/api/system/company';

import { computed, reactive, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';

import { Button, Cascader, Card, Form, Input, message, Space } from 'ant-design-vue';

import { FileUpload } from '#/components/upload';
import { getAreaTree } from '#/api/system/area';
import { getCurrentCompany, updateCurrentCompany } from '#/api/system/company';

import AddressParser from '../../system/area/modules/address-parser.vue';

defineOptions({ name: 'CurrentCompany' });

type AddressKind = 'contractSign' | 'delivery' | 'warehouse';

interface ParsedAddress {
  province: string;
  city: string;
  district: string;
  detailAddress: string;
}

const loading = ref(false);
const saving = ref(false);
const activeAddressKind = ref<AddressKind>('delivery');
const regionTree = ref<SystemAreaApi.Area[]>([]);
const form = reactive<Partial<SystemCompanyApi.Company>>({});

const cascaderOptions = computed(() => convertRegionOptions(regionTree.value));

const [AddressParserModal, addressParserModalApi] = useVbenModal({
  connectedComponent: AddressParser,
  destroyOnClose: true,
});

async function loadData() {
  loading.value = true;
  try {
    const [company, regions] = await Promise.all([
      getCurrentCompany(),
      getAreaTree(),
    ]);
    Object.assign(form, company);
    regionTree.value = regions ?? [];
  } finally {
    loading.value = false;
  }
}

async function handleSave() {
  saving.value = true;
  try {
    await updateCurrentCompany(form as SystemCompanyApi.Company);
    message.success('保存成功');
    await loadData();
  } finally {
    saving.value = false;
  }
}

function openParser(kind: AddressKind) {
  activeAddressKind.value = kind;
  addressParserModalApi.setData({ closeOnParsed: true }).open();
}

function handleParsed(parsed: ParsedAddress) {
  setAddress(activeAddressKind.value, [
    parsed.province,
    parsed.city,
    parsed.district,
  ]);
  form[`${activeAddressKind.value}DetailAddress` as keyof SystemCompanyApi.Company] =
    parsed.detailAddress as any;
}

function getAddress(kind: AddressKind) {
  return [
    form[`${kind}Province` as keyof SystemCompanyApi.Company],
    form[`${kind}City` as keyof SystemCompanyApi.Company],
    form[`${kind}District` as keyof SystemCompanyApi.Company],
  ].filter(Boolean) as string[];
}

function setAddress(kind: AddressKind, value: string[]) {
  (form as Record<string, any>)[`${kind}Province`] = value?.[0];
  (form as Record<string, any>)[`${kind}City`] = value?.[1];
  (form as Record<string, any>)[`${kind}District`] = value?.[2];
}

function convertRegionOptions(list: SystemAreaApi.Area[] = []): any[] {
  return list.map((item) => ({
    label: item.name,
    value: item.name,
    children: item.children?.length ? convertRegionOptions(item.children) : undefined,
  }));
}

loadData();
</script>

<template>
  <Page auto-content-height>
    <AddressParserModal @parsed="handleParsed" />
    <div class="mx-auto max-w-[1180px] space-y-4" :class="{ 'opacity-60': loading }">
      <Card size="small" title="基础信息">
        <Form layout="vertical">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Form.Item label="公司名称" required>
              <Input v-model:value="form.companyName" placeholder="请输入公司名称" />
            </Form.Item>
            <Form.Item label="社会信用代码">
              <Input v-model:value="form.companyCode" disabled />
            </Form.Item>
            <Form.Item label="法人代表">
              <Input v-model:value="form.legalPerson" placeholder="请输入法人代表" />
            </Form.Item>
            <Form.Item label="法人联系电话">
              <Input v-model:value="form.legalPersonPhone" placeholder="请输入法人联系电话" />
            </Form.Item>
            <Form.Item label="座机号">
              <Input v-model:value="form.landlineNumber" placeholder="请输入座机号" />
            </Form.Item>
            <Form.Item label="公司地址">
              <Input v-model:value="form.companyAddress" placeholder="请输入公司地址" />
            </Form.Item>
            <Form.Item label="开户行">
              <Input v-model:value="form.openingBank" placeholder="请输入开户行" />
            </Form.Item>
            <Form.Item label="开户行账号">
              <Input v-model:value="form.openingBankAccount" placeholder="请输入开户行账号" />
            </Form.Item>
          </div>
        </Form>
      </Card>

      <Card size="small" title="地址信息">
        <Form layout="vertical">
          <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Form.Item label="发货地址">
              <Space direction="vertical" class="w-full">
                <Cascader
                  :options="cascaderOptions"
                  :value="getAddress('delivery')"
                  placeholder="请选择省/市/区"
                  class="w-full"
                  @change="(value) => setAddress('delivery', value as string[])"
                />
                <Input v-model:value="form.deliveryDetailAddress" placeholder="详细地址" />
                <Button size="small" @click="openParser('delivery')">地址解析</Button>
              </Space>
            </Form.Item>
            <Form.Item label="仓库地址">
              <Space direction="vertical" class="w-full">
                <Cascader
                  :options="cascaderOptions"
                  :value="getAddress('warehouse')"
                  placeholder="请选择省/市/区"
                  class="w-full"
                  @change="(value) => setAddress('warehouse', value as string[])"
                />
                <Input v-model:value="form.warehouseDetailAddress" placeholder="详细地址" />
                <Button size="small" @click="openParser('warehouse')">地址解析</Button>
              </Space>
            </Form.Item>
            <Form.Item label="合同签订地址">
              <Space direction="vertical" class="w-full">
                <Cascader
                  :options="cascaderOptions"
                  :value="getAddress('contractSign')"
                  placeholder="请选择省/市/区"
                  class="w-full"
                  @change="(value) => setAddress('contractSign', value as string[])"
                />
                <Input v-model:value="form.contractSignDetailAddress" placeholder="详细地址" />
                <Button size="small" @click="openParser('contractSign')">地址解析</Button>
              </Space>
            </Form.Item>
          </div>
        </Form>
      </Card>

      <Card size="small" title="合同与单据">
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Form.Item label="默认合同约定项">
            <Input.TextArea
              v-model:value="form.defaultContractTerms"
              :auto-size="{ minRows: 5, maxRows: 10 }"
              placeholder="每行一条，合作企业未单独维护时默认使用"
            />
          </Form.Item>
          <Form.Item label="出库单说明信息">
            <Input.TextArea
              v-model:value="form.outboundDescription"
              :auto-size="{ minRows: 5, maxRows: 10 }"
              placeholder="用于销货单、销售发票单、销售退货单底部说明"
            />
          </Form.Item>
        </div>
      </Card>

      <Card size="small" title="资质与印章">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Form.Item label="公章">
            <FileUpload v-model:value="form.companySeal" />
          </Form.Item>
          <Form.Item label="备案凭证">
            <FileUpload v-model:value="form.registrationCertificate" />
          </Form.Item>
          <Form.Item label="经营许可证">
            <FileUpload v-model:value="form.businessPermits" />
          </Form.Item>
        </div>
      </Card>

      <div class="flex justify-end">
        <Button type="primary" :loading="saving" @click="handleSave">
          保存
        </Button>
      </div>
    </div>
  </Page>
</template>

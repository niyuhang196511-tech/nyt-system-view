<script lang="ts" setup>
import { reactive } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

interface ParsedAddress {
  province: string;
  city: string;
  district: string;
  detailAddress: string;
  contactName: string;
  contactPhone: string;
}

const municipalities = ['北京市', '上海市', '天津市', '重庆市'];
const regionSuffixPattern =
  /(自治区|特别行政区|[省市盟旗县区]|自治州|地区|自治县)/;

const form = reactive({
  rawText: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  contactName: '',
  contactPhone: '',
});

function resetResult() {
  form.province = '';
  form.city = '';
  form.district = '';
  form.detailAddress = '';
  form.contactName = '';
  form.contactPhone = '';
}

function parseAddressText(rawText: string): ParsedAddress {
  const normalized = rawText
    .replaceAll(/[，,]/g, ' ')
    .replaceAll(/\s+/g, ' ')
    .trim();
  const result: ParsedAddress = {
    province: '',
    city: '',
    district: '',
    detailAddress: '',
    contactName: '',
    contactPhone: '',
  };
  if (!normalized) {
    return result;
  }

  const phoneMatch = normalized.match(/(1[3-9]\d{9})/);
  if (phoneMatch) {
    result.contactPhone = phoneMatch[1] || '';
  }

  let addressPart = normalized;
  if (result.contactPhone) {
    addressPart = addressPart.replace(result.contactPhone, ' ').trim();
  }

  const trailingNameMatch = addressPart.match(/([一-龥]{2,5})\s*$/);
  if (trailingNameMatch) {
    result.contactName = trailingNameMatch[1] || '';
    addressPart = addressPart.slice(0, trailingNameMatch.index).trim();
  }

  // 1) 省/自治区/特别行政区
  const provinceMatch = addressPart.match(/^(.+?(省|自治区|特别行政区))/);
  if (provinceMatch) {
    result.province = provinceMatch[1] || '';
    addressPart = addressPart.slice(result.province.length);
  } else {
    // 2) 直辖市
    const matchedMunicipality = municipalities.find((item) =>
      addressPart.startsWith(item),
    );
    if (matchedMunicipality) {
      result.province = matchedMunicipality;
      result.city = matchedMunicipality;
      addressPart = addressPart.slice(matchedMunicipality.length);
    }
  }

  // 市/自治州/地区/盟
  if (!result.city) {
    const cityMatch = addressPart.match(/^(.+?(市|自治州|地区|盟))/);
    if (cityMatch) {
      result.city = cityMatch[1] || '';
      addressPart = addressPart.slice(result.city.length);
    }
  }

  // 区/县/旗/自治县/县级市
  const districtMatch = addressPart.match(/^(.+?([区县旗市]|自治县))/);
  if (districtMatch) {
    const districtCandidate = districtMatch[1] || '';
    if (regionSuffixPattern.test(districtCandidate)) {
      result.district = districtCandidate;
      addressPart = addressPart.slice(result.district.length);
    }
  }

  result.detailAddress = addressPart.trim();
  return result;
}

const emit = defineEmits<{
  parsed: [value: ParsedAddress];
}>();

const [Modal, modalApi] = useVbenModal({
  onConfirm: async () => {
    if (!form.rawText.trim()) {
      message.warning('请输入待解析的地址文本');
      return;
    }
    const parsed = parseAddressText(form.rawText);
    form.province = parsed.province;
    form.city = parsed.city;
    form.district = parsed.district;
    form.detailAddress = parsed.detailAddress;
    form.contactName = parsed.contactName;
    form.contactPhone = parsed.contactPhone;
    emit('parsed', parsed);
    message.success('解析完成');
    const data = modalApi.getData<{ closeOnParsed?: boolean }>();
    if (data?.closeOnParsed) {
      await modalApi.close();
    }
  },
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      form.rawText = '';
      resetResult();
    }
  },
});
</script>

<template>
  <Modal title="地址解析工具" class="w-4/5">
    <div class="mx-4">
      <div class="mb-2 text-sm font-medium">原始地址文本</div>
      <a-textarea
        v-model:value="form.rawText"
        :rows="4"
        placeholder="例如：山东省济南市天桥区xxx街道xxx号11-11-1 张三 18949283773"
      />
      <div class="mt-4 grid grid-cols-3 gap-3">
        <a-input v-model:value="form.province" placeholder="省" readonly />
        <a-input v-model:value="form.city" placeholder="市" readonly />
        <a-input
          v-model:value="form.district"
          placeholder="区/县/旗"
          readonly
        />
        <a-input
          v-model:value="form.detailAddress"
          class="col-span-3"
          placeholder="详细地址"
          readonly
        />
        <a-input v-model:value="form.contactName" placeholder="姓名" readonly />
        <a-input
          v-model:value="form.contactPhone"
          placeholder="手机号"
          readonly
        />
      </div>
    </div>
  </Modal>
</template>

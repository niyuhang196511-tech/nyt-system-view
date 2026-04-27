<script setup lang="ts">
import type { SystemBusinessScopeApi } from '#/api/system/businessscope';

import { onMounted, ref } from 'vue';

import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import {
  getBusinessScope,
  updateBusinessScope,
} from '#/api/company/businessscope';
import { getAllBusinessScope } from '#/api/system/businessscope';
import BusinessscopeSelect from '#/views/company/components/businessscope-select/index.vue';

const businessScopes = ref<Array<SystemBusinessScopeApi.BusinessScope>>([]);
const selectIds = ref<number[]>([]);

const handlerUpdate = async (ids: number[]) => {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.updating', '企业经营范围'),
    duration: 0,
  });

  try {
    await updateBusinessScope({
      businessScopeIds: [...new Set(ids)],
    });
    message.success($t('ui.actionMessage.updateSuccess', '企业经营范围'));
  } finally {
    hideLoading();
  }
};

const fetchBusinessScopes = async () => {
  const response = await getAllBusinessScope();
  businessScopes.value = response;
};

const fetchCompanyBusinessScope = async () => {
  const response = await getBusinessScope();
  selectIds.value = response.businessScopeIds;
};

onMounted(async () => {
  await fetchBusinessScopes();
  await fetchCompanyBusinessScope();
});
</script>
<template>
  <BusinessscopeSelect
    :business-scopes="businessScopes"
    :select-ids="selectIds"
    @save="handlerUpdate"
  />
</template>

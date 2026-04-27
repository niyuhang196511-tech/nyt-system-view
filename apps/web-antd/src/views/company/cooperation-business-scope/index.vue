<script setup lang="ts">
import type { SystemBusinessScopeApi } from '#/api/system/businessscope';

import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import {
  getBusinessScope,
  updateBusinessScope,
} from '#/api/company/businessscope';
import { getAllBusinessScope } from '#/api/system/businessscope';
import BusinessscopeSelect from '#/views/company/components/businessscope-select/index.vue';

const route = useRoute();
const companyId = ref<null | number>(null);

watch(
  () => route.query.companyId,
  (newCompanyId) => {
    companyId.value = newCompanyId ? Number(newCompanyId) : null;
  },
  { immediate: true },
);

const businessScopes = ref<Array<SystemBusinessScopeApi.BusinessScope>>([]);
const selectIds = ref<number[]>([]);

const handlerUpdate = async (ids: number[]) => {
  if (companyId.value === null) {
    message.warning($t('ui.actionMessage.noTarget', '缺少企业 ID，无法更新'));
    return;
  }

  const hideLoading = message.loading({
    content: $t('ui.actionMessage.updating', '企业经营范围'),
    duration: 0,
  });

  try {
    await updateBusinessScope({
      companyId: companyId.value,
      businessScopeIds: [...new Set(ids)],
    });
    message.success($t('ui.actionMessage.updateSuccess', '企业经营范围'));
  } catch (error) {
    // 如果请求失败，给出友好提示
    // error 可能是 AxiosError，message 会自动序列化部分信息
    message.error($t('ui.actionMessage.updateFail', '更新企业经营范围失败'));
    // 打印到控制台，帮助排查
    console.error(error);
    throw error;
  } finally {
    hideLoading();
  }
};

const fetchBusinessScopes = async () => {
  try {
    const response = await getAllBusinessScope();
    businessScopes.value = response;
  } catch (error) {
    message.error($t('ui.actionMessage.loadFail', '获取经营范围列表失败'));
    console.error(error);
  }
};

let companyFetchSeq = 0; // 用于避免并发请求覆盖
const fetchCompanyBusinessScope = async () => {
  if (companyId.value === null) {
    selectIds.value = [];
    return;
  }

  const seq = ++companyFetchSeq;
  try {
    const response = await getBusinessScope(companyId.value);
    // 如果不是最新的请求结果，则丢弃
    if (seq !== companyFetchSeq) return;
    selectIds.value = response.businessScopeIds || [];
  } catch (error) {
    message.error($t('ui.actionMessage.loadFail', '获取企业经营范围失败'));
    console.error(error);
  }
};

// 只在组件挂载时获取一次全量经营范围列表
onMounted(async () => {
  await fetchBusinessScopes();
  // 并在初始 companyId 已存在时获取企业已选项
  if (companyId.value !== null) {
    await fetchCompanyBusinessScope();
  }
});

// 监听 companyId，只在其变化时请求企业已选范围（避免重复请求全量列表）
watch(companyId, async () => {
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

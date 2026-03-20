<script setup lang="ts">
import type { SystemBusinessScopeApi } from '#/api/system/businessscope';

import { onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';
import { IconifyIcon } from '@vben/icons';
import { $t } from '@vben/locales';

import { Button, message, Tabs } from 'ant-design-vue';

import {
  getBusinessScope,
  updateBusinessScope,
} from '#/api/company/businessscope';
import { getAllBusinessScope } from '#/api/system/businessscope';

import Grid from './modules/grid.vue';

const managementCategories = getDictOptions(DICT_TYPE.SYSTEM_BUSINESS_SCOPE);

const businessScopes = ref<Array<SystemBusinessScopeApi.BusinessScope>>([]);

const subTabsVal = ref<string>(
  (managementCategories[0]?.value || '') as string,
);

/**
 * 根据管理类别过滤业务范围
 * @param managementCategory 管理类别
 */
const filteredBusinessScopes = (managementCategory: string) => {
  return businessScopes.value.filter(
    (scope) => scope.managementCategory?.toString() === managementCategory,
  );
};

const gridRefs = ref<Record<string, InstanceType<typeof Grid>>>({});

const setGridRef = (key: string, el: InstanceType<typeof Grid> | null) => {
  if (el) {
    gridRefs.value[key] = el;
  } else {
    // 组件卸载时清理
    delete gridRefs.value[key];
  }
};

const handlerUpdate = async () => {
  const ids: number[] = [];
  Object.values(gridRefs.value).forEach((grid) => {
    const gridIds = grid.handleCheckIds();
    ids.push(...gridIds);
  });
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
  Object.values(gridRefs.value).forEach((grid) => {
    grid.handleSetCheckedIds(response.businessScopeIds);
  });
};

onMounted(async () => {
  await fetchBusinessScopes();
  fetchCompanyBusinessScope();
});
</script>
<template>
  <Page auto-content-height>
    <Tabs v-model:active-key="subTabsVal" type="card">
      <Tabs.TabPane
        :force-render="true"
        v-for="category in managementCategories"
        :key="category.value as string"
        :tab="category.label"
        :name="category.value"
      >
        <Grid
          :title="category.label"
          :list="filteredBusinessScopes(category.value as string)"
          :ref="
            (el) =>
              setGridRef(
                category.value as string,
                el as InstanceType<typeof Grid>,
              )
          "
        />
      </Tabs.TabPane>
    </Tabs>

    <div
      class="mt-5 flex flex-row justify-center"
      v-access:code="['company:business-scope:update']"
    >
      <Button type="primary" round @click="handlerUpdate">
        <IconifyIcon icon="lucide:pencil" />保存修改
      </Button>
    </div>
  </Page>
</template>

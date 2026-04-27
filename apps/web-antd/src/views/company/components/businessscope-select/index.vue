<script setup lang="ts">
import type { SystemBusinessScopeApi } from '#/api/system/businessscope';

import { ref, watch } from 'vue';

import { Page } from '@vben/common-ui';
import { DICT_TYPE } from '@vben/constants';
import { getDictOptions } from '@vben/hooks';
import { IconifyIcon } from '@vben/icons';

import { Button, Tabs } from 'ant-design-vue';

import Grid from './modules/grid.vue';

interface IProps {
  businessScopes: Array<SystemBusinessScopeApi.BusinessScope>;
  selectIds: number[];
}

interface IEmits {
  (e: 'save', ids: number[]): void;
}

const props = withDefaults(defineProps<IProps>(), {
  businessScopes: () => [],
  selectIds: () => [],
});

const emits = defineEmits<IEmits>();

const managementCategories = getDictOptions(DICT_TYPE.SYSTEM_BUSINESS_SCOPE);

const subTabsVal = ref<string>(
  (managementCategories[0]?.value || '') as string,
);

/**
 * 根据管理类别过滤业务范围
 * @param managementCategory 管理类别
 */
const filteredBusinessScopes = (managementCategory: string) => {
  return props.businessScopes.filter(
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

  emits('save', ids);
};

watch([() => props.selectIds], ([newSelectIds]) => {
  Object.values(gridRefs.value).forEach((grid) => {
    grid.handleSetCheckedIds(newSelectIds);
  });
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

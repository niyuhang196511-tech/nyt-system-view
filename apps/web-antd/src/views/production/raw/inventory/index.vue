<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ProductionRawInventoryApi } from '#/api/production/raw-inventory';

import { Page } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getRawInventoryPage } from '#/api/production/raw-inventory';

import { useGridColumns, useGridFormSchema } from './data';

defineOptions({ name: 'ProductionRawInventory' });

const [Grid] = useVbenVxeGrid({
  formOptions: { schema: useGridFormSchema() },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getRawInventoryPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: { keyField: 'id', isHover: true },
    toolbarConfig: { refresh: true, search: true },
  } as VxeTableGridOptions<ProductionRawInventoryApi.RawInventory>,
});
</script>

<template>
  <Page auto-content-height>
    <Grid table-title="原材料库存" />
  </Page>
</template>

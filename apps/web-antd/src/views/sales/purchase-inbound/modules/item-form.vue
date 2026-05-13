<script lang="ts" setup>
import type { SalesPurchaseInboundApi } from '#/api/sales/purchase-inbound';

import { nextTick, onMounted, ref, watch } from 'vue';

import { DatePicker, Input, InputNumber, Select } from 'ant-design-vue';

import { TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { requestClient } from '#/api/request';
import {
  deleteInboundLineFileRecord,
  getInboundLineFileRecordList,
  saveInboundLineFileRecord,
} from '#/api/sales/purchase-inbound';
import { FileUpload } from '#/components/upload';

import {
  fetchProductsSimpleList,
  searchModelsByKeyword,
} from '../../composables/useModelSearch';
import { useFormItemColumns } from '../data';

interface SiteProduct {
  id: number;
  name: string;
}

interface SiteProductModel {
  id: number;
  name: string;
  productId: number;
}

interface ProductModelUnit {
  id: number;
  unitName: string;
  conversionQuantity: number;
  isDefault?: boolean | number;
}

type LineRow = SalesPurchaseInboundApi.PurchaseInboundLine & {
  modelOptions?: SiteProductModel[];
  productId?: number;
  seq?: number;
  unit?: string;
  unitOptions?: ProductModelUnit[];
};

type FileRecordRow = SalesPurchaseInboundApi.PurchaseInboundLineFileRecord;

interface Props {
  lines?: SalesPurchaseInboundApi.PurchaseInboundLine[];
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  lines: () => [],
  disabled: false,
});

const emit = defineEmits(['update:lines']);

const tableData = ref<LineRow[]>([]);
const productOptions = ref<SiteProduct[]>([]);
const modelSearchLoading = ref(false);
const globalModelOptions = ref<SiteProductModel[]>([]);
const activeFileLineId = ref<number>();
const fileRecords = ref<FileRecordRow[]>([]);
const fileDraft = ref<FileRecordRow>({
  inboundId: 0,
  inboundLineId: 0,
  batchNumber: '',
});

const YES_NO_OPTIONS = [
  { label: '是', value: true },
  { label: '否', value: false },
];

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useFormItemColumns(),
    columnConfig: { resizable: true },
    customConfig: {
      storage: true,
      storageKey: 'sales-purchase-inbound-item-columns',
    },
    data: tableData.value,
    minHeight: 200,
    autoResize: true,
    border: true,
    rowConfig: {
      keyField: 'seq',
      isHover: true,
    },
    pagerConfig: { enabled: false },
    toolbarConfig: { enabled: false },
  },
});

watch(
  () => props.lines,
  async (lines) => {
    if (!lines) return;
    tableData.value = (lines as LineRow[]).map((line, index) => {
      const quantity = Number(line.unitQuantity ?? line.quantity ?? 1);
      const unitConversion = Number(line.unitConversion ?? 1);
      const normalized: LineRow = {
        ...line,
        seq: line.seq ?? index + 1,
        quantity,
        batchNo: line.batchNo ?? line.batchNumber ?? '',
        batchNumber: line.batchNumber ?? line.batchNo ?? '',
        unit: line.unit ?? line.unitName,
        unitName: line.unitName ?? line.unit,
        unitConversion,
        unitQuantity: quantity,
        baseQuantity: Number(line.baseQuantity ?? quantity * unitConversion),
      };
      return normalized;
    });
    await nextTick();
    await gridApi.grid.reloadData(tableData.value);
  },
  { immediate: true },
);

function emitLines() {
  emit('update:lines', [...tableData.value]);
}

function syncRowQuantity(row: LineRow) {
  const quantity = Number(row.quantity || 0);
  const unitConversion = Number(row.unitConversion || 1);
  row.unitQuantity = quantity;
  row.baseQuantity = Number(quantity * unitConversion);
}

async function handleModelChange(
  modelId: number | string | undefined,
  row: LineRow,
) {
  const normalizedId = Number(modelId);
  row.modelId = Number.isNaN(normalizedId) ? (undefined as any) : normalizedId;
  const model = (row.modelOptions ?? []).find((m) => m.id === row.modelId);
  row.modelName = model?.name ?? '';
  if (model?.productId) {
    row.productId = model.productId;
    const product = productOptions.value.find(
      (item) => item.id === model.productId,
    );
    row.productName = product?.name ?? row.productName;
  }
  if (!row.modelId) {
    row.unitOptions = [];
    row.unitId = undefined;
    row.unitName = undefined;
    row.unit = undefined;
    row.unitConversion = 1;
    syncRowQuantity(row);
    emitLines();
    return;
  }
  try {
    row.unitOptions = await requestClient.get<ProductModelUnit[]>(
      `/product/model/unit/list?modelId=${row.modelId}`,
    );
  } catch {
    row.unitOptions = [];
  }
  const defaultUnit =
    row.unitOptions.find((u) => u.isDefault === true || u.isDefault === 1) ??
    row.unitOptions[0];
  if (defaultUnit) {
    row.unitId = defaultUnit.id;
    row.unitName = defaultUnit.unitName;
    row.unit = defaultUnit.unitName;
    row.unitConversion = Number(defaultUnit.conversionQuantity || 1);
  } else {
    row.unitId = undefined;
    row.unitName = undefined;
    row.unit = undefined;
    row.unitConversion = 1;
  }
  syncRowQuantity(row);
  emitLines();
}

function handleUnitChange(unitId: number | string | undefined, row: LineRow) {
  const normalizedId = Number(unitId);
  row.unitId = Number.isNaN(normalizedId) ? undefined : normalizedId;
  const unit = (row.unitOptions ?? []).find((u) => u.id === row.unitId);
  row.unitName = unit?.unitName;
  row.unit = unit?.unitName;
  row.unitConversion = Number(unit?.conversionQuantity || 1);
  syncRowQuantity(row);
  emitLines();
}

function handleAdd() {
  const seq =
    tableData.value.length > 0
      ? Math.max(...tableData.value.map((r) => r.seq ?? 0)) + 1
      : 1;
  tableData.value.push({
    seq,
    productName: '',
    modelId: undefined as any,
    batchNo: '',
    batchNumber: '',
    quantity: 1,
    unitId: undefined,
    unitName: undefined,
    unit: '',
    unitConversion: 1,
    unitQuantity: 1,
    baseQuantity: 1,
    unitPrice: 0,
  });
  emitLines();
}

async function handleModelSearch(keyword: string, row: LineRow) {
  if (!keyword) {
    return;
  }
  modelSearchLoading.value = true;
  try {
    const options = await searchModelsByKeyword(keyword);
    globalModelOptions.value = options ?? [];
    row.modelOptions = options ?? [];
  } finally {
    modelSearchLoading.value = false;
  }
}

async function openFileRecords(row: LineRow) {
  if (!row.id || !row.batchNo) {
    return;
  }
  activeFileLineId.value = row.id;
  fileDraft.value = {
    inboundId: Number((row as any).inboundId ?? 0),
    inboundLineId: row.id,
    batchNumber: row.batchNo,
  };
  fileRecords.value = await getInboundLineFileRecordList(row.id);
}

async function saveFileRecord() {
  if (!fileDraft.value.inboundLineId || !fileDraft.value.batchNumber) {
    return;
  }
  await saveInboundLineFileRecord(fileDraft.value);
  fileRecords.value = await getInboundLineFileRecordList(
    fileDraft.value.inboundLineId,
  );
  fileDraft.value = {
    inboundId: fileDraft.value.inboundId,
    inboundLineId: fileDraft.value.inboundLineId,
    batchNumber: fileDraft.value.batchNumber,
  };
}

async function removeFileRecord(id?: number) {
  if (!id || !activeFileLineId.value) {
    return;
  }
  await deleteInboundLineFileRecord(id);
  fileRecords.value = await getInboundLineFileRecordList(
    activeFileLineId.value,
  );
}

function handleDelete(row: LineRow) {
  tableData.value = tableData.value.filter((r) => r.seq !== row.seq);
  emitLines();
}

function validate() {
  for (let i = 0; i < tableData.value.length; i++) {
    const item = tableData.value[i] as LineRow;
    if (!item.modelId) {
      throw new Error(`第 ${i + 1} 行：产品型号不能为空`);
    }
    if (!item.batchNo) {
      throw new Error(`第 ${i + 1} 行：批次号不能为空`);
    }
    if (!item.quantity || item.quantity <= 0) {
      throw new Error(`第 ${i + 1} 行：数量必须大于0`);
    }
    if (!item.unitId) {
      throw new Error(`第 ${i + 1} 行：单位不能为空`);
    }
    if (!item.unitPrice || item.unitPrice <= 0) {
      throw new Error(`第 ${i + 1} 行：单价必须大于0`);
    }
  }
}

defineExpose({ validate });

onMounted(async () => {
  try {
    productOptions.value = await fetchProductsSimpleList();
  } catch {
    productOptions.value = [];
  }
  if (tableData.value.length === 0) {
    handleAdd();
  }
});
</script>

<template>
  <Grid class="w-full">
    <template #productName="{ row }">
      <Input v-if="!disabled" v-model:value="row.productName" disabled />
      <span v-else>{{ row.productName || '-' }}</span>
    </template>

    <template #modelId="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.modelId"
        :options="row.modelOptions ?? globalModelOptions"
        :field-names="{ label: 'name', value: 'id' }"
        class="w-full"
        placeholder="输入产品名称或型号搜索"
        show-search
        allow-clear
        :filter-option="false"
        :loading="modelSearchLoading"
        @search="handleModelSearch($event, row)"
        @change="handleModelChange($event, row)"
      />
      <span v-else>{{ row.modelName || '-' }}</span>
    </template>

    <template #batchNo="{ row }">
      <Input
        v-if="!disabled"
        v-model:value="row.batchNo"
        placeholder="请输入批次号"
        @change="
          row.batchNumber = row.batchNo;
          emitLines();
        "
      />
      <span v-else>{{ row.batchNo || '-' }}</span>
    </template>

    <template #quantity="{ row }">
      <InputNumber
        v-if="!disabled"
        v-model:value="row.quantity"
        :min="1"
        :precision="0"
        class="w-full"
        @change="
          syncRowQuantity(row);
          emitLines();
        "
      />
      <span v-else>{{ row.quantity ?? '-' }}</span>
    </template>

    <template #unit="{ row }">
      <Select
        v-if="!disabled"
        v-model:value="row.unitId"
        :options="
          (row.unitOptions ?? []).map((u) => ({
            label: `${u.unitName}${u.conversionQuantity ? ` (1=${u.conversionQuantity})` : ''}`,
            value: u.id,
          }))
        "
        class="w-full"
        placeholder="请选择单位"
        allow-clear
        @change="handleUnitChange($event, row)"
      />
      <span v-else>{{ row.unitName || row.unit || '-' }}</span>
    </template>

    <template #unitPrice="{ row }">
      <InputNumber
        v-if="!disabled"
        v-model:value="row.unitPrice"
        :min="0"
        :precision="2"
        class="w-full"
        @change="emitLines"
      />
      <span v-else>{{ row.unitPrice ?? '-' }}</span>
    </template>

    <template #productionDate="{ row }">
      <DatePicker
        v-if="!disabled"
        v-model:value="row.productionDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 100%"
        @change="emitLines"
      />
      <span v-else>{{ row.productionDate || '-' }}</span>
    </template>

    <template #expiryDate="{ row }">
      <DatePicker
        v-if="!disabled"
        v-model:value="row.expiryDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 100%"
        @change="emitLines"
      />
      <span v-else>{{ row.expiryDate || '-' }}</span>
    </template>

    <template #registrationNo="{ row }">
      <Input v-if="!disabled" v-model:value="row.registrationNo" disabled />
      <span v-else>{{ row.registrationNo || '-' }}</span>
    </template>

    <template #registrationExpiryDate="{ row }">
      <DatePicker
        v-if="!disabled"
        v-model:value="row.registrationExpiryDate"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 100%"
        disabled
      />
      <span v-else>{{ row.registrationExpiryDate || '-' }}</span>
    </template>

    <template #qtyMatch="{ row }">
      <div v-if="!disabled" class="flex gap-2">
        <Select
          v-model:value="row.qtyMatch"
          :options="YES_NO_OPTIONS"
          class="w-28"
          placeholder="请选择"
          @change="emitLines"
        />
        <Input
          v-model:value="(row as any).quantityMatchDesc"
          placeholder="描述(可选)"
          @change="emitLines"
        />
      </div>
      <span v-else>{{
        row.qtyMatch === true ? '是' : row.qtyMatch === false ? '否' : '-'
      }}</span>
    </template>

    <template #packagingMatch="{ row }">
      <div v-if="!disabled" class="flex gap-2">
        <Select
          v-model:value="row.packagingMatch"
          :options="YES_NO_OPTIONS"
          class="w-28"
          placeholder="请选择"
          @change="emitLines"
        />
        <Input
          v-model:value="(row as any).packageMatchDesc"
          placeholder="描述(可选)"
          @change="emitLines"
        />
      </div>
      <span v-else>{{
        row.packagingMatch === true
          ? '是'
          : row.packagingMatch === false
            ? '否'
            : '-'
      }}</span>
    </template>

    <template #expiryMatch="{ row }">
      <div v-if="!disabled" class="flex gap-2">
        <Select
          v-model:value="row.expiryMatch"
          :options="YES_NO_OPTIONS"
          class="w-28"
          placeholder="请选择"
          @change="emitLines"
        />
        <Input
          v-model:value="(row as any).validityMatchDesc"
          placeholder="描述(可选)"
          @change="emitLines"
        />
      </div>
      <span v-else>{{
        row.expiryMatch === true ? '是' : row.expiryMatch === false ? '否' : '-'
      }}</span>
    </template>

    <template #transportMatch="{ row }">
      <div v-if="!disabled" class="flex gap-2">
        <Select
          v-model:value="row.transportMatch"
          :options="YES_NO_OPTIONS"
          class="w-28"
          placeholder="请选择"
          @change="emitLines"
        />
        <Input
          v-model:value="(row as any).transportMatchDesc"
          placeholder="描述(可选)"
          @change="emitLines"
        />
      </div>
      <span v-else>{{
        row.transportMatch === true
          ? '是'
          : row.transportMatch === false
            ? '否'
            : '-'
      }}</span>
    </template>

    <template #factoryInspectionReport="{ row }">
      <FileUpload
        v-if="!disabled"
        v-model:value="row.factoryInspectionReport"
        :max-number="1"
        class="w-full"
        @change="emitLines"
      />
      <span v-else>{{ row.factoryInspectionReport || '-' }}</span>
    </template>

    <template #customsDeclaration="{ row }">
      <FileUpload
        v-if="!disabled"
        v-model:value="row.customsDeclaration"
        :max-number="1"
        class="w-full"
        @change="emitLines"
      />
      <span v-else>{{ row.customsDeclaration || '-' }}</span>
    </template>

    <template #commodityInspectionReport="{ row }">
      <FileUpload
        v-if="!disabled"
        v-model:value="row.commodityInspectionReport"
        :max-number="1"
        class="w-full"
        @change="emitLines"
      />
      <span v-else>{{ row.commodityInspectionReport || '-' }}</span>
    </template>

    <template #disinfectionCertificate="{ row }">
      <FileUpload
        v-if="!disabled"
        v-model:value="row.disinfectionCertificate"
        :max-number="1"
        class="w-full"
        @change="emitLines"
      />
      <span v-else>{{ row.disinfectionCertificate || '-' }}</span>
    </template>

    <template #actions="{ row }">
      <TableAction
        v-if="!disabled"
        :actions="[
          {
            label: '文件记录',
            type: 'link',
            onClick: openFileRecords.bind(null, row),
          },
          {
            label: '删除',
            type: 'link',
            danger: true,
            popConfirm: {
              title: '确认删除该行吗？',
              confirm: handleDelete.bind(null, row),
            },
          },
        ]"
      />
    </template>

    <template #bottom>
      <div class="border-border bg-muted mt-2 rounded border p-2">
        <div class="text-muted-foreground flex justify-between text-sm">
          <span class="text-foreground font-medium">合计：</span>
          <span>
            总金额：{{
              tableData
                .reduce((s, l) => s + (l.quantity || 0) * (l.unitPrice || 0), 0)
                .toFixed(2)
            }}
          </span>
        </div>
      </div>
      <TableAction
        v-if="!disabled"
        class="mt-2 flex justify-center"
        :actions="[{ label: '添加明细', type: 'default', onClick: handleAdd }]"
      />
      <div v-if="activeFileLineId" class="mt-3 rounded border p-3">
        <div class="mb-2 font-medium">批号文件记录（可多条）</div>
        <div class="grid grid-cols-2 gap-2">
          <FileUpload
            v-model:value="fileDraft.inspectionReportUrl"
            :max-number="1"
          />
          <FileUpload
            v-model:value="fileDraft.customsDeclarationUrl"
            :max-number="1"
          />
          <FileUpload
            v-model:value="fileDraft.commodityInspectionUrl"
            :max-number="1"
          />
          <FileUpload
            v-model:value="fileDraft.disinfectionCertUrl"
            :max-number="1"
          />
          <Input v-model:value="fileDraft.remark" placeholder="备注" />
        </div>
        <div class="mt-2">
          <TableAction
            :actions="[
              { label: '新增记录', type: 'primary', onClick: saveFileRecord },
            ]"
          />
        </div>
        <div class="mt-2">
          <div
            v-for="item in fileRecords"
            :key="item.id"
            class="mb-1 flex items-center justify-between rounded border px-2 py-1 text-xs"
          >
            <span>{{ item.createTime || '' }} - {{ item.batchNumber }}</span>
            <TableAction
              :actions="[
                {
                  label: '删除',
                  type: 'link',
                  danger: true,
                  onClick: removeFileRecord.bind(null, item.id),
                },
              ]"
            />
          </div>
        </div>
      </div>
    </template>
  </Grid>
</template>

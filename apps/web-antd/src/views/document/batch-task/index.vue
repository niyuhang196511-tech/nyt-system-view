<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, reactive, ref, watch } from 'vue';

import {
  Button,
  Card,
  Descriptions,
  DescriptionsItem,
  Drawer,
  Form,
  FormItem,
  Input,
  message,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';

import {
  createDocumentBatchTask,
  cancelDocumentBatchTask,
  deleteDocumentBatchTask,
  downloadDocumentBatchTaskZip,
  downloadDocumentGenerateRecord,
  getDocumentBatchTask,
  getDocumentBatchTaskPage,
  getDocumentGenerateRecord,
  getDocumentRulePage,
  getDocumentTemplatePage,
  getDocumentTemplateVariables,
  retryDocumentBatchTaskFailed,
  runDocumentBatchTask,
  runDocumentBatchTaskAsync,
} from '#/api/document';

const loading = ref(false);
const saving = ref(false);
const generateRecordLoading = ref(false);
const drawerOpen = ref(false);
const detailOpen = ref(false);
const itemDetailOpen = ref(false);
const generateRecordOpen = ref(false);
const tasks = ref<DocumentApi.BatchTask[]>([]);
const templates = ref<DocumentApi.Template[]>([]);
const variables = ref<DocumentApi.TemplateVariable[]>([]);
const numberRules = ref<DocumentApi.Rule[]>([]);
const watermarkRules = ref<DocumentApi.Rule[]>([]);
const seals = ref<DocumentApi.Rule[]>([]);
const codeRules = ref<DocumentApi.Rule[]>([]);
const archiveRules = ref<DocumentApi.Rule[]>([]);
const detail = ref<DocumentApi.BatchTask>();
const itemDetail = ref<DocumentApi.BatchTaskItem>();
const generateRecordDetail = ref<DocumentApi.GenerateRecord>();
const total = ref(0);
const query = reactive<DocumentApi.BatchTaskPageParam>({
  pageNo: 1,
  pageSize: 10,
});
const form = reactive<DocumentApi.BatchTaskCreateData>({
  name: '',
  templateId: 0,
  outputFormat: 'DOCX',
  items: [{}],
});

const statusText: Record<number, string> = {
  0: '待执行',
  10: '执行中',
  20: '成功',
  30: '部分成功',
  40: '失败',
  50: '已取消',
};

const statusColor: Record<number, string> = {
  0: 'default',
  10: 'processing',
  20: 'green',
  30: 'orange',
  40: 'red',
  50: 'default',
};

// 批量任务明细状态与任务状态枚举不同，单独维护展示文案。
const itemStatusText: Record<number, string> = {
  0: '待执行',
  5: '执行中',
  10: '成功',
  20: '失败',
  30: '已取消',
};

const itemStatusColor: Record<number, string> = {
  0: 'default',
  5: 'processing',
  10: 'green',
  20: 'red',
  30: 'default',
};

async function fetchTasks() {
  loading.value = true;
  try {
    const result = await getDocumentBatchTaskPage(query);
    tasks.value = result.list;
    total.value = result.total;
  } finally {
    loading.value = false;
  }
}

async function fetchOptions() {
  const [
    templateResult,
    numberResult,
    watermarkResult,
    sealResult,
    codeResult,
    archiveResult,
  ] = await Promise.all([
    getDocumentTemplatePage({ pageNo: 1, pageSize: 100 }),
    getDocumentRulePage('number', { pageNo: 1, pageSize: 100, status: 0 }),
    getDocumentRulePage('watermark', { pageNo: 1, pageSize: 100, status: 0 }),
    getDocumentRulePage('seal', { pageNo: 1, pageSize: 100, status: 0 }),
    getDocumentRulePage('code', { pageNo: 1, pageSize: 100, status: 0 }),
    getDocumentRulePage('archive', { pageNo: 1, pageSize: 100, status: 0 }),
  ]);
  templates.value = templateResult.list;
  numberRules.value = numberResult.list;
  watermarkRules.value = watermarkResult.list;
  seals.value = sealResult.list;
  codeRules.value = codeResult.list;
  archiveRules.value = archiveResult.list;
}

async function fetchVariables() {
  if (!form.templateId) {
    variables.value = [];
    return;
  }
  variables.value = await getDocumentTemplateVariables(form.templateId);
  form.items = form.items.map((item) => buildItem(item));
}

function buildItem(source: Record<string, any> = {}) {
  const item: Record<string, any> = {};
  for (const variable of variables.value) {
    item[variable.variableName] =
      source[variable.variableName] ?? variable.defaultValue ?? '';
  }
  return item;
}

function openCreate() {
  Object.assign(form, {
    name: '',
    templateId: templates.value[0]?.id || 0,
    outputFormat: 'DOCX',
    items: [{}],
  });
  drawerOpen.value = true;
  fetchVariables();
}

function addItem() {
  form.items.push(buildItem());
}

function removeItem(index: number) {
  form.items.splice(index, 1);
}

async function saveTask(runAfterCreate = false) {
  if (!form.name || !form.templateId || form.items.length === 0) {
    message.warning('请完整填写批量任务');
    return;
  }
  saving.value = true;
  try {
    const id = await createDocumentBatchTask(form);
    if (runAfterCreate) {
      await runDocumentBatchTaskAsync(id);
    }
    message.success(
      runAfterCreate ? '批量任务已创建并开始异步执行' : '批量任务已创建',
    );
    drawerOpen.value = false;
    await fetchTasks();
  } finally {
    saving.value = false;
  }
}

async function runTask(id: number) {
  await runDocumentBatchTask(id);
  message.success('执行完成');
  await fetchTasks();
}

async function runTaskAsync(id: number) {
  await runDocumentBatchTaskAsync(id);
  message.success('已提交异步执行');
  await fetchTasks();
}

async function cancelTask(id: number) {
  await cancelDocumentBatchTask(id);
  message.success('已提交取消');
  await fetchTasks();
}

async function retryFailed(id: number) {
  await retryDocumentBatchTaskFailed(id);
  message.success('失败明细已重试');
  await fetchTasks();
}

async function deleteTask(id: number) {
  await deleteDocumentBatchTask(id);
  message.success('批量任务已删除');
  await fetchTasks();
}

async function downloadZip(id: number) {
  const url = await downloadDocumentBatchTaskZip(id);
  if (url) {
    window.open(url, '_blank');
  }
}

function downloadItem(fileUrl?: string) {
  if (fileUrl) {
    window.open(fileUrl, '_blank');
  }
}

function showItemDetail(record: Record<string, any>) {
  itemDetail.value = record as DocumentApi.BatchTaskItem;
  itemDetailOpen.value = true;
}

async function showGenerateRecord(recordId?: number) {
  if (!recordId) {
    return;
  }
  generateRecordOpen.value = true;
  generateRecordLoading.value = true;
  generateRecordDetail.value = undefined;
  try {
    generateRecordDetail.value = await getDocumentGenerateRecord(recordId);
  } finally {
    generateRecordLoading.value = false;
  }
}

async function downloadGenerateRecord(recordId?: number) {
  if (!recordId) {
    return;
  }
  const url = await downloadDocumentGenerateRecord(recordId);
  if (url) {
    window.open(url, '_blank');
  }
}

async function showDetail(id: number) {
  detail.value = await getDocumentBatchTask(id);
  detailOpen.value = true;
}

function handleTableChange(pagination: any) {
  query.pageNo = pagination.current;
  query.pageSize = pagination.pageSize;
  fetchTasks();
}

watch(() => form.templateId, fetchVariables);

onMounted(async () => {
  await fetchOptions();
  await fetchTasks();
});
</script>

<template>
  <div>
    <Card>
      <Form layout="inline" :model="query">
        <FormItem label="任务名称">
          <Input v-model:value="query.name" allow-clear />
        </FormItem>
        <FormItem label="模板名称">
          <Input v-model:value="query.templateName" allow-clear />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="query.status"
            allow-clear
            class="w-32"
            :options="
              Object.entries(statusText).map(([value, label]) => ({
                label,
                value: Number(value),
              }))
            "
          />
        </FormItem>
        <FormItem>
          <Space>
            <Button type="primary" @click="fetchTasks">查询</Button>
            <Button @click="openCreate">创建任务</Button>
          </Space>
        </FormItem>
      </Form>
    </Card>

    <Card class="mt-4">
      <Table
        row-key="id"
        :columns="[
          { title: '任务名称', dataIndex: 'name' },
          { title: '模板', dataIndex: 'templateName' },
          { title: '格式', dataIndex: 'outputFormat', width: 90 },
          { title: '状态', dataIndex: 'status', width: 110 },
          { title: '总数', dataIndex: 'totalCount', width: 80 },
          { title: '成功', dataIndex: 'successCount', width: 80 },
          { title: '失败', dataIndex: 'failCount', width: 80 },
          { title: '取消', dataIndex: 'cancelCount', width: 80 },
          { title: '进度', dataIndex: 'progressPercent', width: 90 },
          { title: '创建时间', dataIndex: 'createTime', width: 180 },
          { title: '操作', key: 'action', width: 390 },
        ]"
        :data-source="tasks"
        :loading="loading"
        :pagination="{ current: query.pageNo, pageSize: query.pageSize, total }"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'status'">
            <Tag :color="statusColor[record.status]">
              {{ statusText[record.status] || record.status }}
            </Tag>
          </template>
          <template v-if="column.key === 'action'">
            <Space>
              <Button size="small" type="link" @click="showDetail(record.id)"
                >明细</Button
              >
              <Button size="small" type="link" @click="runTaskAsync(record.id)"
                >异步执行</Button
              >
              <Button size="small" type="link" @click="runTask(record.id)"
                >执行</Button
              >
              <Button
                v-if="record.status === 10"
                size="small"
                type="link"
                @click="cancelTask(record.id)"
              >
                取消
              </Button>
              <Button size="small" type="link" @click="retryFailed(record.id)"
                >重试失败</Button
              >
              <Button
                v-if="record.zipFileUrl"
                size="small"
                type="link"
                @click="downloadZip(record.id)"
              >
                ZIP
              </Button>
              <Popconfirm
                title="确认删除该批量任务？"
                ok-text="删除"
                cancel-text="取消"
                @confirm="deleteTask(record.id)"
              >
                <Button danger size="small" type="link">删除</Button>
              </Popconfirm>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <Drawer v-model:open="drawerOpen" title="创建批量任务" width="760">
      <Form :model="form" :label-col="{ span: 4 }" :wrapper-col="{ span: 18 }">
        <FormItem label="任务名称" required>
          <Input v-model:value="form.name" />
        </FormItem>
        <FormItem label="模板" required>
          <Select
            v-model:value="form.templateId"
            :options="
              templates.map((item) => ({
                label: `${item.name}（${item.code}）`,
                value: item.id,
              }))
            "
          />
        </FormItem>
        <FormItem label="输出格式" required>
          <Select
            v-model:value="form.outputFormat"
            :options="[
              { label: 'Word（DOCX）', value: 'DOCX' },
              { label: 'PDF', value: 'PDF' },
            ]"
          />
        </FormItem>
        <FormItem label="自动编号">
          <Select
            v-model:value="form.numberRuleId"
            allow-clear
            :options="
              numberRules.map((item) => ({ label: item.name, value: item.id }))
            "
          />
        </FormItem>
        <FormItem label="规则">
          <Space class="w-full" direction="vertical">
            <Select
              v-model:value="form.watermarkRuleId"
              allow-clear
              placeholder="水印规则"
              :options="
                watermarkRules.map((item) => ({
                  label: item.name,
                  value: item.id,
                }))
              "
            />
            <Select
              v-model:value="form.sealId"
              allow-clear
              placeholder="印章配置"
              :options="
                seals.map((item) => ({ label: item.name, value: item.id }))
              "
            />
            <Select
              v-model:value="form.codeRuleId"
              allow-clear
              placeholder="二维码/条形码规则"
              :options="
                codeRules.map((item) => ({ label: item.name, value: item.id }))
              "
            />
            <Select
              v-model:value="form.archiveRuleId"
              allow-clear
              placeholder="归档规则"
              :options="
                archiveRules.map((item) => ({
                  label: item.name,
                  value: item.id,
                }))
              "
            />
          </Space>
        </FormItem>
      </Form>

      <Card class="mt-4" size="small" title="批量数据">
        <Space class="mb-3">
          <Button size="small" @click="addItem">增加一行</Button>
        </Space>
        <div v-for="(item, index) in form.items" :key="index" class="mb-4">
          <Space class="mb-2">
            <span>第 {{ index + 1 }} 行</span>
            <Button size="small" danger @click="removeItem(index)">删除</Button>
          </Space>
          <Form layout="inline">
            <FormItem
              v-for="variable in variables"
              :key="variable.variableName"
              :label="variable.label || variable.variableName"
            >
              <Input v-model:value="item[variable.variableName]" class="w-40" />
            </FormItem>
            <FormItem v-if="variables.length === 0" label="数据">
              <Input v-model:value="item.value" class="w-60" />
            </FormItem>
          </Form>
        </div>
      </Card>

      <template #footer>
        <Space>
          <Button @click="drawerOpen = false">取消</Button>
          <Button :loading="saving" @click="saveTask(false)">保存</Button>
          <Button type="primary" :loading="saving" @click="saveTask(true)">
            保存并执行
          </Button>
        </Space>
      </template>
    </Drawer>

    <Drawer v-model:open="detailOpen" title="批量任务明细" width="860">
      <Table
        row-key="id"
        :columns="[
          { title: '序号', dataIndex: 'itemIndex', width: 80 },
          { title: '状态', dataIndex: 'status', width: 100 },
          { title: '文件名', dataIndex: 'fileName' },
          { title: '耗时(ms)', dataIndex: 'duration', width: 110 },
          { title: '错误信息', dataIndex: 'errorMessage' },
          { title: '操作', key: 'action', width: 150 },
        ]"
        :data-source="detail?.items || []"
        :pagination="false"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'status'">
            <Tag :color="itemStatusColor[record.status]">
              {{ itemStatusText[record.status] || record.status }}
            </Tag>
          </template>
          <template v-if="column.key === 'action'">
            <Space>
              <Button size="small" type="link" @click="showItemDetail(record)">
                详情
              </Button>
              <Button
                v-if="record.fileUrl"
                size="small"
                type="link"
                @click="downloadItem(record.fileUrl)"
              >
                下载
              </Button>
            </Space>
          </template>
        </template>
      </Table>
    </Drawer>

    <Drawer v-model:open="itemDetailOpen" title="批量明细详情" width="720">
      <Descriptions v-if="itemDetail" bordered :column="1" size="small">
        <DescriptionsItem label="序号">{{
          itemDetail.itemIndex
        }}</DescriptionsItem>
        <DescriptionsItem label="状态">
          <Tag :color="itemStatusColor[itemDetail.status]">
            {{ itemStatusText[itemDetail.status] || itemDetail.status }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="文件名">{{
          itemDetail.fileName || '-'
        }}</DescriptionsItem>
        <DescriptionsItem label="生成记录">
          <Space v-if="itemDetail.generateRecordId">
            <span>{{ itemDetail.generateRecordId }}</span>
            <Button
              size="small"
              type="link"
              @click="showGenerateRecord(itemDetail.generateRecordId)"
            >
              查看生成记录详情
            </Button>
            <Button
              size="small"
              type="link"
              @click="downloadGenerateRecord(itemDetail.generateRecordId)"
            >
              下载生成文件
            </Button>
          </Space>
          <span v-else>-</span>
        </DescriptionsItem>
        <DescriptionsItem label="错误信息">{{
          itemDetail.errorMessage || '-'
        }}</DescriptionsItem>
        <DescriptionsItem label="输入数据">
          <pre class="m-0 whitespace-pre-wrap break-all">{{
            itemDetail.inputData || '{}'
          }}</pre>
        </DescriptionsItem>
      </Descriptions>
    </Drawer>

    <Drawer v-model:open="generateRecordOpen" title="生成记录详情" width="720">
      <Descriptions
        v-if="generateRecordDetail"
        bordered
        :column="1"
        size="small"
        :loading="generateRecordLoading"
      >
        <DescriptionsItem label="模板名称">{{
          generateRecordDetail.templateName
        }}</DescriptionsItem>
        <DescriptionsItem label="模板编码">{{
          generateRecordDetail.templateCode
        }}</DescriptionsItem>
        <DescriptionsItem label="版本编号">{{
          generateRecordDetail.versionId
        }}</DescriptionsItem>
        <DescriptionsItem label="输出格式">{{
          generateRecordDetail.outputFormat
        }}</DescriptionsItem>
        <DescriptionsItem label="状态">
          <Tag :color="generateRecordDetail.status === 10 ? 'green' : 'red'">
            {{ generateRecordDetail.status === 10 ? '成功' : '失败' }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="文件名">
          {{ generateRecordDetail.fileName || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="文件地址">
          {{ generateRecordDetail.fileUrl || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="错误信息">
          {{ generateRecordDetail.errorMessage || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="输入数据">
          <pre class="m-0 whitespace-pre-wrap break-all">{{
            generateRecordDetail.inputData || '{}'
          }}</pre>
        </DescriptionsItem>
        <DescriptionsItem label="创建时间">
          {{ generateRecordDetail.createTime || '-' }}
        </DescriptionsItem>
      </Descriptions>
    </Drawer>
  </div>
</template>

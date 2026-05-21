<script setup lang="ts">
import type { DocumentApi } from '#/api/document';

import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Button, Card, Input, message, Modal, Space, Table } from 'ant-design-vue';

import {
  diffDocumentTemplateVersion,
  getDocumentTemplateVersions,
  publishDocumentTemplateVersion,
  rollbackDocumentTemplateVersion,
} from '#/api/document';

const route = useRoute();
const router = useRouter();
const templateId = Number(route.query.id || 0);
const loading = ref(false);
const versions = ref<DocumentApi.TemplateVersion[]>([]);
const remark = ref('');

async function fetchVersions() {
  if (!templateId) {
    return;
  }
  loading.value = true;
  try {
    versions.value = await getDocumentTemplateVersions(templateId);
  } finally {
    loading.value = false;
  }
}

async function publish(versionId: number) {
  await publishDocumentTemplateVersion({ remark: remark.value, templateId, versionId });
  message.success('发布成功');
  await fetchVersions();
}

async function rollback(versionId: number) {
  await rollbackDocumentTemplateVersion({ remark: remark.value, templateId, versionId });
  message.success('回滚成功');
  await fetchVersions();
}

async function diff(versionId: number) {
  const currentVersionId = versions.value[0]?.id;
  if (!currentVersionId) {
    message.warning('暂无可对比版本');
    return;
  }
  const result = await diffDocumentTemplateVersion({
    fromVersionId: currentVersionId,
    templateId,
    toVersionId: versionId,
  });
  Modal.info({
    content: [
      `源版本：V${result.fromVersionNo} ${result.fromFileName || ''}`,
      `目标版本：V${result.toVersionNo} ${result.toFileName || ''}`,
      `文件大小：${result.fromFileSize || 0} -> ${result.toFileSize || 0}`,
      `内容一致：${result.sameFile ? '是' : '否'}`,
      result.summary || '',
    ].join('\n'),
    title: '版本差异',
    width: 620,
  });
}

onMounted(fetchVersions);
</script>

<template>
  <Card title="模板版本管理">
    <Space class="mb-4">
      <Input v-model:value="remark" class="w-80" placeholder="发布/回滚备注" />
      <Button @click="router.push('/document/template')">返回</Button>
      <Button @click="router.push(`/document/template/version-audit?templateId=${templateId}`)">
        审计记录
      </Button>
    </Space>
    <Table
      row-key="id"
      :columns="[
        { title: '版本号', dataIndex: 'versionNo', width: 100 },
        { title: '文件名', dataIndex: 'fileName' },
        { title: '文件大小', dataIndex: 'fileSize', width: 120 },
        { title: '创建时间', dataIndex: 'createTime', width: 180 },
        { title: '操作', key: 'action', width: 220 },
      ]"
      :data-source="versions"
      :loading="loading"
      :pagination="false"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <Space>
            <Button size="small" type="link" @click="publish(record.id)">发布</Button>
            <Button size="small" type="link" @click="rollback(record.id)">回滚</Button>
            <Button size="small" type="link" @click="diff(record.id)">对比</Button>
          </Space>
        </template>
      </template>
    </Table>
  </Card>
</template>

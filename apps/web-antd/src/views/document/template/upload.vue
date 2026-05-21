<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  message,
  Space,
  Upload,
} from 'ant-design-vue';

import { uploadDocumentTemplate } from '#/api/document';

const router = useRouter();
const loading = ref(false);
const fileList = ref<any[]>([]);
const form = reactive({
  name: '',
  code: '',
  description: '',
});

async function submit() {
  if (!form.name || !form.code || fileList.value.length === 0) {
    message.warning('请填写模板名称、编码并选择 DOCX 文件');
    return;
  }
  const file = fileList.value[0]?.originFileObj;
  const data = new FormData();
  data.append('name', form.name);
  data.append('code', form.code);
  data.append('description', form.description || '');
  data.append('file', file);
  loading.value = true;
  try {
    const templateId = await uploadDocumentTemplate(data);
    message.success('模板上传成功');
    router.push(`/document/template/variables?id=${templateId}`);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Card title="上传模板">
    <Form :model="form" :label-col="{ span: 4 }" :wrapper-col="{ span: 12 }">
      <FormItem label="模板名称" required>
        <Input v-model:value="form.name" placeholder="例如：销售合同" />
      </FormItem>
      <FormItem label="模板编码" required>
        <Input v-model:value="form.code" placeholder="例如：sales_contract" />
      </FormItem>
      <FormItem label="模板说明">
        <Input.TextArea v-model:value="form.description" :rows="3" />
      </FormItem>
      <FormItem label="DOCX 模板" required>
        <Upload
          v-model:file-list="fileList"
          accept=".docx"
          :before-upload="() => false"
          :max-count="1"
        >
          <Button>选择文件</Button>
        </Upload>
      </FormItem>
      <FormItem :wrapper-col="{ offset: 4, span: 12 }">
        <Space>
          <Button type="primary" :loading="loading" @click="submit">上传</Button>
          <Button @click="router.back()">返回</Button>
        </Space>
      </FormItem>
    </Form>
  </Card>
</template>

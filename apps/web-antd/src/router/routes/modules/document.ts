import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    name: 'Document',
    path: '/document',
    meta: {
      icon: 'ant-design:file-word-outlined',
      order: 60,
      title: '文档生成',
    },
    children: [
      {
        name: 'DocumentTemplate',
        path: '/document/template',
        component: () => import('#/views/document/template/index.vue'),
        meta: {
          icon: 'ant-design:file-text-outlined',
          title: '模板管理',
        },
      },
      {
        name: 'DocumentTemplateUpload',
        path: '/document/template/upload',
        component: () => import('#/views/document/template/upload.vue'),
        meta: {
          hideInMenu: true,
          title: '模板上传',
        },
      },
      {
        name: 'DocumentTemplateVariables',
        path: '/document/template/variables',
        component: () => import('#/views/document/template/variables.vue'),
        meta: {
          hideInMenu: true,
          title: '变量配置',
        },
      },
      {
        name: 'DocumentTemplateVersions',
        path: '/document/template/versions',
        component: () => import('#/views/document/template/versions.vue'),
        meta: {
          hideInMenu: true,
          title: '版本管理',
        },
      },
      {
        name: 'DocumentGenerate',
        path: '/document/generate',
        component: () => import('#/views/document/generate/index.vue'),
        meta: {
          icon: 'ant-design:file-done-outlined',
          title: '文件生成',
        },
      },
      {
        name: 'DocumentGenerateRecord',
        path: '/document/generate-record',
        component: () => import('#/views/document/generate-record/index.vue'),
        meta: {
          icon: 'ant-design:history-outlined',
          title: '生成记录',
        },
      },
      {
        name: 'DocumentBatchTask',
        path: '/document/batch-task',
        component: () => import('#/views/document/batch-task/index.vue'),
        meta: {
          icon: 'ant-design:profile-outlined',
          title: '批量任务',
        },
      },
      {
        name: 'DocumentNumberRule',
        path: '/document/rules/number',
        component: () => import('#/views/document/rules/number.vue'),
        meta: {
          icon: 'ant-design:number-outlined',
          title: '自动编号规则',
        },
      },
      {
        name: 'DocumentWatermarkRule',
        path: '/document/rules/watermark',
        component: () => import('#/views/document/rules/watermark.vue'),
        meta: {
          icon: 'ant-design:bg-colors-outlined',
          title: '水印规则',
        },
      },
      {
        name: 'DocumentSeal',
        path: '/document/rules/seal',
        component: () => import('#/views/document/rules/seal.vue'),
        meta: {
          icon: 'ant-design:check-circle-outlined',
          title: '印章配置',
        },
      },
      {
        name: 'DocumentCodeRule',
        path: '/document/rules/code',
        component: () => import('#/views/document/rules/code.vue'),
        meta: {
          icon: 'ant-design:qrcode-outlined',
          title: '编码规则',
        },
      },
      {
        name: 'DocumentArchiveRule',
        path: '/document/rules/archive',
        component: () => import('#/views/document/rules/archive.vue'),
        meta: {
          icon: 'ant-design:folder-outlined',
          title: '归档规则',
        },
      },
      {
        name: 'DocumentArchiveRecord',
        path: '/document/archive-record',
        component: () => import('#/views/document/archive-record/index.vue'),
        meta: {
          icon: 'ant-design:database-outlined',
          title: '归档记录',
        },
      },
      {
        name: 'DocumentOpenApp',
        path: '/document/open-app',
        component: () => import('#/views/document/open-app/index.vue'),
        meta: {
          icon: 'ant-design:api-outlined',
          title: '开放 API 应用',
        },
      },
      {
        name: 'DocumentOpenApiCallLog',
        path: '/document/open-api-call-log',
        component: () => import('#/views/document/open-api-call-log/index.vue'),
        meta: {
          icon: 'ant-design:bar-chart-outlined',
          title: 'API 调用统计',
        },
      },
      {
        name: 'DocumentHtmlDesigner',
        path: '/document/designer/html',
        component: () => import('#/views/document/designer/html.vue'),
        meta: {
          icon: 'ant-design:html5-outlined',
          title: 'HTML 设计器',
        },
      },
      {
        name: 'DocumentLabelDesigner',
        path: '/document/designer/label',
        component: () => import('#/views/document/designer/label.vue'),
        meta: {
          icon: 'ant-design:tag-outlined',
          title: '标签设计器',
        },
      },
      {
        name: 'DocumentCertificateDesigner',
        path: '/document/designer/certificate',
        component: () => import('#/views/document/designer/certificate.vue'),
        meta: {
          icon: 'ant-design:safety-certificate-outlined',
          title: '证书设计器',
        },
      },
      {
        name: 'DocumentTemplateVersionAudit',
        path: '/document/template/version-audit',
        component: () => import('#/views/document/template/version-audit.vue'),
        meta: {
          icon: 'ant-design:audit-outlined',
          title: '版本审计',
        },
      },
    ],
  },
];

export default routes;

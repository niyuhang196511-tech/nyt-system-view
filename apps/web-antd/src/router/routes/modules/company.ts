import type { RouteRecordRaw } from 'vue-router';

// 合作方模块路由由后端 system_menu 表动态生成，此处不注册静态路由
const routes: RouteRecordRaw[] = [
  {
    path: '/company/cooperation-business-scope',
    component: () =>
      import('#/views/company/cooperation-business-scope/index.vue'),
    name: 'CooperationBusinessScope',
    meta: {
      title: '合作企业经营范围',
      icon: 'ant-design:profile-outlined',
      activePath: '/company/cooperation',
      keepAlive: false,
      hideInMenu: true,
    },
  },
];

export default routes;

import type { RouteRecordRaw } from 'vue-router';

/**
 * 生产管理模块路由
 *
 * 所有生产模块页面均通过后台动态菜单（system_menu 表）加载，
 * 不在此处静态注册路由，以保证权限菜单录入生效。
 * 菜单 SQL 见：sql/mysql/menu.sql（生产管理部分）
 * 增量脚本见：sql/mysql/production_menu_supplement.sql
 */
const routes: RouteRecordRaw[] = [];

export default routes;

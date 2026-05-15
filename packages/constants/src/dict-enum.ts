/** ========== COMMON - 通用模块 ========== */
const COMMON_DICT = {
  USER_TYPE: 'user_type',
  COMMON_STATUS: 'common_status',
  TERMINAL: 'terminal', // 终端
  DATE_INTERVAL: 'date_interval', // 数据间隔
} as const;

/** ========== SYSTEM - 系统模块 ========== */
const SYSTEM_DICT = {
  SYSTEM_USER_SEX: 'system_user_sex',
  SYSTEM_MENU_TYPE: 'system_menu_type',
  SYSTEM_ROLE_TYPE: 'system_role_type',
  SYSTEM_DATA_SCOPE: 'system_data_scope',
  SYSTEM_NOTICE_TYPE: 'system_notice_type',
  SYSTEM_LOGIN_TYPE: 'system_login_type',
  SYSTEM_LOGIN_RESULT: 'system_login_result',
  SYSTEM_SMS_CHANNEL_CODE: 'system_sms_channel_code',
  SYSTEM_SMS_TEMPLATE_TYPE: 'system_sms_template_type',
  SYSTEM_SMS_SEND_STATUS: 'system_sms_send_status',
  SYSTEM_SMS_RECEIVE_STATUS: 'system_sms_receive_status',
  SYSTEM_OAUTH2_GRANT_TYPE: 'system_oauth2_grant_type',
  SYSTEM_MAIL_SEND_STATUS: 'system_mail_send_status',
  SYSTEM_NOTIFY_TEMPLATE_TYPE: 'system_notify_template_type',
  SYSTEM_SOCIAL_TYPE: 'system_social_type',
  SYSTEM_BUSINESS_SCOPE: 'system_business_scope',
} as const;

/** ========== INFRA - 基础设施模块 ========== */
const INFRA_DICT = {
  INFRA_BOOLEAN_STRING: 'infra_boolean_string',
  INFRA_JOB_STATUS: 'infra_job_status',
  INFRA_JOB_LOG_STATUS: 'infra_job_log_status',
  INFRA_API_ERROR_LOG_PROCESS_STATUS: 'infra_api_error_log_process_status',
  INFRA_CONFIG_TYPE: 'infra_config_type',
  INFRA_CODEGEN_TEMPLATE_TYPE: 'infra_codegen_template_type',
  INFRA_CODEGEN_FRONT_TYPE: 'infra_codegen_front_type',
  INFRA_CODEGEN_SCENE: 'infra_codegen_scene',
  INFRA_FILE_STORAGE: 'infra_file_storage',
  INFRA_OPERATE_TYPE: 'infra_operate_type',
  INFRA_STORAGE_S3_CLIENT: 'infra_storage_s3_client',
} as const;

/** ========== Site - 站点管理模块 ========== */
const SITE_DICT = {
  SITE_LANGUAGE: 'site_language', // 站点语言
  SITE_OPERATION_STATE: 'site_operation_state', // 站点操作状态`
  SITE_NEWS_PUBLISH: 'site_news_publish', // 新闻发布状态
  SITE_NEWS_TOP: 'site_news_top', // 新闻置顶状态
} as const;

/** ========== Company - 公司管理模块 ========== */
const COMPANY_DICT = {
  COMPANY_ORDER_PREFIX_TYPE: 'company_order_prefix_type',
  COMPANY_COOPERATION_STATUS: 'company_cooperation_status',
  COMPANY_COOPERATION_MESSAGE_TYPE: 'company_cooperation_message_type',
} as const;
/** 字典类型枚举 - 统一导出 */
const DICT_TYPE = {
  ...INFRA_DICT,
  ...SYSTEM_DICT,
  ...SITE_DICT,
  ...COMMON_DICT,
  ...COMPANY_DICT,
} as const;

export { DICT_TYPE };

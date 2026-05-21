import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace DocumentApi {
  export interface Template {
    id: number;
    name: string;
    code: string;
    description?: string;
    currentVersionId?: number;
    currentVersionNo?: number;
    status: number;
    approvalRemark?: string;
    deprecatedTime?: string;
    archiveTime?: string;
    fileName?: string;
    fileUrl?: string;
    createTime?: string;
  }

  export interface TemplatePageParam extends PageParam {
    name?: string;
    code?: string;
    status?: number;
  }

  export interface TemplateVariable {
    id?: number;
    templateId?: number;
    versionId?: number;
    variableName: string;
    label?: string;
    variableType: 'BOOLEAN' | 'DATE' | 'NUMBER' | 'STRING';
    required: boolean;
    defaultValue?: string;
    validationRegex?: string;
    sort?: number;
  }

  export interface GenerateData {
    templateId: number;
    outputFormat: 'DOCX' | 'PDF';
    data: Record<string, any>;
    watermarkRuleId?: number;
    sealId?: number;
    codeRuleId?: number;
  }

  export interface GenerateResult {
    recordId?: number;
    fileName: string;
    fileUrl: string;
  }

  export interface GenerateRecord {
    id: number;
    templateId: number;
    versionId: number;
    templateName: string;
    templateCode: string;
    outputFormat: string;
    preview: boolean;
    status: number;
    inputData?: string;
    fileName?: string;
    fileUrl?: string;
    errorMessage?: string;
    createTime?: string;
  }

  export interface GenerateRecordPageParam extends PageParam {
    templateName?: string;
    templateCode?: string;
    outputFormat?: string;
    status?: number;
  }

  export interface Rule {
    id?: number;
    name: string;
    code?: string;
    pattern?: string;
    currentSeq?: number;
    step?: number;
    /** 序号补零长度，0 或空表示不补零 */
    seqLength?: number;
    /** 编号重置周期 */
    resetCycle?: 'DAILY' | 'MONTHLY' | 'NEVER' | 'YEARLY';
    /** 分组模式 */
    groupPattern?: string;
    /** 当前分组键 */
    currentGroupKey?: string;
    watermarkType?: string;
    text?: string;
    imageUrl?: string;
    opacity?: number;
    rotation?: number;
    position?: string;
    width?: number;
    height?: number;
    /** 相对预设位置的横向偏移 */
    offsetX?: number;
    /** 相对预设位置的纵向偏移 */
    offsetY?: number;
    codeType?: string;
    contentExpression?: string;
    archivePathPattern?: string;
    namingPattern?: string;
    status?: number;
    description?: string;
    createTime?: string;
  }

  export interface RulePageParam extends PageParam {
    name?: string;
    status?: number;
  }

  export interface BatchTaskCreateData {
    name: string;
    templateId: number;
    outputFormat: 'DOCX' | 'PDF';
    numberRuleId?: number;
    watermarkRuleId?: number;
    sealId?: number;
    codeRuleId?: number;
    archiveRuleId?: number;
    items: Array<Record<string, any>>;
  }

  export interface BatchTask {
    id: number;
    name: string;
    templateId: number;
    versionId: number;
    templateName: string;
    templateCode: string;
    outputFormat: string;
    status: number;
    totalCount: number;
    successCount: number;
    failCount: number;
    runningCount?: number;
    cancelCount?: number;
    progressPercent?: number;
    numberRuleId?: number;
    watermarkRuleId?: number;
    sealId?: number;
    codeRuleId?: number;
    archiveRuleId?: number;
    zipFileName?: string;
    zipFileUrl?: string;
    errorMessage?: string;
    startTime?: string;
    endTime?: string;
    createTime?: string;
    items?: BatchTaskItem[];
  }

  export interface BatchTaskItem {
    id: number;
    taskId: number;
    itemIndex: number;
    status: number;
    inputData?: string;
    generateRecordId?: number;
    fileName?: string;
    fileUrl?: string;
    errorMessage?: string;
    startTime?: string;
    endTime?: string;
    duration?: number;
  }

  export interface BatchTaskPageParam extends PageParam {
    name?: string;
    templateName?: string;
    status?: number;
  }

  export interface ArchiveRecord {
    id: number;
    archiveRuleId?: number;
    batchTaskId?: number;
    batchTaskItemId?: number;
    generateRecordId?: number;
    fileName?: string;
    fileUrl?: string;
    archivePath?: string;
    status: number;
    errorMessage?: string;
    createTime?: string;
  }

  export interface ArchiveRecordPageParam extends PageParam {
    archiveRuleId?: number;
    batchTaskId?: number;
    status?: number;
  }

  export interface OpenApp {
    id?: number;
    name: string;
    appKey?: string;
    appSecret?: string;
    secretVersion?: number;
    ipWhitelist?: string;
    allowedApiPaths?: string;
    status?: number;
    remark?: string;
    createTime?: string;
  }

  export interface OpenAppPageParam extends PageParam {
    name?: string;
    status?: number;
  }

  export interface OpenApiCallLog {
    id: number;
    appId?: number;
    appKey?: string;
    apiPath: string;
    requestNo?: string;
    templateId?: number;
    clientIp?: string;
    status: number;
    durationMs?: number;
    generateRecordId?: number;
    errorMessage?: string;
    createTime?: string;
  }

  export interface OpenApiCallLogPageParam extends PageParam {
    appId?: number;
    appKey?: string;
    endTime?: string;
    startTime?: string;
    status?: number;
  }

  export interface OpenApiCallLogStatisticsParam {
    appId?: number;
    appKey?: string;
    endTime?: string;
    startTime?: string;
    status?: number;
  }

  export interface OpenApiCallLogStatusStatistics {
    count: number;
    status: number;
  }

  export interface OpenApiCallLogApiPathStatistics {
    apiPath: string;
    avgDurationMs?: number;
    failCount: number;
    successCount: number;
    totalCount: number;
  }

  export interface OpenApiCallLogDateStatistics {
    avgDurationMs?: number;
    date: string;
    failCount: number;
    successCount: number;
    totalCount: number;
  }

  export interface OpenApiCallLogTemplateStatistics {
    avgDurationMs?: number;
    failCount: number;
    successCount: number;
    templateId?: number;
    totalCount: number;
  }

  export interface OpenApiCallLogStatistics {
    avgDurationMs: number;
    byApiPath: OpenApiCallLogApiPathStatistics[];
    byDate: OpenApiCallLogDateStatistics[];
    byStatus: OpenApiCallLogStatusStatistics[];
    byTemplate?: OpenApiCallLogTemplateStatistics[];
    failCount: number;
    successCount: number;
    totalCount: number;
  }

  export interface OpenApiAlert {
    id: number;
    appId?: number;
    appKey?: string;
    alertType: string;
    alertMessage?: string;
    status: number;
    createTime?: string;
  }

  export interface OpenApiAlertPageParam extends PageParam {
    alertType?: string;
    appId?: number;
    appKey?: string;
    status?: number;
  }

  export interface DesignerTemplate {
    id?: number;
    name: string;
    code: string;
    templateType: 'CERTIFICATE' | 'HTML' | 'LABEL';
    content?: string;
    schemaJson?: string;
    status?: number;
    description?: string;
    createTime?: string;
  }

  export interface DesignerTemplatePreviewData {
    templateType: 'CERTIFICATE' | 'HTML' | 'LABEL';
    content?: string;
    schemaJson?: string;
    data?: Record<string, any>;
  }

  export interface DesignerTemplatePreviewResult {
    html: string;
  }

  export interface DesignerTemplateGenerateData {
    templateId: number;
    outputFormat: 'PDF' | 'PNG';
    data?: Record<string, any>;
    width?: number;
    height?: number;
    backgroundImageUrl?: string;
  }

  export interface DesignerTemplatePageParam extends PageParam {
    name?: string;
    templateType?: string;
    status?: number;
  }

  export interface TemplateVersion {
    id: number;
    templateId: number;
    versionNo: number;
    fileName: string;
    fileUrl?: string;
    contentType?: string;
    fileSize?: number;
    createTime?: string;
  }

  export interface TemplateVersionAudit {
    id: number;
    templateId: number;
    fromVersionId?: number;
    toVersionId?: number;
    action: string;
    operatorUserId?: number;
    remark?: string;
    createTime?: string;
  }

  export interface TemplateVersionAuditPageParam extends PageParam {
    templateId?: number;
    action?: string;
  }

  export interface TemplateVersionDiff {
    fromFileName?: string;
    fromFileSize?: number;
    fromVersionId: number;
    fromVersionNo?: number;
    sameFile: boolean;
    summary?: string;
    templateId: number;
    toFileName?: string;
    toFileSize?: number;
    toVersionId: number;
    toVersionNo?: number;
  }
}

export function getDocumentTemplatePage(
  params: DocumentApi.TemplatePageParam,
) {
  return requestClient.get<PageResult<DocumentApi.Template>>(
    '/document/template/page',
    { params },
  );
}

export function getDocumentTemplate(id: number) {
  return requestClient.get<DocumentApi.Template>('/document/template/get', {
    params: { id },
  });
}

export function uploadDocumentTemplate(data: FormData) {
  return requestClient.post<number>('/document/template/upload', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export function deleteDocumentTemplate(id: number) {
  return requestClient.delete<boolean>('/document/template/delete', {
    params: { id },
  });
}

export function getDocumentTemplateVariables(templateId: number) {
  return requestClient.get<DocumentApi.TemplateVariable[]>(
    '/document/template/variables',
    { params: { templateId } },
  );
}

export function saveDocumentTemplateVariables(
  templateId: number,
  variables: DocumentApi.TemplateVariable[],
) {
  return requestClient.put('/document/template/variables', {
    templateId,
    variables,
  });
}

export function previewDocument(data: DocumentApi.GenerateData) {
  return requestClient.post<DocumentApi.GenerateResult>(
    '/document/template/preview',
    data,
  );
}

export function generateDocument(data: DocumentApi.GenerateData) {
  return requestClient.post<DocumentApi.GenerateResult>(
    '/document/generate',
    data,
  );
}

export function getDocumentGenerateRecordPage(
  params: DocumentApi.GenerateRecordPageParam,
) {
  return requestClient.get<PageResult<DocumentApi.GenerateRecord>>(
    '/document/generate-record/page',
    { params },
  );
}

export function getDocumentGenerateRecord(id: number) {
  return requestClient.get<DocumentApi.GenerateRecord>(
    '/document/generate-record/get',
    { params: { id } },
  );
}

export function downloadDocumentGenerateRecord(id: number) {
  return requestClient.get<string>('/document/generate-record/download', {
    params: { id },
  });
}

export function getDocumentBatchTaskPage(
  params: DocumentApi.BatchTaskPageParam,
) {
  return requestClient.get<PageResult<DocumentApi.BatchTask>>(
    '/document/batch-task/page',
    { params },
  );
}

export function getDocumentBatchTask(id: number) {
  return requestClient.get<DocumentApi.BatchTask>('/document/batch-task/get', {
    params: { id },
  });
}

export function createDocumentBatchTask(data: DocumentApi.BatchTaskCreateData) {
  return requestClient.post<number>('/document/batch-task/create', data);
}

export function deleteDocumentBatchTask(id: number) {
  return requestClient.delete<boolean>('/document/batch-task/delete', {
    params: { id },
  });
}

export function runDocumentBatchTask(id: number) {
  return requestClient.post<DocumentApi.BatchTask>(
    '/document/batch-task/run',
    undefined,
    { params: { id } },
  );
}

export function runDocumentBatchTaskAsync(id: number) {
  return requestClient.post<DocumentApi.BatchTask>(
    '/document/batch-task/run-async',
    undefined,
    { params: { id } },
  );
}

export function cancelDocumentBatchTask(id: number) {
  return requestClient.post<DocumentApi.BatchTask>(
    '/document/batch-task/cancel',
    undefined,
    { params: { id } },
  );
}

export function retryDocumentBatchTaskFailed(id: number) {
  return requestClient.post<DocumentApi.BatchTask>(
    '/document/batch-task/retry-failed',
    undefined,
    { params: { id } },
  );
}

export function downloadDocumentBatchTaskZip(id: number) {
  return requestClient.get<string>('/document/batch-task/download-zip', {
    params: { id },
  });
}

export function getDocumentRulePage(
  ruleType: 'archive' | 'code' | 'number' | 'seal' | 'watermark',
  params: DocumentApi.RulePageParam,
) {
  return requestClient.get<PageResult<DocumentApi.Rule>>(
    `/document/rule/${ruleType}/page`,
    { params },
  );
}

export function createDocumentRule(
  ruleType: 'archive' | 'code' | 'number' | 'seal' | 'watermark',
  data: DocumentApi.Rule,
) {
  return requestClient.post<number>(`/document/rule/${ruleType}/create`, data);
}

export function updateDocumentRule(
  ruleType: 'archive' | 'code' | 'number' | 'seal' | 'watermark',
  data: DocumentApi.Rule,
) {
  return requestClient.put<boolean>(`/document/rule/${ruleType}/update`, data);
}

export function deleteDocumentRule(
  ruleType: 'archive' | 'code' | 'number' | 'seal' | 'watermark',
  id: number,
) {
  return requestClient.delete<boolean>(`/document/rule/${ruleType}/delete`, {
    params: { id },
  });
}

export function getDocumentArchiveRecordPage(
  params: DocumentApi.ArchiveRecordPageParam,
) {
  return requestClient.get<PageResult<DocumentApi.ArchiveRecord>>(
    '/document/rule/archive-record/page',
    { params },
  );
}

export function getDocumentTemplateVersions(templateId: number) {
  return requestClient.get<DocumentApi.TemplateVersion[]>(
    '/document/template/versions',
    { params: { templateId } },
  );
}

export function publishDocumentTemplateVersion(data: {
  remark?: string;
  templateId: number;
  versionId: number;
}) {
  return requestClient.post<boolean>('/document/template/version/publish', data);
}

export function diffDocumentTemplateVersion(params: {
  fromVersionId: number;
  templateId: number;
  toVersionId: number;
}) {
  return requestClient.get<DocumentApi.TemplateVersionDiff>(
    '/document/template/version/diff',
    { params },
  );
}

export function submitDocumentTemplateApproval(data: {
  remark?: string;
  templateId: number;
}) {
  return requestClient.post<boolean>('/document/template/submit-approval', data);
}

export function approveDocumentTemplate(data: {
  remark?: string;
  templateId: number;
}) {
  return requestClient.post<boolean>('/document/template/approve', data);
}

export function rejectDocumentTemplate(data: {
  remark?: string;
  templateId: number;
}) {
  return requestClient.post<boolean>('/document/template/reject', data);
}

export function deprecateDocumentTemplate(data: {
  remark?: string;
  templateId: number;
}) {
  return requestClient.post<boolean>('/document/template/deprecate', data);
}

export function archiveDocumentTemplate(data: {
  remark?: string;
  templateId: number;
}) {
  return requestClient.post<boolean>('/document/template/archive', data);
}

export function rollbackDocumentTemplateVersion(data: {
  remark?: string;
  templateId: number;
  versionId: number;
}) {
  return requestClient.post<boolean>('/document/template/version/rollback', data);
}

export function getDocumentTemplateVersionAuditPage(
  params: DocumentApi.TemplateVersionAuditPageParam,
) {
  return requestClient.get<PageResult<DocumentApi.TemplateVersionAudit>>(
    '/document/template/version-audit/page',
    { params },
  );
}

export function getDocumentOpenAppPage(
  params: DocumentApi.OpenAppPageParam,
) {
  return requestClient.get<PageResult<DocumentApi.OpenApp>>(
    '/document/open-app/page',
    { params },
  );
}

export function createDocumentOpenApp(data: DocumentApi.OpenApp) {
  return requestClient.post<number>('/document/open-app/create', data);
}

export function updateDocumentOpenApp(data: DocumentApi.OpenApp) {
  return requestClient.put<boolean>('/document/open-app/update', data);
}

export function resetDocumentOpenAppSecret(id: number) {
  return requestClient.put<string>(
    '/document/open-app/reset-secret',
    undefined,
    { params: { id } },
  );
}

export function deleteDocumentOpenApp(id: number) {
  return requestClient.delete<boolean>('/document/open-app/delete', {
    params: { id },
  });
}

export function getDocumentOpenApiCallLogPage(
  params: DocumentApi.OpenApiCallLogPageParam,
) {
  return requestClient.get<PageResult<DocumentApi.OpenApiCallLog>>(
    '/document/open-api-call-log/page',
    { params },
  );
}

export function getDocumentOpenApiCallLogStatistics(
  params: DocumentApi.OpenApiCallLogStatisticsParam,
) {
  return requestClient.get<DocumentApi.OpenApiCallLogStatistics>(
    '/document/open-api-call-log/statistics',
    { params },
  );
}

export function getDocumentOpenApiAlertPage(
  params: DocumentApi.OpenApiAlertPageParam,
) {
  return requestClient.get<PageResult<DocumentApi.OpenApiAlert>>(
    '/document/open-api-alert/page',
    { params },
  );
}

export function getDocumentDesignerTemplatePage(
  params: DocumentApi.DesignerTemplatePageParam,
) {
  return requestClient.get<PageResult<DocumentApi.DesignerTemplate>>(
    '/document/designer-template/page',
    { params },
  );
}

export function getDocumentDesignerTemplate(id: number) {
  return requestClient.get<DocumentApi.DesignerTemplate>(
    '/document/designer-template/get',
    { params: { id } },
  );
}

export function createDocumentDesignerTemplate(
  data: DocumentApi.DesignerTemplate,
) {
  return requestClient.post<number>('/document/designer-template/create', data);
}

export function updateDocumentDesignerTemplate(
  data: DocumentApi.DesignerTemplate,
) {
  return requestClient.put<boolean>('/document/designer-template/update', data);
}

export function deleteDocumentDesignerTemplate(id: number) {
  return requestClient.delete<boolean>('/document/designer-template/delete', {
    params: { id },
  });
}

export function previewDocumentDesignerTemplate(
  data: DocumentApi.DesignerTemplatePreviewData,
) {
  return requestClient.post<DocumentApi.DesignerTemplatePreviewResult>(
    '/document/designer-template/preview',
    data,
  );
}

export function generateDocumentDesignerTemplate(
  data: DocumentApi.DesignerTemplateGenerateData,
) {
  return requestClient.post<DocumentApi.GenerateResult>(
    '/document/designer-template/generate',
    data,
  );
}

export function exportDocumentDesignerTemplateImage(
  data: DocumentApi.DesignerTemplateGenerateData,
) {
  return requestClient.post<DocumentApi.GenerateResult>(
    '/document/designer-template/export-image',
    data,
  );
}

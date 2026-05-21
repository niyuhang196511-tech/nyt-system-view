import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace DocumentBusinessTemplateApi {
  export type DesignMode = 'HTML';
  export type OutputFormat = 'PDF';
  export type TemplateKey =
    | 'SALES_CONTRACT_BUSINESS'
    | 'SALES_CONTRACT_PRODUCTION';

  export interface BusinessTemplate {
    id: number;
    name: string;
    code: string;
    templateType: 'HTML';
    scene: string;
    templateKey: TemplateKey;
    outputFormat: OutputFormat;
    designMode: DesignMode;
    fixed: boolean;
    content?: string;
    schemaJson?: string;
    sealConfig?: string;
    watermarkConfig?: string;
    status: number;
    description?: string;
    createTime?: string;
  }

  export interface BusinessTemplatePageParam extends PageParam {
    name?: string;
    scene?: string;
    status?: number;
    templateKey?: string;
  }

  export interface BusinessTemplatePreviewData {
    content?: string;
    data?: Record<string, any>;
    designMode?: DesignMode;
    schemaJson?: string;
    sealConfig?: string;
    templateType: 'HTML';
    watermarkConfig?: string;
  }

  export interface BusinessTemplatePreviewResult {
    html: string;
  }
}

export function getBusinessTemplatePage(
  params: DocumentBusinessTemplateApi.BusinessTemplatePageParam,
) {
  return requestClient.get<
    PageResult<DocumentBusinessTemplateApi.BusinessTemplate>
  >('/document/business-template/page', { params });
}

export function getBusinessTemplate(templateKey: string) {
  return requestClient.get<DocumentBusinessTemplateApi.BusinessTemplate>(
    '/document/business-template/get',
    { params: { templateKey } },
  );
}

export function updateBusinessTemplate(
  data: DocumentBusinessTemplateApi.BusinessTemplate,
) {
  return requestClient.put<boolean>('/document/business-template/update', data);
}

export function previewBusinessTemplate(
  data: DocumentBusinessTemplateApi.BusinessTemplatePreviewData,
) {
  return requestClient.post<
    DocumentBusinessTemplateApi.BusinessTemplatePreviewResult
  >('/document/business-template/preview', data);
}

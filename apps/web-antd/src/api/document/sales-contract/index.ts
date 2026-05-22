import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace DocumentSalesContractApi {
  export interface SalesContractRecord {
    id: number;
    salesOrderId: number;
    salesOrderNo?: string;
    customerId?: number;
    customerName?: string;
    companyId?: number;
    templateId?: number;
    versionId?: number;
    generateRecordId?: number;
    fileName?: string;
    fileUrl?: string;
    outputFormat?: string;
    status?: number;
    errorMessage?: string;
    sealSourceUrl?: string;
    createTime?: string;
  }

  export interface SalesContractRecordPageParam extends PageParam {
    salesOrderNo?: string;
    customerName?: string;
    status?: number;
  }
}

export function getSalesContractRecordPage(
  params: DocumentSalesContractApi.SalesContractRecordPageParam,
) {
  return requestClient.get<
    PageResult<DocumentSalesContractApi.SalesContractRecord>
  >('/document/sales-contract/page', { params });
}

export function downloadSalesContractRecord(id: number) {
  return requestClient.download('/document/sales-contract/download-file', {
    params: { id },
  });
}

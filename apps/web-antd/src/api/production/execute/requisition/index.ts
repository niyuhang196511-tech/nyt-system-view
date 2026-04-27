/** 生产领料申请 API（对应后端 ProductionRequisitionController） */

import { requestClient } from '#/api/request';

export namespace RequisitionApi {
  /** 领料申请单 */
  export interface Requisition {
    id?: number;
    planId: number;
    planNo?: string;
    materialName: string;
    materialCode?: string;
    quantity: number;
    unit?: string;
    /** 状态：0-待领料，1-已领料 */
    status?: number;
    requester?: string;
    requireDate?: string;
    fulfillTime?: string;
    remark?: string;
    createTime?: string;
  }

  /** 领料履行参数 */
  export interface FulfillParam {
    id: number;
    actualQuantity?: number;
    remark?: string;
  }
}

/** 查询指定生产计划的领料单列表 */
export function getPlanRequisitions(planId: number) {
  return requestClient.get<RequisitionApi.Requisition[]>(
    '/production/plan/requisition/list',
    { params: { planId } },
  );
}

/** 履行（确认领料） */
export function fulfillRequisition(data: RequisitionApi.FulfillParam) {
  return requestClient.put('/production/plan/requisition/fulfill', data);
}

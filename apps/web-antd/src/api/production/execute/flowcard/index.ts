/** 生产工序流转卡 API（对应后端 ProductionFlowCardController） */

import { requestClient } from '#/api/request';

export namespace FlowCardApi {
  /** 流转卡记录 */
  export interface FlowCard {
    id?: number;
    planId: number;
    planNo?: string;
    processName: string;
    processOrder?: number;
    operator?: string;
    /** 状态：0-待执行，1-进行中，2-已完成 */
    status?: number;
    startTime?: string;
    endTime?: string;
    remark?: string;
    createTime?: string;
  }

  /** 流转卡工序更新参数 */
  export interface FlowCardProcessUpdate {
    id: number;
    status: number;
    remark?: string;
  }
}

/** 查询指定生产计划的流转卡列表 */
export function getPlanFlowCards(planId: number) {
  return requestClient.get<FlowCardApi.FlowCard[]>(
    '/production/plan/flow-card/list',
    { params: { planId } },
  );
}

/** 更新流转卡工序状态 */
export function updateFlowCardProcess(data: FlowCardApi.FlowCardProcessUpdate) {
  return requestClient.put('/production/plan/flow-card/process/update', data);
}

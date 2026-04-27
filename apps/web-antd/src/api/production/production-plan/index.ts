/** 生产计划 API（对应后端 ProductionPlanController）
 *
 * 注意：流转卡更新工序、领料履行等操作已迁移至对应 execute 子模块 API。
 * 此处保留 getPlanFlowCards 供生产计划列表导出流转卡 DOCX 使用。
 */

import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ProductionPlanApi {
  /** 生产计划 */
  export interface ProductionPlan {
    id?: number;
    planNo: string;
    planDate: string;
    productId: number;
    productName?: string;
    modelId?: number;
    modelName?: string;
    plannedQuantity: number;
    actualQuantity?: number;
    startDate?: string;
    endDate?: string;
    /** 状态：0-待启动，1-进行中，2-已完成，3-已取消 */
    status?: number;
    remark?: string;
    createTime?: string;
  }

  /** 生产计划分页查询参数 */
  export interface PageQO extends PageParam {
    planNo?: string;
    productName?: string;
    status?: number;
  }

  /** 流转卡（用于 DOCX 导出） */
  export interface FlowCard {
    id?: number;
    planId?: number;
    flowCardNo: string;
    productName?: string;
    modelName?: string;
    quantity: number;
    status?: number;
    processes?: FlowCardProcess[];
  }

  /** 流转卡工序（用于 DOCX 导出） */
  export interface FlowCardProcess {
    id?: number;
    flowCardId?: number;
    processName: string;
    processOrder: number;
    status?: number;
    operator?: string;
    startTime?: string;
    endTime?: string;
  }
}

export function getProductionPlanPage(params: ProductionPlanApi.PageQO) {
  return requestClient.get<PageResult<ProductionPlanApi.ProductionPlan>>(
    '/production/plan/page',
    { params },
  );
}

export function getProductionPlan(id: number) {
  return requestClient.get<ProductionPlanApi.ProductionPlan>(
    '/production/plan/get',
    { params: { id } },
  );
}

export function createProductionPlan(data: ProductionPlanApi.ProductionPlan) {
  return requestClient.post('/production/plan/create', data);
}

export function updateProductionPlan(data: ProductionPlanApi.ProductionPlan) {
  return requestClient.put('/production/plan/update', data);
}

export function deleteProductionPlan(id: number) {
  return requestClient.delete('/production/plan/delete', { params: { id } });
}

export function startProductionPlan(id: number) {
  return requestClient.put('/production/plan/start', null, { params: { id } });
}

export function completeProductionPlan(id: number, actualQuantity: number) {
  return requestClient.put('/production/plan/complete', null, {
    params: { id, actualQuantity },
  });
}

export function cancelProductionPlan(id: number) {
  return requestClient.put('/production/plan/cancel', null, {
    params: { id },
  });
}

/** 查询指定计划的流转卡列表（主要供 DOCX 导出使用） */
export function getPlanFlowCards(planId: number) {
  return requestClient.get<ProductionPlanApi.FlowCard[]>(
    '/production/plan/flow-card/list',
    { params: { planId } },
  );
}


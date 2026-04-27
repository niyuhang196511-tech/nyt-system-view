import { requestClient } from '#/api/request';

export namespace ProductionTemplateApi {
  export interface RawRelation {
    id?: number;
    productId: number;
    modelId: number;
    materialId: number;
    materialName?: string;
    quantity: number;
    unit?: string;
  }

  export interface RawInspectItem {
    id?: number;
    materialId: number;
    itemName: string;
    standard: string;
    method?: string;
    remark?: string;
  }

  export interface ProcessStep {
    id?: number;
    templateId?: number;
    stepOrder: number;
    stepName: string;
    description?: string;
    duration?: number;
    remark?: string;
  }

  export interface ProcessTemplate {
    id?: number;
    productId: number;
    modelId: number;
    templateName?: string;
    steps?: ProcessStep[];
  }

  export interface ProcessCheckItem {
    id?: number;
    productId: number;
    modelId: number;
    processName: string;
    checkItem: string;
    standard: string;
    method?: string;
  }

  export interface SpecialProcess {
    id?: number;
    processType: string;
    processName: string;
    description?: string;
    params?: string;
  }

  export interface ProductInspectItem {
    id?: number;
    productId: number;
    modelId: number;
    itemName: string;
    standard: string;
    method?: string;
    aqlLevel?: string;
  }

  export interface SterilityTemplate {
    id?: number;
    templateName: string;
    method: string;
    cycleTime: number;
    temperature?: number;
    pressure?: number;
    remark?: string;
  }

  export interface EoTemplate {
    id?: number;
    templateName: string;
    gasConcentration?: number;
    humidity?: number;
    temperature?: number;
    exposureTime?: number;
    remark?: string;
  }

  export interface BioburdenTemplate {
    id?: number;
    templateName: string;
    testMethod: string;
    acceptanceCriteria?: string;
    remark?: string;
  }
}

export function getRawRelation(productId: number, modelId: number) {
  return requestClient.get<ProductionTemplateApi.RawRelation[]>(
    '/production/template/raw-relation/get',
    { params: { productId, modelId } },
  );
}

export function createRawRelation(data: ProductionTemplateApi.RawRelation) {
  return requestClient.post('/raw-relation/create', data);
}

export function deleteRawRelation(id: number) {
  return requestClient.delete('/raw-relation/delete', { params: { id } });
}

export function getRawInspectList(materialId: number) {
  return requestClient.get<ProductionTemplateApi.RawInspectItem[]>(
    '/production/template/raw-inspect/list',
    { params: { materialId } },
  );
}

export function createRawInspect(data: ProductionTemplateApi.RawInspectItem) {
  return requestClient.post('/raw-inspect/create', data);
}

export function deleteRawInspect(id: number) {
  return requestClient.delete('/raw-inspect/delete', { params: { id } });
}

export function getProcessTemplate(productId: number, modelId: number) {
  return requestClient.get<ProductionTemplateApi.ProcessTemplate>(
    '/production/template/process/get',
    { params: { productId, modelId } },
  );
}

export function getProcessSteps(templateId: number) {
  return requestClient.get<ProductionTemplateApi.ProcessStep[]>(
    '/process/steps',
    { params: { templateId } },
  );
}

export function createProcessTemplate(
  data: ProductionTemplateApi.ProcessTemplate,
) {
  return requestClient.post('/process/create', data);
}

export function deleteProcessTemplate(id: number) {
  return requestClient.delete('/process/delete', { params: { id } });
}

export function getProcessCheckTemplate(productId: number, modelId: number) {
  return requestClient.get<ProductionTemplateApi.ProcessCheckItem[]>(
    '/production/template/process-check/get',
    { params: { productId, modelId } },
  );
}

export function createProcessCheck(
  data: ProductionTemplateApi.ProcessCheckItem,
) {
  return requestClient.post('/process-check/create', data);
}

export function deleteProcessCheck(id: number) {
  return requestClient.delete('/process-check/delete', { params: { id } });
}

export function getSpecialProcessTemplate(processType: string) {
  return requestClient.get<ProductionTemplateApi.SpecialProcess>(
    '/production/template/special-process/get',
    { params: { processType } },
  );
}

export function createSpecialProcess(
  data: ProductionTemplateApi.SpecialProcess,
) {
  return requestClient.post('/special-process/create', data);
}

export function getProductInspectTemplate(productId: number, modelId: number) {
  return requestClient.get<ProductionTemplateApi.ProductInspectItem[]>(
    '/production/template/product-inspect/get',
    { params: { productId, modelId } },
  );
}

export function createProductInspect(
  data: ProductionTemplateApi.ProductInspectItem,
) {
  return requestClient.post('/product-inspect/create', data);
}

export function deleteProductInspect(id: number) {
  return requestClient.delete('/product-inspect/delete', { params: { id } });
}

export function getSterilityTemplateList() {
  return requestClient.get<ProductionTemplateApi.SterilityTemplate[]>(
    '/production/template/sterility/list',
  );
}

export function createSterilityTemplate(
  data: ProductionTemplateApi.SterilityTemplate,
) {
  return requestClient.post('/sterility/create', data);
}

export function getEoTemplateList() {
  return requestClient.get<ProductionTemplateApi.EoTemplate[]>(
    '/production/template/eo/list',
  );
}

export function createEoTemplate(data: ProductionTemplateApi.EoTemplate) {
  return requestClient.post('/eo/create', data);
}

export function getBioburdenTemplateList() {
  return requestClient.get<ProductionTemplateApi.BioburdenTemplate[]>(
    '/production/template/bioburden/list',
  );
}

export function createBioburdenTemplate(
  data: ProductionTemplateApi.BioburdenTemplate,
) {
  return requestClient.post('/bioburden/create', data);
}

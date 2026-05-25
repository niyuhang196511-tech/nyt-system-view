import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StatisticsApi } from '#/api/statistics';

import dayjs from 'dayjs';

import { getCooperationList } from '#/api/company/cooperation';
import { getProductSimpleList } from '#/api/product/product';
import { searchProductModelList } from '#/api/product/model';
import { getSimpleUserList } from '#/api/system/user';
import { getAllBusinessScope } from '#/api/system/businessscope';
import { AUDIT_STATUS_OPTIONS, RETURN_STATUS_OPTIONS } from '#/views/sales/common/constants';
import { centerColumns } from '#/views/sales/common/table';

export function buildQuery(
  formValues: Record<string, any>,
): StatisticsApi.StatisticsQuery {
  const {
    customerId,
    dateRange,
    modelId,
    productCategoryId,
    productId,
    reasonKeyword,
    returnStatus,
    salesmanId,
    status,
    supplierId,
  } = formValues;
  return {
    customerId,
    endDate: dateRange?.[1]
      ? dayjs(dateRange[1]).format('YYYY-MM-DD')
      : undefined,
    modelId,
    productCategoryId,
    productId,
    reasonKeyword,
    returnStatus,
    salesmanId,
    startDate: dateRange?.[0]
      ? dayjs(dateRange[0]).format('YYYY-MM-DD')
      : undefined,
    status,
    supplierId,
  };
}

export function dateRangeSchema(): VbenFormSchema {
  return {
    fieldName: 'dateRange',
    label: '日期范围',
    component: 'RangePicker',
    componentProps: {
      allowClear: true,
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD',
      class: 'w-full',
    },
  };
}

export function customerSchema(): VbenFormSchema {
  return {
    fieldName: 'customerId',
    label: '客户',
    component: 'ApiSelect',
    componentProps: {
      allowClear: true,
      api: getCooperationList,
      fieldNames: {
        label: 'cooperationCompanyName',
        value: 'cooperationCompanyId',
      },
      placeholder: '请选择客户',
      showSearch: true,
    },
  };
}

export function supplierSchema(): VbenFormSchema {
  return {
    fieldName: 'supplierId',
    label: '供应商',
    component: 'ApiSelect',
    componentProps: {
      allowClear: true,
      api: getCooperationList,
      fieldNames: {
        label: 'cooperationCompanyName',
        value: 'cooperationCompanyId',
      },
      placeholder: '请选择供应商',
      showSearch: true,
    },
  };
}

export function modelSchema(): VbenFormSchema {
  return {
    fieldName: 'modelId',
    label: '型号',
    component: 'ApiSelect',
    componentProps: {
      allowClear: true,
      api: searchProductModelList,
      fieldNames: {
        label: 'modelName',
        value: 'id',
      },
      optionFilterProp: 'label',
      placeholder: '请选择型号',
      showSearch: true,
    },
  };
}

export function productSchema(): VbenFormSchema {
  return {
    fieldName: 'productId',
    label: '产品',
    component: 'ApiSelect',
    componentProps: {
      allowClear: true,
      api: getProductSimpleList,
      fieldNames: {
        label: 'productName',
        value: 'id',
      },
      placeholder: '请选择产品',
      showSearch: true,
    },
  };
}

export function productCategorySchema(): VbenFormSchema {
  return {
    fieldName: 'productCategoryId',
    label: '产品分类',
    component: 'ApiSelect',
    componentProps: {
      allowClear: true,
      api: async () => {
        const scopes = await getAllBusinessScope();
        return (scopes ?? [])
          .filter((item: any) => item.id && item.productCategory)
          .map((item: any) => ({
            label: `${item.productCategory}${item.description ? ` - ${item.description}` : ''}`,
            value: item.id,
          }));
      },
      fieldNames: {
        label: 'label',
        value: 'value',
      },
      placeholder: '请选择产品分类',
      showSearch: true,
    },
  };
}

export function salesmanSchema(): VbenFormSchema {
  return {
    fieldName: 'salesmanId',
    label: '销售人员',
    component: 'ApiSelect',
    componentProps: {
      allowClear: true,
      api: getSimpleUserList,
      fieldNames: {
        label: 'nickname',
        value: 'id',
      },
      placeholder: '请选择销售人员',
      showSearch: true,
    },
  };
}

export function statusSchema(label = '订单状态'): VbenFormSchema {
  return {
    fieldName: 'status',
    label,
    component: 'Select',
    componentProps: {
      allowClear: true,
      options: AUDIT_STATUS_OPTIONS,
      placeholder: `请选择${label}`,
    },
  };
}

export function returnStatusSchema(): VbenFormSchema {
  return {
    fieldName: 'returnStatus',
    label: '退货状态',
    component: 'Select',
    componentProps: {
      allowClear: true,
      options: RETURN_STATUS_OPTIONS,
      placeholder: '请选择退货状态',
    },
  };
}

export function reasonSchema(): VbenFormSchema {
  return {
    fieldName: 'reasonKeyword',
    label: '退货原因',
    component: 'Input',
    componentProps: {
      allowClear: true,
      placeholder: '请输入退货原因',
    },
  };
}

export function statisticsColumns(
  columns: VxeTableGridOptions['columns'],
): VxeTableGridOptions['columns'] {
  return centerColumns(columns);
}

export function formatPercent(value?: number) {
  return `${(Number(value ?? 0) * 100).toFixed(2)}%`;
}

export function formatCurrency(value?: number | string) {
  return `¥${Number(value ?? 0).toFixed(2)}`;
}

export function formatQuantity(value?: number | string) {
  return Number(value ?? 0).toLocaleString('zh-CN');
}

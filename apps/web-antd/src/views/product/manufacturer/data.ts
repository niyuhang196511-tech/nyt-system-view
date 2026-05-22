import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ManufacturerApi } from '#/api/product/manufacturer';

/** 新增/编辑/详情 表单 */
export function useFormSchema(formType: string): VbenFormSchema[] {
  const disabled = formType === 'detail';
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: { triggerFields: [''], show: () => false },
    },
    {
      fieldName: 'manufacturerName',
      label: '供应商名称',
      component: 'Input',
      componentProps: { placeholder: '请输入供应商名称', disabled },
      rules: 'required',
    },
    {
      fieldName: 'contactPerson',
      label: '联系人',
      component: 'Input',
      componentProps: { placeholder: '请输入联系人', disabled },
      rules: 'required',
    },
    {
      fieldName: 'contactPhone',
      label: '联系电话',
      component: 'Input',
      componentProps: { placeholder: '请输入联系电话', disabled },
      rules: 'required',
    },
    {
      fieldName: 'manufacturerAddress',
      label: '供应商地址',
      component: 'Input',
      componentProps: { placeholder: '请输入供应商地址', disabled },
      rules: 'required',
      formItemClass: 'col-span-2',
    },
    {
      fieldName: 'businessLicenseUrl',
      label: '营业执照',
      component: 'ImageUpload',
      componentProps: {
        maxNumber: 1,
        disabled,
        showDescription: !disabled,
      },
      formItemClass: 'col-span-3',
    },
  ];
}

/** 许可证列表列配置 */
export function useLicenseColumns(
  disabled: boolean,
): VxeTableGridOptions['columns'] {
  const cols: VxeTableGridOptions['columns'] = [
    { type: 'seq', title: '序号', width: 50, dragSort: !disabled },
    {
      field: 'licenseNumber',
      title: '许可证号',
      minWidth: 150,
      slots: { default: 'licenseNumber' },
    },
    {
      field: 'approvalDate',
      title: '批准日期',
      minWidth: 120,
      slots: { default: 'approvalDate' },
    },
    {
      field: 'expiryDate',
      title: '到期日期',
      minWidth: 120,
      slots: { default: 'expiryDate' },
    },
    {
      field: 'licenseFileUrl',
      title: '许可证文件',
      minWidth: 120,
      slots: { default: 'licenseFileUrl' },
    },
  ];
  if (!disabled) {
    cols.push({
      title: '操作',
      width: 200,
      fixed: 'right',
      slots: { default: 'actions' },
    });
  }
  return cols;
}

/** 备案列表列配置 */
export function useRecordColumns(
  disabled: boolean,
): VxeTableGridOptions['columns'] {
  const cols: VxeTableGridOptions['columns'] = [
    { type: 'seq', title: '序号', width: 50, dragSort: !disabled },
    {
      field: 'recordNumber',
      title: '备案编号',
      minWidth: 150,
      slots: { default: 'recordNumber' },
    },
    {
      field: 'approvalDate',
      title: '批准日期',
      minWidth: 120,
      slots: { default: 'approvalDate' },
    },
    {
      field: 'expiryDate',
      title: '到期日期',
      minWidth: 120,
      slots: { default: 'expiryDate' },
    },
    {
      field: 'recordFileUrl',
      title: '备案文件',
      minWidth: 120,
      slots: { default: 'recordFileUrl' },
    },
  ];
  if (!disabled) {
    cols.push({
      title: '操作',
      width: 200,
      fixed: 'right',
      slots: { default: 'actions' },
    });
  }
  return cols;
}

/** 列表搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'manufacturerName',
      label: '供应商名称',
      component: 'Input',
      componentProps: { placeholder: '请输入供应商名称', allowClear: true },
    },
  ];
}

/** 列表列配置 */
export function useGridColumns(): VxeTableGridOptions<ManufacturerApi.Manufacturer>['columns'] {
  return [
    { type: 'seq', width: 50, fixed: 'left' },
    {
      field: 'manufacturerName',
      title: '供应商名称',
      minWidth: 150,
      showOverflow: 'tooltip',
    },
    {
      field: 'manufacturerAddress',
      title: '供应商地址',
      minWidth: 180,
      showOverflow: 'tooltip',
    },
    { field: 'contactPerson', title: '联系人', minWidth: 100 },
    { field: 'contactPhone', title: '联系电话', minWidth: 130 },
    {
      field: 'businessLicenseUrl',
      title: '营业执照',
      minWidth: 150,
      cellRender: { name: 'CellImage' },
    },
    {
      title: '操作',
      width: 180,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}

import type { VxeTableGridOptions } from '#/adapter/vxe-table';

const DEFAULT_MIN_WIDTH = 120;

export function centerColumns(
  columns: VxeTableGridOptions['columns'],
): VxeTableGridOptions['columns'] {
  return columns?.map((column) => {
    const keepFixedWidth = Boolean(column.type || column.fixed);
    const minWidth = column.minWidth ?? column.width ?? DEFAULT_MIN_WIDTH;
    if (keepFixedWidth) {
      return {
        minWidth,
        ...column,
        align: 'center',
      };
    }
    const { width: _width, ...restColumn } = column;
    return {
      ...restColumn,
      minWidth,
      align: 'center',
    };
  }) ?? [];
}

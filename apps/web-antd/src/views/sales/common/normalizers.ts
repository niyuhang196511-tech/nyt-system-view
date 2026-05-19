export function sumLineAmount<T>(
  lines: T[] = [],
  quantityGetter: (line: T) => unknown,
  priceGetter: (line: T) => unknown,
) {
  return lines.reduce(
    (sum, line) =>
      sum + Number(quantityGetter(line) ?? 0) * Number(priceGetter(line) ?? 0),
    0,
  );
}

export function sumTotalPrice<T extends { totalPrice?: number | string }>(
  lines: T[] = [],
) {
  return lines.reduce((sum, line) => sum + Number(line.totalPrice ?? 0), 0);
}

export function toCurrentUnitFloor(baseQuantity: number, unitConversion = 1) {
  if (unitConversion <= 0) {
    return Math.floor(baseQuantity);
  }
  return Math.floor(baseQuantity / unitConversion);
}

export function normalizeOrderDate(value: unknown) {
  if (!value) {
    return undefined;
  }
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  if (typeof value === 'number') {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return undefined;
    }
    return formatDateParts(
      date.getFullYear(),
      date.getMonth() + 1,
      date.getDate(),
    );
  }
  if (Array.isArray(value) && value.length >= 3) {
    return formatDateParts(Number(value[0]), Number(value[1]), Number(value[2]));
  }
  if (typeof value === 'object') {
    const dateLike = value as Record<string, unknown>;
    return formatDateParts(
      Number(dateLike.year),
      Number(dateLike.monthValue ?? dateLike.month),
      Number(dateLike.dayOfMonth ?? dateLike.day),
    );
  }
  return undefined;
}

function formatDateParts(year: number, month: number, day: number) {
  if ([year, month, day].some((item) => Number.isNaN(item))) {
    return undefined;
  }
  return `${year}-${`${month}`.padStart(2, '0')}-${`${day}`.padStart(2, '0')}`;
}

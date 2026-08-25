/** Plan year runs July (1) through June (12). */

export const FISCAL_MONTH_NAMES = [
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
] as const;

export const getCurrentFiscalPeriod = (date = new Date()) => {
  const calendarMonth = date.getMonth(); // 0-11
  const day = date.getDate();

  const fiscalMonth =
    calendarMonth >= 6 ? calendarMonth - 6 + 1 : calendarMonth + 7;

  const fiscalWeek = Math.min(Math.ceil(day / 7), 4);

  return { fiscalMonth, fiscalWeek };
};

export const getCurrentFiscalQuarter = (date = new Date()) => {
  const { fiscalMonth } = getCurrentFiscalPeriod(date);
  return Math.ceil(fiscalMonth / 3);
};

export const getFiscalQuarterMonths = (quarter: number): number[] => {
  const start = (quarter - 1) * 3 + 1;
  return [start, start + 1, start + 2];
};

export const getMonthName = (month: number) => FISCAL_MONTH_NAMES[month - 1] || "";

export const isFutureFiscalMonth = (month: number, date = new Date()) => {
  const { fiscalMonth } = getCurrentFiscalPeriod(date);
  return month > fiscalMonth;
};

export const isPastFiscalMonth = (month: number, date = new Date()) => {
  const { fiscalMonth } = getCurrentFiscalPeriod(date);
  return month < fiscalMonth;
};

export const isFuturePeriod = (
  month: number,
  week: number,
  options?: { monthly?: boolean; date?: Date },
) => {
  const date = options?.date ?? new Date();
  const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod(date);

  if (options?.monthly) {
    return month > fiscalMonth;
  }

  if (month > fiscalMonth) return true;
  if (month === fiscalMonth && week > fiscalWeek) return true;
  return false;
};

export const isPastPeriod = (
  month: number,
  week: number,
  options?: { monthly?: boolean; date?: Date },
) => {
  const date = options?.date ?? new Date();
  const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod(date);

  if (options?.monthly) {
    return month < fiscalMonth;
  }

  if (month < fiscalMonth) return true;
  if (month === fiscalMonth && week < fiscalWeek) return true;
  return false;
};

export const isCurrentPeriod = (
  month: number,
  week: number,
  date = new Date(),
) => {
  const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod(date);
  return month === fiscalMonth && week === fiscalWeek;
};

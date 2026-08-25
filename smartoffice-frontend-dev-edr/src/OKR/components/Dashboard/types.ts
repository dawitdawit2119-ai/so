import type { TFunction } from "i18next";

export type ChartType = "bar" | "line";

export type DashboardT = TFunction;

export interface ChartPoint {
  name: string;
  [key: string]: string | number;
}

export interface MonthlyProgressPoint {
  period: string;
  expected: number;
  current: number;
}

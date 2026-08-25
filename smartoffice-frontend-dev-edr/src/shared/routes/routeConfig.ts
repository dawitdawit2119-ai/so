import { t } from "i18next";

export type ModuleKey = "objective" | "performance";

export const ROUTE_CONFIG: Record<
  ModuleKey,
  {
    basePath: string;
    planYearsPath: string;
    navLabelKey: string;
  }
> = {
  performance: {
    basePath: "/performance-management",
    planYearsPath: "/performance-management/plan-years",
    navLabelKey: "nav.performanceManagement",
  },
  objective: {
    basePath: "/objective-management",
    planYearsPath: "/objective-management/plan-years",
    navLabelKey: "nav.objectiveManagement",
  },
};

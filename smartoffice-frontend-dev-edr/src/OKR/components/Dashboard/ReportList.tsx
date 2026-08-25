import { CheckCircle2, BarChart3 } from "lucide-react";

import {
  OkrDashboardGoalDto,
  OkrDashboardMajorTaskProgressDto,
  OkrDashboardDetailTaskListDto,
  TeamLeadDetailTaskProgressDto,
} from "@/OKR/dto/okrDashboardDto";
import { EmptyState } from "./DashboardLayout";
import { getLocalizedText, toNumber } from "./utils";

interface ReportListProps<
  T extends
    | OkrDashboardGoalDto
    | OkrDashboardMajorTaskProgressDto
    | OkrDashboardDetailTaskListDto
    | TeamLeadDetailTaskProgressDto,
> {
  title: string;
  description: string;
  items: T[];
  language: string;
  valueLabel: string;
}

const getProgressColor = (progress: number) => {
  if (progress >= 80) return "bg-green-500";
  if (progress >= 60) return "bg-blue-500"; 
  if (progress >= 40) return "bg-yellow-500";
  if (progress >= 20) return "bg-orange-500";
  return "bg-red-500";
};

const getProgressColorLight = (progress: number) => {
  if (progress >= 80) return "text-green-600";
  if (progress >= 60) return "text-blue-600"; 
  if (progress >= 40) return "text-yellow-600";
  if (progress >= 20) return "text-orange-600";
  return "text-red-600";
};

export const ReportList = <
  T extends
    | OkrDashboardGoalDto
    | OkrDashboardMajorTaskProgressDto
    | OkrDashboardDetailTaskListDto
    | TeamLeadDetailTaskProgressDto,
>({
  title,
  description,
  items,
  language,
  valueLabel,
}: ReportListProps<T>) => (
  <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="border-b border-gray-100 p-4 md:p-5 dark:border-gray-800">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950 dark:text-white">
        <BarChart3 className="h-5 w-5 text-teal-600" />
        {title}
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
    
    {/* Summary Header */}
    {items.length > 0 && (
      <div className="border-b border-gray-100 bg-gray-50 px-4 py-3 md:px-5 dark:border-gray-800 dark:bg-gray-800/50">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-gray-700 dark:text-gray-300">
            {items.length} tasks total
          </span>
          <div className="flex items-center gap-4">
            <span className="text-gray-500 dark:text-gray-400">
              Avg: {Math.round(items.reduce((sum, item) => sum + toNumber(item.Progress), 0) / items.length)}%
            </span>
            <span className="text-gray-500 dark:text-gray-400">
              Current Weight: {items.reduce((sum, item) => sum + toNumber(item.currentWeight), 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    )}
    
    <div className="divide-y divide-gray-100 dark:divide-gray-800">
      {items.length ? (
        items.slice(0, 8).map((item, index) => {
          const progress = toNumber(item.Progress);
          const currentWeight = toNumber(item.currentWeight);
          const totalWeight = toNumber(item.weight || item.currentWeight);
          
          return (
            <div key={item.id} className="p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 md:p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-50 text-xs font-semibold text-teal-700 dark:bg-teal-900/50 dark:text-teal-300 flex-shrink-0">
                      {index + 1}
                    </div>
                    <h3 className="truncate whitespace-nowrap text-sm font-semibold text-gray-950 dark:text-white min-w-0 max-w-sm">
                      {typeof item.name === 'string' ? item.name : getLocalizedText(item.name, language)}
                    </h3>
                  </div>
                  
                  {"description" in item && item.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                      {typeof item.description === 'string' ? item.description : getLocalizedText(item.description, language)}
                    </p>
                  )}
                  
                  <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                    <span>
                      {valueLabel}: {currentWeight.toLocaleString()}
                      {totalWeight !== currentWeight && (
                        <span className="text-gray-400"> / {totalWeight.toLocaleString()}</span>
                      )}
                    </span>
                  </div>
                </div>
                
                <div className="shrink-0 text-right">
                  <div className={`text-lg font-bold ${getProgressColorLight(progress)} dark:text-white`}>
                    {progress.toFixed(0)}%
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Progress
                  </div>
                </div>
              </div>
              
              <div className="mt-3">
                <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(progress)}`}
                    style={{
                      width: `${Math.min(100, Math.max(0, progress))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <div className="p-5">
          <EmptyState label="No data found" />
        </div>
      )}
    </div>
    
    {/* Footer Summary */}
    {items.length > 8 && (
      <div className="border-t border-gray-100 p-4 text-center dark:border-gray-800">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing 8 of {items.length} items
        </p>
      </div>
    )}
  </div>
);

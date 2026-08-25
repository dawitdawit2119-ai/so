import type { ElementType } from "react";

export const SummaryCard = ({
  title,
  value,
  helper,
  icon: Icon,
  surface,
}: {
  title: string;
  value: number;
  helper: string;
  icon: ElementType;
  surface: string;
}) => (
  <div className="group rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300">
          {title}
        </p>
        <h2 className="mt-2 text-2xl font-bold text-gray-950 dark:text-white lg:text-3xl">
          {value.toLocaleString()}
        </h2>
        <p className="mt-2 text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
          {helper}
        </p>
      </div>
      <div className={`rounded-lg border p-2.5 ${surface} group-hover:scale-105 transition-transform duration-200`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
    
    {/* Progress indicator */}
    <div className="mt-4 h-1.5 w-full rounded-full bg-gray-100 dark:bg-gray-800">
      <div 
        className="h-1.5 rounded-full bg-gradient-to-r from-teal-500 to-teal-600 transition-all duration-300"
        style={{ width: `${Math.min(100, Math.max(10, (value / 100) * 60))}%` }}
      />
    </div>
  </div>
);

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, LineChart as LineChartIcon } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { EmptyState } from "./DashboardLayout";
import {
  ChartPoint,
  ChartType,
  DashboardT,
  MonthlyProgressPoint,
} from "./types";

const STATUS_COLORS = ["#0d9488", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

const axisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fontSize: 12, fill: "#64748b" },
};

export const StatusChart = ({
  data,
  chartType,
  setChartType,
  title,
  description,
  t,
}: {
  data: Array<{ status: string; total: number }>;
  chartType: ChartType;
  setChartType: (value: ChartType) => void;
  title: string;
  description: string;
  t: DashboardT;
}) => {
  const totalTasks = data.reduce((sum, item) => sum + item.total, 0);
  
  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col gap-4 border-b border-gray-100 p-4 md:flex-row md:items-center md:justify-between md:p-5 dark:border-gray-800">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950 dark:text-white">
            <BarChart3 className="h-5 w-5 text-teal-600" />
            {title}
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {description}
          </p>
        </div>
        <Select
          value={chartType}
          onValueChange={(value) => setChartType(value as ChartType)}
        >
          <SelectTrigger
            className="w-full min-w-[160px] bg-white sm:w-auto dark:bg-gray-950"
            data-export-exclude
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bar">
              {t("okrDashboard.barChart", "Bar chart")}
            </SelectItem>
            <SelectItem value="line">
              {t("okrDashboard.lineChart", "Line chart")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Summary Statistics */}
      {totalTasks > 0 && (
        <div className="border-b border-gray-100 bg-gray-50 px-4 py-3 md:px-5 dark:border-gray-800 dark:bg-gray-800/50">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.map((item, index) => (
              <div key={item.status} className="text-center">
                <div 
                  className="mb-1 text-lg font-semibold"
                  style={{ color: STATUS_COLORS[index % STATUS_COLORS.length] }}
                >
                  {item.total}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {item.status}
                </div>
                <div className="mt-1 text-xs text-gray-400">
                  {Math.round((item.total / totalTasks) * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 md:p-6">
        <div className="chart-container h-[340px] w-full">
          {data.length ? (
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "line" ? (
                <LineChart
                  data={data}
                  margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis dataKey="status" {...axisProps} />
                  <YAxis {...axisProps} allowDecimals={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name={t("okrDashboard.total", "Total")}
                    stroke="#0d9488"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              ) : (
                <BarChart
                  data={data}
                  margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis dataKey="status" {...axisProps} />
                  <YAxis {...axisProps} allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="total"
                    name={t("okrDashboard.total", "Total")}
                    radius={[4, 4, 0, 0]}
                  >
                    {data.map((entry, index) => (
                      <Cell
                        key={`status-${entry.status}`}
                        fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          ) : (
            <EmptyState
              label={t("okrDashboard.noProgressData", "No progress data found")}
            />
          )}
        </div>
        
        {/* Status Breakdown */}
        {data.length > 0 && (
          <div className="mt-4 space-y-2">
            {data.map((item, index) => (
              <div key={item.status} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[index % STATUS_COLORS.length] }}
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {item.status}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {item.total}
                  </span>
                  <span className="text-xs text-gray-500">
                    ({Math.round((item.total / totalTasks) * 100)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const HorizontalProgressChart = ({
  title,
  description,
  data,
  dataKey,
  name,
  emptyLabel,
}: {
  title: string;
  description: string;
  data: ChartPoint[] | any;
  dataKey: string;
  name: string;
  emptyLabel: string;
}) => {
  // Truncate names to prevent wrapping in chart
  const truncateName = (fullName: string, maxLength: number = 20) => {
    if (fullName.length > maxLength) {
      return fullName.substring(0, maxLength) + '...';
    }
    return fullName;
  };

  const truncatedData = data.map((item: any) => ({
    ...item,
    displayName: truncateName(item.name),
  }));

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="border-b border-gray-100 p-4 md:p-5 dark:border-gray-800">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950 dark:text-white">
          <LineChartIcon className="h-5 w-5 text-teal-600" />
          {title}
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      </div>
      <div className="p-4 md:p-5">
        {data.length ? (
          <>
            {/* Chart Container */}
            <div className="chart-container mt-4 h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={truncatedData}
                  layout="vertical"
                  margin={{ top: 0, right: 20, left: 16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="displayName"
                    width={96}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    interval={0}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      padding: '0.75rem'
                    }}
                    formatter={(value: any) => {
                      if (value === undefined || value === null) return '';
                      return typeof value === 'number' ? value.toLocaleString() : String(value);
                    }}
                    labelFormatter={(label: any) => {
                      // Find the original full name from the data
                      const originalItem = data.find((item: any) => truncateName(item.name) === label);
                      return originalItem ? originalItem.name : label;
                    }}
                  />
                  <Bar
                    dataKey={dataKey}
                    name={name}
                    fill="#0d9488"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <EmptyState label={emptyLabel} />
        )}
      </div>
    </div>
  );
};

export const MonthlyProgressChart = ({
  title,
  description,
  data,
  t,
}: {
  title: string;
  description: string;
  data: MonthlyProgressPoint[];
  t: DashboardT;
}) => (
  <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="border-b border-gray-100 p-4 md:p-5 dark:border-gray-800">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-950 dark:text-white">
        <BarChart3 className="h-5 w-5 text-teal-600" />
        {title}
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
    <div className="p-4 md:p-5">
      <div className="chart-container h-[340px] w-full">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="period"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Line
                type="monotone"
                dataKey="expected"
                name={t("okrDashboard.expected", "Expected")}
                stroke="#94a3b8"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#94a3b8', r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="current"
                name={t("okrDashboard.current", "Current")}
                stroke="#0d9488"
                strokeWidth={3}
                dot={{ fill: '#0d9488', r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <EmptyState
            label={t(
              "okrDashboard.noMonthlyProgress",
              "No monthly progress found",
            )}
          />
        )}
      </div>
      
      {/* Progress Summary */}
      {data.length > 0 && (
        <div className="mt-4 flex items-center justify-center gap-6 border-t border-gray-100 pt-4 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-gray-400" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t("okrDashboard.expected", "Expected")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-teal-600" />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {t("okrDashboard.current", "Current")}
            </span>
          </div>
        </div>
      )}
    </div>
  </div>
);

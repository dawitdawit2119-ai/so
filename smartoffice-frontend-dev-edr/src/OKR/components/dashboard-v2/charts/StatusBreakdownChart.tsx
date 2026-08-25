// Status Breakdown Pie Chart
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { useTranslation } from "react-i18next";
import { GoalStatusItem, DetailTaskStatusProgress } from "../../../types/okr-reports-v2.types";

interface StatusBreakdownChartProps {
  data: (GoalStatusItem | DetailTaskStatusProgress)[];
  title?: string;
}

const COLORS = {
  notStarted: "#EF4444", // red
  inProgress: "#3B82F6", // blue
  completed: "#10B981", // green
};

const STATUS_LABELS = {
  notStarted: "Not Started",
  inProgress: "In Progress",
  completed: "Completed",
};

export const StatusBreakdownChart = ({ data, title }: StatusBreakdownChartProps) => {
  const { t } = useTranslation();

  const chartData = data.map((item) => ({
    name: STATUS_LABELS[item.status],
    value: item.total,
    status: item.status,
  }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          {title || t("dashboard.statusBreakdown", "Status Breakdown")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {total > 0 ? (
          <div className="flex flex-col md:flex-row items-center gap-6">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.status]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>

            {/* Summary Stats */}
            <div className="flex flex-col gap-3 w-full md:w-auto">
              {chartData.map((item) => (
                <div key={item.status} className="flex items-center justify-between gap-4 min-w-[200px]">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[item.status] }}
                    />
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <span className="font-semibold">{item.value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 pt-2 border-t">
                <span className="text-sm font-medium text-gray-700">Total</span>
                <span className="font-bold">{total}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[250px] text-gray-500">
            {t("dashboard.noData", "No data available")}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

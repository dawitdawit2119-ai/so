// Trend Line Chart
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/common/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useTranslation } from "react-i18next";
import { TrendCard, ProgressOnMonth } from "../../../types/okr-reports-v2.types";
import { getEthiopianMonthName } from "../../../utils/dashboard-v2-utils";

interface TrendChartProps {
  data: (TrendCard | ProgressOnMonth)[];
  title?: string;
}

export const TrendChart = ({ data, title }: TrendChartProps) => {
  const { t } = useTranslation();

  const chartData = data.map((item) => ({
    month: getEthiopianMonthName(item.month),
    progress: item.progress,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          {title || t("dashboard.progressTrend", "Progress Trend")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                label={{ value: "Progress (%)", angle: -90, position: "insideLeft" }}
                domain={[0, 100]}
              />
              <Tooltip 
                formatter={(value) => [`${(Number(value) || 0).toFixed(1)}%`, "Progress"]}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="progress" 
                stroke="#3B82F6" 
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                name="Progress"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-gray-500">
            {t("dashboard.noTrendData", "No trend data available")}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

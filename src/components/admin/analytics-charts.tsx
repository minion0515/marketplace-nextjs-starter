"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function AnalyticsCharts({
  daily,
  monthly,
}: {
  daily: { bucket: string; orders: number; revenue: number }[];
  monthly: { bucket: string; orders: number; revenue: number }[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ChartCard title="Daily orders and revenue" data={daily} />
      <ChartCard title="Monthly orders and revenue" data={monthly} />
    </div>
  );
}

function ChartCard({
  title,
  data,
}: {
  title: string;
  data: { bucket: string; orders: number; revenue: number }[];
}) {
  return (
    <div className="rounded-xl border p-4">
      <h2 className="mb-4 font-medium">{title}</h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.4 0.04 268)" />
            <XAxis dataKey="bucket" tick={{ fontSize: 12, fill: "oklch(0.78 0.03 90)" }} />
            <YAxis
              yAxisId="orders"
              tick={{ fontSize: 12, fill: "oklch(0.78 0.03 90)" }}
            />
            <YAxis
              yAxisId="revenue"
              orientation="right"
              tick={{ fontSize: 12, fill: "oklch(0.78 0.03 90)" }}
            />
            <Tooltip
              contentStyle={{
                background: "oklch(0.27 0.045 268)",
                border: "1px solid oklch(0.4 0.04 268)",
                color: "oklch(0.96 0.02 90)",
              }}
            />
            <Line
              yAxisId="orders"
              type="monotone"
              dataKey="orders"
              stroke="#e8c36a"
              strokeWidth={2}
            />
            <Line
              yAxisId="revenue"
              type="monotone"
              dataKey="revenue"
              stroke="#2dd4bf"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

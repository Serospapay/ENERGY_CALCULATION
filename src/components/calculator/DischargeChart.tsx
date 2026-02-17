"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { DischargeChartPoint } from "@/lib/calculator";

interface DischargeChartProps {
  data: DischargeChartPoint[];
  className?: string;
}

function formatWh(n: number): string {
  return Math.round(n).toLocaleString("uk-UA");
}

const EMPTY_DATA: DischargeChartPoint[] = [
  { name: "Година 0", remainingPercent: 100, consumptionWh: 0 },
];

export function DischargeChart({ data, className = "" }: DischargeChartProps) {
  const chartData = data.length > 0 ? data : EMPTY_DATA;

  return (
    <div className={`w-full h-64 md:h-80 ${className}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient
              id="dischargeGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="rgb(5 150 105)" stopOpacity={0.6} />
              <stop offset="100%" stopColor="rgb(5 150 105)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgb(226 232 240)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: "rgb(71 85 105)", fontWeight: 500 }}
            tickLine={false}
            axisLine={{ stroke: "rgb(226 232 240)" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: "rgb(71 85 105)", fontWeight: 500 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.[0]) return null;
              const p = payload[0].payload as DischargeChartPoint;
              return (
                <div className="rounded-lg border-2 border-slate-200 bg-white px-3 py-2 shadow-md">
                  <p className="text-base font-bold text-slate-900">
                    Залишок: {Math.round(p.remainingPercent)}%
                  </p>
                  <p className="text-base font-medium text-slate-600">
                    Споживання за годину: {formatWh(p.consumptionWh)} Вт·год
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="remainingPercent"
            stroke="rgb(5 150 105)"
            strokeWidth={2}
            fill="url(#dischargeGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

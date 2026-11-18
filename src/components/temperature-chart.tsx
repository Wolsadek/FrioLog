"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PeriodFilter, TemperatureReading } from "@/lib/temperature-data";

const PERIOD_LABELS: Record<PeriodFilter, string> = {
  "1h": "última hora",
  "6h": "últimas 6 horas",
  "24h": "últimas 24 horas",
  "7d": "últimos 7 dias",
};

type ChartPoint = { timestamp: number; temperatureC: number | null };

function formatTemperature(value: number) {
  return `${value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C`;
}

function formatTime(value: number) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
}

function formatDateTime(value: number) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
}

function makeChartData(readings: TemperatureReading[], period: PeriodFilter): ChartPoint[] {
  const chronological = [...readings].reverse();
  const maxPoints = period === "7d" ? 360 : 260;
  const stride = Math.max(1, Math.ceil(chronological.length / maxPoints));
  const sampled = chronological.filter((_, index) => index % stride === 0 || index === chronological.length - 1);
  const expectedGap = stride * 30_000 * 2.5;
  const points: ChartPoint[] = [];

  sampled.forEach((reading, index) => {
    const timestamp = new Date(reading.receivedAt).getTime();
    const previous = sampled[index - 1];
    if (previous) {
      const previousTime = new Date(previous.receivedAt).getTime();
      if (timestamp - previousTime > expectedGap) {
        points.push({ timestamp: previousTime + stride * 30_000, temperatureC: null });
        points.push({ timestamp: timestamp - stride * 30_000, temperatureC: null });
      }
    }
    points.push({ timestamp, temperatureC: reading.temperatureC });
  });

  return points;
}

export function TemperatureChart({ readings, period }: { readings: TemperatureReading[]; period: PeriodFilter }) {
  const chartData = makeChartData(readings, period);

  return (
    <div className="recharts-wrap" role="img" aria-label={`Gráfico de temperatura das ${PERIOD_LABELS[period]}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 18, right: 12, left: 4, bottom: 0 }} accessibilityLayer>
          <defs>
            <linearGradient id="temperatureFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#138b88" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#138b88" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#e4eded" strokeDasharray="3 4" />
          <ReferenceArea y1={-22} y2={-16} fill="#e4f5f1" fillOpacity={0.62} />
          <ReferenceLine y={-16} stroke="#c27a1b" strokeDasharray="5 5" strokeWidth={1.25} />
          <ReferenceLine y={-22} stroke="#557982" strokeDasharray="5 5" strokeWidth={1.25} />
          <XAxis
            dataKey="timestamp"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={formatTime}
            tick={{ fill: "#73838a", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={44}
          />
          <YAxis
            domain={[-23, -14]}
            tickFormatter={(value) => `${value}°`}
            tick={{ fill: "#73838a", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={42}
          />
          <Tooltip
            labelFormatter={(value) => formatDateTime(Number(value))}
            formatter={(value) => [formatTemperature(Number(value)), "Temperatura"]}
            contentStyle={{ border: "1px solid #d8e5e4", borderRadius: 10, boxShadow: "0 12px 25px rgba(21, 51, 58, .12)", padding: "10px 12px" }}
            labelStyle={{ color: "#61737c", fontSize: 12, marginBottom: 5 }}
            itemStyle={{ color: "#116f70", fontSize: 13, fontWeight: 700 }}
            cursor={{ stroke: "#80aaa7", strokeDasharray: "4 4" }}
            filterNull
          />
          <Area
            type="monotone"
            dataKey="temperatureC"
            stroke="#0b7e7f"
            strokeWidth={2.5}
            fill="url(#temperatureFill)"
            baseValue={-23}
            connectNulls={false}
            dot={false}
            activeDot={{ r: 5, fill: "#fff", stroke: "#0b7e7f", strokeWidth: 3 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="chart-legend"><span><i className="legend-line" /> Temperatura recebida</span><span><i className="legend-band" /> Faixa ilustrativa</span><span><i className="legend-gap" /> Sem envio</span></div>
    </div>
  );
}

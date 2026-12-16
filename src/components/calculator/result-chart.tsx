"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ChartSpec } from "@/calculators/types";
import { tr } from "@/i18n/config";
import { formatEUR, formatNumber } from "@/lib/format";
import { themeStore } from "@/lib/store";
import { useI18n } from "../providers";

// Validated categorical palette (dataviz reference instance), light / dark steps.
const SERIES_LIGHT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2"];
const SERIES_DARK = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef"];

function useIsDark() {
  themeStore.useValue(); // re-render on theme change
  return typeof document !== "undefined" && document.documentElement.classList.contains("dark");
}

export default function ResultChart({ spec, title }: { spec: ChartSpec; title: string }) {
  const { lang } = useI18n();
  const dark = useIsDark();
  const colors = dark ? SERIES_DARK : SERIES_LIGHT;
  const surface = dark ? "#0f1629" : "#ffffff";
  const ink = dark ? "#9aa6c0" : "#5b6782";
  const grid = dark ? "#1e2842" : "#e3e8f0";
  const tooltipStyle = {
    background: surface,
    border: `1px solid ${grid}`,
    borderRadius: 10,
    fontSize: 12,
    color: dark ? "#e8edf7" : "#0b1530",
    boxShadow: "0 8px 24px -12px rgba(0,0,0,.25)",
  };

  if (spec.type === "donut") {
    const data = spec.data.filter((d) => d.value > 0).map((d) => ({ name: tr(d.label, lang), value: d.value }));
    const total = data.reduce((s, d) => s + d.value, 0);
    return (
      <figure aria-label={title} className="grid items-center gap-4 sm:grid-cols-[180px_1fr]">
        <div className="mx-auto h-[180px] w-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={56} outerRadius={84} paddingAngle={0} stroke={surface} strokeWidth={2} isAnimationActive={false}>
                {data.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatEUR(Number(v), lang)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="space-y-1.5 text-sm">
          {data.map((d, i) => (
            <li key={d.name} className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colors[i % colors.length] }} aria-hidden />
              <span className="text-muted">{d.name}</span>
              <span className="ml-auto font-medium tabular-nums">{formatEUR(d.value, lang)}</span>
              <span className="w-12 text-right text-xs text-subtle tabular-nums">{total > 0 ? formatNumber((d.value / total) * 100, lang, 1) : 0} %</span>
            </li>
          ))}
        </ul>
      </figure>
    );
  }

  const series = spec.series.map((s, i) => ({ ...s, name: tr(s.label, lang), color: colors[i] }));
  const axisProps = { stroke: ink, fontSize: 11, tickLine: false, axisLine: false } as const;
  const yFmt = (v: number) => formatNumber(v >= 10000 ? v / 1000 : v, lang, 0) + (v >= 10000 ? "k" : "");
  const common = (
    <>
      <CartesianGrid vertical={false} stroke={grid} />
      <XAxis dataKey={spec.xKey} {...axisProps} minTickGap={16} />
      <YAxis {...axisProps} width={44} tickFormatter={yFmt} />
      <Tooltip
        contentStyle={tooltipStyle}
        cursor={{ fill: dark ? "rgba(255,255,255,.04)" : "rgba(11,21,48,.04)", stroke: ink, strokeWidth: 1 }}
        labelFormatter={(l) => `${tr(spec.xLabel, lang)}: ${l}`}
        formatter={(v, n) => [formatEUR(Number(v), lang), n]}
      />
    </>
  );
  return (
    <figure aria-label={title}>
      {series.length > 1 && (
        <ul className="mb-3 flex flex-wrap gap-4 text-xs text-muted">
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {spec.type === "area" ? (
            <AreaChart data={spec.data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              {common}
              {series.map((s) => (
                <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} fill={s.color} fillOpacity={0.12} isAnimationActive={false} activeDot={{ r: 4, stroke: surface, strokeWidth: 2 }} />
              ))}
            </AreaChart>
          ) : (
            <BarChart data={spec.data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
              {common}
              {series.map((s, i) => (
                <Bar key={s.key} dataKey={s.key} name={s.name} stackId={spec.stacked ? "a" : undefined} fill={s.color} stroke={surface} strokeWidth={spec.stacked ? 1 : 0} radius={!spec.stacked || i === series.length - 1 ? [4, 4, 0, 0] : 0} isAnimationActive={false} />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

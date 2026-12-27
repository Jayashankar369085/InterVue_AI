"use client";
import { useState } from "react";
import { radarPoint } from "@/lib/studio";
type Score = { name: string; score: number | null };
export function CompetencyRadar({ scores }: { scores: Score[] }) {
  const data = scores.filter((s): s is { name: string; score: number } => s.score != null && Number.isFinite(s.score));
  const [selected, setSelected] = useState(0);
  if (data.length < 3) return null;
  function point(index: number, fraction: number) {
    return radarPoint(index, data.length, fraction);
  }
  const polygon = (fraction: number) => data.map((_, i) => point(i, fraction).join(",")).join(" ");
  const values = data.map((s, i) => point(i, Math.max(0, Math.min(100, s.score)) / 100));
  const active = Math.min(selected, data.length - 1);
  return <div className="radar-chart">
    <svg viewBox="0 0 240 240" aria-hidden="true">
      {[.25,.5,.75,1].map(f => <polygon key={f} points={polygon(f)} fill="none" stroke="var(--line-strong)" strokeWidth="1"/>)}
      {data.map((s,i) => { const [x,y] = point(i,1); return <line key={s.name} x1={120} y1={120} x2={x} y2={y} stroke="var(--line-strong)"/>; })}
      <polygon points={values.map(v => v.join(",")).join(" ")} fill="var(--brand)" fillOpacity=".22" stroke="var(--brand)" strokeWidth="2"/>
      {values.map(([x,y],i) => <circle key={i} cx={x} cy={y} r={i === active ? 5 : 3} fill={i === active ? "var(--brand-2)" : "var(--brand)"}/>)}
    </svg>
    <div className="radar-legend" aria-label="Select a competency">{data.map((s,i) =>
      <button key={s.name} type="button" aria-pressed={i === active} onClick={() => setSelected(i)}><span>{i + 1}. {s.name}</span><b>{s.score}</b></button>
    )}</div>
  </div>;
}

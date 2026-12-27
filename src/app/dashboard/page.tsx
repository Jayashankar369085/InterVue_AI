"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, AudioLines, ChartNoAxesCombined, CircleGauge, History, Layers3, Plus } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { fetchJson } from "@/lib/http";
type Row = { id: string; role: string; domain: string; status: string; created_at: string; questions: number; score: number | null; mode: string };
export default function Dashboard() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => { let live = true;
    fetchJson<{ interviews: Row[]; error?: string }>("/api/interviews/list").then(r => {
      if (!live) return;
      if (!r.ok || !r.data) setError(true);
      else { setRows(r.data.interviews ?? []); setError(false); }
    });
    return () => { live = false; };
  }, [retry]);
  const completed = useMemo(() => (rows ?? []).filter(r => r.status === "completed" && r.score != null && r.mode !== "demo").sort((a,b) => a.created_at.localeCompare(b.created_at)), [rows]);
  const latest = completed.at(-1);
  const [competencies, setCompetencies] = useState<{ name: string; score: number | null }[]>([]);
  const latestId = latest?.id;
  useEffect(() => {
    if (!latestId) return;
    let live = true;
    fetchJson<{ report: { competency_scores: { name: string; score: number | null }[] } }>("/api/interviews/" + latestId + "/report")
      .then(r => { if (live && r.ok) setCompetencies(r.data?.report?.competency_scores ?? []); });
    return () => { live = false; };
  }, [latestId]);
  const average = completed.length ? Math.round(completed.reduce((s,r) => s + (r.score ?? 0), 0) / completed.length) : null;
  const trend = completed.slice(-8);
  return <div className="min-h-dvh studio-background"><SiteNav /><main className="dashboard-wrap">
    <div className="dashboard-heading"><div><div className="eyebrow"><span className="status-dot"/> Your workspace</div><h1>Interview dashboard</h1><p>Track your practice and pick up where you left off.</p></div>
    <Link href="/setup" className="primary-action"><Plus size={18}/> New interview</Link></div>
    {error && <div role="alert" className="studio-panel">Could not load interview history. <button className="secondary-action" onClick={() => setRetry(x => x + 1)}>Retry</button></div>}
    {!rows && !error ? <p role="status">Loading your workspace…</p> : <>
      <div className="metric-grid">
        {[{ icon: CircleGauge, label: "Latest answer quality", value: latest?.score != null ? latest.score + "/100" : "—" },
          { icon: Layers3, label: "Completed sessions", value: String((rows ?? []).filter(r => r.status === "completed").length) },
          { icon: ChartNoAxesCombined, label: "Readiness · average answer quality", value: average != null ? average + "/100" : "—" }].map(({icon: Icon,label,value}) => <section className="metric-panel" key={label}><Icon size={20}/><span>{label}</span><strong>{value}</strong></section>)}
      </div>
      <div className="dashboard-grid"><section className="studio-panel"><div className="panel-heading"><div><h2>Performance trend</h2><p>Answer quality across your latest completed sessions.</p></div><ChartNoAxesCombined size={20}/></div>
      {trend.length ? <div className="trend-bars" aria-label="Session scores">{trend.map(r => <Link href={"/results/" + r.id} key={r.id} title={r.role + ": " + r.score}><span>{r.score}</span><i style={{height: Math.max(3, r.score ?? 0) + "%"}}/><small>{new Date(r.created_at).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</small></Link>)}</div> : <div className="empty-state">Complete an interview to see your trend.</div>}
      </section><section className="studio-panel"><div className="panel-heading"><div><h2>Quick start</h2><p>Build a new practice session.</p></div><AudioLines size={20}/></div><Link href="/setup" className="secondary-action">Configure interview <ArrowRight size={16}/></Link></section></div>
      <section className="studio-panel"><div className="panel-heading"><div><h2>Competency performance</h2><p>Latest completed non-demo interview.</p></div></div>
        {latest && competencies.length ? <div className="competency-list">{competencies.map(c => <div key={c.name}><span>{c.name}</span><b>{c.score ?? "Untested"}</b><i style={{width:(c.score ?? 0) + "%"}}/></div>)}</div> : <div className="empty-state">Complete an evaluated interview to see competency scores.</div>}
      </section>
      <section className="studio-panel"><div className="panel-heading"><div><h2>Recent interviews</h2><p>Review reports or resume an unfinished session.</p></div><Link href="/history" className="text-link"><History size={16}/> View all</Link></div>
      {(rows ?? []).length ? <div className="session-list">{rows!.slice(0,5).map(r => <Link key={r.id} href={r.status === "completed" ? "/results/" + r.id : "/interview/" + r.id}><div><b>{r.role}</b><small>{r.domain} · {new Date(r.created_at).toLocaleDateString()}</small></div><span>{r.score ?? r.status} <ArrowRight size={16}/></span></Link>)}</div> : <div className="empty-state">Your interviews will appear here after you start a session.</div>}
      </section>
    </>}
  </main></div>;
}

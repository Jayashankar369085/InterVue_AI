"use client";
import { useState } from "react";
type Guide = { missing_concepts: string[]; guidance: string; sample_answer: string };
type Attempt = { score: number; previous_score: number; feedback: string };
export function RecoveryCoach({ interviewId, qaId, previousAttempt }: { interviewId: string; qaId: string; previousAttempt?: Attempt }) {
  const [open,setOpen] = useState(false);
  const [guide,setGuide] = useState<Guide | null>(null);
  const [attempt,setAttempt] = useState<Attempt | null>(previousAttempt ?? null);
  const [answer,setAnswer] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function request(action: "guide" | "retry") {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/interviews/" + interviewId + "/recovery", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ qaId, action, answer }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Coach unavailable.");
      if (action === "guide") setGuide(data.guide); else setAttempt(data.attempt);
    } catch (e) { setError(e instanceof Error ? e.message : "Coach unavailable."); }
    finally { setBusy(false); }
  }
  return <div className="recovery-coach">
    <button type="button" className="secondary-action" aria-expanded={open} onClick={() => setOpen(!open)}>Recovery Coach</button>
    {open && <div className="coach-content">
      {!guide && <button type="button" className="primary-action" disabled={busy} onClick={() => request("guide")}>{busy ? "Preparing guidance…" : "Get coaching guidance"}</button>}
      {guide && <><h3>What to improve</h3><p>{guide.guidance}</p>
        {!!guide.missing_concepts?.length && <p>Missing concepts · {guide.missing_concepts.join(", ")}</p>}
        <h3>Example answer</h3><p>{guide.sample_answer}</p>
        <label htmlFor={"retry-" + qaId}>Your revised answer</label>
        <textarea id={"retry-" + qaId} value={answer} onChange={e => setAnswer(e.target.value)} rows={4} maxLength={8000}/>
        <button type="button" className="primary-action" disabled={busy || !answer.trim()} onClick={() => request("retry")}>{busy ? "Evaluating…" : "Evaluate retry"}</button>
      </>}
      {attempt && <p role="status">Previous {attempt.previous_score}/100 · Updated {attempt.score}/100<br/>{attempt.feedback}</p>}
      {error && <p role="alert">{error}</p>}
    </div>}
  </div>;
}

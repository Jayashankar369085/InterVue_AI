"use client";
import { useState } from "react";
import { AudioLines, FileCheck2, MessageSquare, Sparkles } from "lucide-react";
const views = [
  { label: "Interview", icon: AudioLines, title: "Interview workspace", detail: "A focused conversation, one question at a time.", caption: "Current question", quote: "How would you approach a difficult trade-off in your design?" },
  { label: "Feedback", icon: FileCheck2, title: "Answer feedback", detail: "Review evidence from each answer.", caption: "Question review", quote: "Explore the reasoning, strengths, and areas to improve." },
  { label: "Practice", icon: MessageSquare, title: "Targeted practice", detail: "Build your next session around weaker competencies.", caption: "Next session", quote: "Practice the areas that need more attention." },
];
export function StudioPreview() {
  const [selected, setSelected] = useState(0);
  const view = views[selected];
  return <div className="studio-preview">
    <div className="preview-top"><span><i /><i /><i /></span><small>INTERVUE / STUDIO</small><Sparkles size={15} /></div>
    <div className="preview-tabs" aria-label="Product preview">{views.map((item, i) => <button key={item.label} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)}><item.icon size={15} />{item.label}</button>)}</div>
    <div className="preview-body" key={view.title}>
      <div className="preview-art" aria-hidden="true"><svg viewBox="0 0 240 200" fill="none">
        <defs><radialGradient id="preview-core" cx="30%" cy="22%" r="80%"><stop stopColor="#b9abff"/><stop offset=".47" stopColor="#7852e9"/><stop offset="1" stopColor="#30206e"/></radialGradient></defs>
        <g stroke="#a894ff" opacity=".4">{[55,70,84].map(r => <ellipse key={r} cx="120" cy="100" rx={r} ry={r * .73} transform="rotate(-24 120 100)"/>)}</g>
        <circle cx="120" cy="100" r="45" fill="url(#preview-core)"/><circle cx="176" cy="59" r="3" fill="#75d9e6"/><circle cx="61" cy="136" r="2" fill="#b4a1ff"/>
      </svg></div>
      <h2>{view.title}</h2><p>{view.detail}</p><div className="preview-quote"><small>{view.caption}</small><div>{view.quote}</div></div>
    </div><div className="preview-foot">Interactive product preview</div>
  </div>;
}

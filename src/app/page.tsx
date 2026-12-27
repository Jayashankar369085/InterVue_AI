import Link from "next/link";
import { ArrowRight, AudioLines, ChartNoAxesCombined, Layers3 } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { StudioPreview } from "@/components/studio-preview";
export default function LandingPage() {
  return <div className="min-h-dvh studio-background"><SiteNav />
    <main className="landing-wrap"><section className="landing-hero">
      <div className="hero-copy"><div className="eyebrow"><span className="status-dot" /> AI Interview Studio</div>
        <h1>Practice for the<br /><span className="accent-text">conversation ahead.</span></h1>
        <p>Meet your adaptive AI interviewer. Practice out loud, understand your performance, and build confidence one answer at a time.</p>
        <div className="hero-actions"><Link className="primary-action" href="/setup">Start an interview <ArrowRight size={18} /></Link><Link className="secondary-action" href="/dashboard">Open dashboard</Link></div>
        <div className="hero-note">Voice or text · Any role · Actionable feedback</div>
      </div><StudioPreview />
    </section>
    <section className="feature-strip" aria-label="Studio features">{[
      { icon: AudioLines, title: "Voice-first sessions", text: "Speak naturally with a live interviewer or type your answers." },
      { icon: Layers3, title: "Adaptive questions", text: "Follow-ups adjust to your answers and experience level." },
      { icon: ChartNoAxesCombined, title: "Evidence-based reports", text: "Review your answers, scores, and next steps." },
    ].map(({icon: Icon, title, text}) => <article key={title}><Icon size={21} /><h2>{title}</h2><p>{text}</p></article>)}</section></main>
    <footer className="studio-footer">InterVue AI · Interview Studio</footer>
  </div>;
}

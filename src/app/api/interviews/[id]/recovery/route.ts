import { NextResponse } from "next/server";
import { getInterview, updateInterview } from "@/lib/interview/store";
import { generateJson, buildEvaluatorUserPrompt, EVALUATOR_SYSTEM_PROMPT } from "@/lib/ai/llm";
import { computeQuestionScore, deriveVerdict } from "@/lib/interview/engine";
import type { Evaluation } from "@/types/interview";
export const runtime = "nodejs";
export const maxDuration = 60;
type Guidance = { missing_concepts: string[]; guidance: string; sample_answer: string };
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => null) as { qaId?: string; action?: string; answer?: string } | null;
  const interview = await getInterview(id);
  if (!interview || !interview.report) return NextResponse.json({ error: "A completed report is required." }, { status: 404 });
  const qa = interview.qa.find(q => q.id === body?.qaId);
  if (!qa || !qa.evaluation) return NextResponse.json({ error: "Question evaluation not found." }, { status: 404 });
  if (body?.action === "guide") {
    const guide = await generateJson<Guidance>({
      system: "You are an interview recovery coach. Return JSON with missing_concepts (string array), guidance (short actionable advice), and sample_answer (a concise example). Ground everything in the question and original answer. Never invent personal qualifications, employers, projects or achievements. Use a general explanation or clearly marked placeholders when personal evidence is missing.",
      user: JSON.stringify({ role: interview.blueprint.role, question: qa.question, answer: qa.answer, evaluation: qa.evaluation, resume_summary: interview.candidate.resume_summary }),
      maxTokens: 800, temperature: .4,
    });
    if (!guide?.sample_answer || !guide.guidance) return NextResponse.json({ error: "Coach guidance is temporarily unavailable. Please retry." }, { status: 503 });
    return NextResponse.json({ guide });
  }
  if (body?.action !== "retry" || !body.answer?.trim()) return NextResponse.json({ error: "Enter a retry answer." }, { status: 400 });
  const answer = body.answer.trim().slice(0,8000);
  const evaluation = await generateJson<Evaluation>({
    system: EVALUATOR_SYSTEM_PROMPT,
    user: buildEvaluatorUserPrompt({ blueprint: interview.blueprint, question: qa.question, competency: qa.competency, answer,
      recentHistory: [], questionIndex: qa.question_index, questionCount: interview.blueprint.question_count,
      difficulty: qa.difficulty, probedCompetencies: [], challengeRequested: false, candidateSummary: interview.candidate.resume_summary }),
    maxTokens: 1400, temperature: .4,
  });
  if (!evaluation?.scores || !Number.isFinite(Number(evaluation.scores.correctness)) || !Number.isFinite(Number(evaluation.scores.relevance)) || !Number.isFinite(Number(evaluation.scores.completeness)))
    return NextResponse.json({ error: "Evaluation is temporarily unavailable. Please retry." }, { status: 503 });
  const score = computeQuestionScore(evaluation.scores);
  const attempt = { qa_id: qa.id, answer, score, previous_score: qa.evaluation.question_score ?? computeQuestionScore(qa.evaluation.scores), feedback: evaluation.feedback ?? "", created_at: new Date().toISOString(), verdict: deriveVerdict(evaluation.scores) };
  const saved = await updateInterview(id, i => ({ ...i, recovery_attempts: [...(i.recovery_attempts ?? []), attempt] }));
  if (!saved) return NextResponse.json({ error: "Could not save the retry." }, { status: 500 });
  return NextResponse.json({ attempt });
}

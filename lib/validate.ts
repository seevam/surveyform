import { SURVEYS, allQuestions, isRole, isVisible, optionsFor, type Answers, type Lang, type Role } from "./surveys";

export const MAX_TEXT = 500;
export const MAX_OTHER = 120;

export type Submission = {
  id: string;
  role: Role;
  lang: Lang;
  consent: "adult" | "guardian";
  source: string | null;
  answers: Answers;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max) : "";

/** Links can carry ?from=nagpur-ngo so you can tell groups apart. */
export const cleanSource = (v: unknown): string | null => {
  const s = typeof v === "string" ? v.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30) : "";
  return s || null;
};

/** Rebuilds the answers from the survey definition, so nothing unexpected is ever stored. */
export function parseSubmission(body: unknown): Submission | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (!isRole(b.role) || typeof b.id !== "string" || !UUID.test(b.id)) return null;
  if (b.consent !== "adult" && b.consent !== "guardian") return null;
  if (b.consent === "guardian" && b.role !== "student") return null;
  if (!b.answers || typeof b.answers !== "object" || Array.isArray(b.answers)) return null;

  const raw = b.answers as Record<string, unknown>;
  const survey = SURVEYS[b.role];
  const answers: Answers = {};

  for (const q of allQuestions(survey)) {
    if (!isVisible(survey, q, answers)) continue;
    const v = raw[q.id];
    if (q.kind === "text") {
      const s = clean(v, MAX_TEXT);
      if (s) answers[q.id] = s;
      continue;
    }
    const opts = optionsFor(survey, q, answers);
    if (q.kind === "many") {
      if (!Array.isArray(v)) continue;
      let picked = opts.filter((x) => v.includes(x.id));
      const only = picked.find((x) => x.exclusive);
      if (only) picked = [only];
      if (q.max) picked = picked.slice(0, q.max);
      if (picked.length) answers[q.id] = picked.map((x) => x.id);
    } else {
      const hit = opts.find((x) => x.id === v);
      if (hit?.ends) return null;
      if (hit) answers[q.id] = hit.id;
    }
    const a = answers[q.id];
    const hasOther = opts.some((x) => x.other && (Array.isArray(a) ? a.includes(x.id) : a === x.id));
    const text = hasOther ? clean(raw[`${q.id}_other`], MAX_OTHER) : "";
    if (text) answers[`${q.id}_other`] = text;
  }

  if (Object.keys(answers).length === 0) return null;
  return {
    id: b.id.toLowerCase(),
    role: b.role,
    lang: b.lang === "hi" ? "hi" : "en",
    consent: b.consent,
    source: cleanSource(b.source),
    answers,
  };
}

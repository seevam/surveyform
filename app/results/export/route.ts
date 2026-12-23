import { isAdmin } from "@/lib/auth";
import { listResponses } from "@/lib/db";
import { SURVEYS, allQuestions, isRole, possibleOptions } from "@/lib/surveys";

export const dynamic = "force-dynamic";

// A leading = + - @ would run as a formula in Excel, so it gets a quote mark
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Log in at /results first.", { status: 401 });
  const role = new URL(req.url).searchParams.get("role");
  if (!isRole(role)) return new Response("Unknown survey.", { status: 400 });

  const survey = SURVEYS[role];
  const questions = allQuestions(survey);
  const rows = await listResponses(role);
  const head = ["id", "date", "language", "consent", "source"];
  for (const q of questions) {
    head.push(q.t.en);
    if (q.options?.some((x) => x.other)) head.push(`${q.t.en} (other)`);
  }
  const lines = [head.map(cell).join(",")];
  for (const r of rows) {
    const out = [r.id, r.created_on, r.lang, r.consent, r.source ?? ""];
    for (const q of questions) {
      const a = r.answers[q.id];
      if (q.kind === "text") out.push(typeof a === "string" ? a : "");
      else {
        const ids = a === undefined ? [] : Array.isArray(a) ? a : [a];
        const names = new Map(possibleOptions(survey, q).map((x) => [x.id, x.t.en]));
        out.push(ids.map((x) => names.get(x) ?? x).join("; "));
      }
      if (q.options?.some((x) => x.other)) out.push((r.answers[`${q.id}_other`] as string) ?? "");
    }
    lines.push(out.map(cell).join(","));
  }
  // The BOM makes Excel show Hindi correctly
  return new Response("\ufeff" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${role}-responses.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

import { saveResponse } from "@/lib/db";
import { parseSubmission } from "@/lib/validate";

export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > 20_000) return Response.json({ ok: false }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const submission = parseSubmission(body);
  if (!submission) return Response.json({ ok: false }, { status: 400 });

  try {
    await saveResponse(submission);
  } catch (e) {
    // Log the reason only, never the answers
    console.error("Saving a response failed:", e instanceof Error ? e.message : "unknown error");
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}

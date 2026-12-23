import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { COOKIE, isAdmin, passwordReady, tokenFor } from "@/lib/auth";
import { countByRole, listResponses } from "@/lib/db";
import { ROLES, SURVEYS, allQuestions, isRole, possibleOptions } from "@/lib/surveys";

export const dynamic = "force-dynamic";

async function login(form: FormData) {
  "use server";
  const token = tokenFor(String(form.get("password") ?? ""));
  if (!token) redirect("/results?wrong=1");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  redirect("/results");
}

async function logout() {
  "use server";
  (await cookies()).delete(COOKIE);
  redirect("/results");
}

export default async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;

  if (!(await isAdmin())) {
    return (
      <div className="page" data-tone="3">
        <main className="read">
          <h1>Results</h1>
          {passwordReady() ? (
            <form action={login} className="login">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" required />
              {sp.wrong && <p className="error" role="alert">That password is not right.</p>}
              <button className="main">Open results</button>
            </form>
          ) : (
            <p className="lead">Set RESULTS_PASSWORD to at least 12 characters, then redeploy.</p>
          )}
        </main>
      </div>
    );
  }

  const role = isRole(sp.role) ? sp.role : "student";
  const [counts, rows] = await Promise.all([countByRole(), listResponses(role)]);
  const survey = SURVEYS[role];
  const sources = new Map<string, number>();
  for (const r of rows) sources.set(r.source ?? "no tag", (sources.get(r.source ?? "no tag") ?? 0) + 1);

  return (
    <div className="page results" data-tone="3">
      <header>
        <nav className="lang" aria-label="Survey">
          {ROLES.map((r) => (
            <Link key={r} href={`/results?role=${r}`} aria-current={r === role ? "page" : undefined}>
              {SURVEYS[r].role} ({counts[r] ?? 0})
            </Link>
          ))}
        </nav>
        <form action={logout}>
          <button className="listen">Log out</button>
        </form>
      </header>
      <main className="read">
        <h1>
          {rows.length} {role} {rows.length === 1 ? "response" : "responses"}
        </h1>
        <p>
          {[...sources].map(([k, n]) => `${k}: ${n}`).join(", ") || "Share the survey link to get started."}{" "}
          {rows.length > 0 && <a href={`/results/export?role=${role}`}>Download CSV</a>}
        </p>
        {rows.length > 0 &&
          allQuestions(survey).map((q) => {
            const answered = rows.filter((r) => r.answers[q.id] !== undefined);
            const n = answered.length;
            const others = rows.map((r) => r.answers[`${q.id}_other`]).filter((x): x is string => typeof x === "string");
            const counted = possibleOptions(survey, q)
              .map((x) => ({
                ...x,
                n: answered.filter((r) => {
                  const a = r.answers[q.id];
                  return Array.isArray(a) ? a.includes(x.id) : a === x.id;
                }).length,
              }))
              .filter((x) => !x.ends && (q.kind !== "pick" || x.n > 0))
              .sort((a, b) => (q.kind === "one" ? 0 : b.n - a.n));
            return (
              <section key={q.id}>
                <h2>{q.t.en}</h2>
                <p className="small">
                  {n} answered{q.kind === "many" ? ", could pick more than one" : ""}
                </p>
                {q.kind === "text" ? (
                  <ul className="quotes">
                    {answered.map((r) => (
                      <li key={r.id}>{r.answers[q.id]}</li>
                    ))}
                  </ul>
                ) : (
                  <table>
                    <tbody>
                      {counted.map((x) => (
                        <tr key={x.id}>
                          <th scope="row">{x.t.en}</th>
                          <td className="bar">
                            <span style={{ width: `${n ? (x.n / n) * 100 : 0}%` }} />
                          </td>
                          <td className="num">
                            {x.n} ({n ? Math.round((x.n / n) * 100) : 0}%)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {others.length > 0 && (
                  <ul className="quotes">
                    {others.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
      </main>
    </div>
  );
}

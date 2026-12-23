import { Pool } from "pg";
import type { Answers, Role } from "./surveys";
import type { Submission } from "./validate";

const g = globalThis as unknown as { pool?: Pool };

function pool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  g.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 5000 });
  return g.pool;
}

export async function saveResponse(s: Submission) {
  // The browser makes the id, so pressing Send twice can't create two rows.
  await pool().query(
    `insert into responses (id, role, lang, consent, source, answers)
     values ($1, $2, $3, $4, $5, $6) on conflict (id) do nothing`,
    [s.id, s.role, s.lang, s.consent, s.source, JSON.stringify(s.answers)]
  );
}

export type Row = {
  id: string;
  role: Role;
  lang: string;
  consent: string;
  source: string | null;
  answers: Answers;
  created_on: string;
};

export async function listResponses(role: Role): Promise<Row[]> {
  const r = await pool().query<Row>(
    `select id, role, lang, consent, source, answers, created_on::text
     from responses where role = $1 order by created_on, id`,
    [role]
  );
  return r.rows;
}

export async function countByRole(): Promise<Record<string, number>> {
  const r = await pool().query<{ role: string; n: number }>(`select role, count(*)::int as n from responses group by role`);
  return Object.fromEntries(r.rows.map((x) => [x.role, x.n]));
}

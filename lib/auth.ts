import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "results_key";

const sign = (password: string) => createHmac("sha256", password).update("survey-results-v1").digest("hex");
const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Refuses to unlock at all if the password is missing or short. */
const adminPassword = () => {
  const p = process.env.RESULTS_PASSWORD ?? "";
  return p.length >= 12 ? p : null;
};

export const passwordReady = () => adminPassword() !== null;

export function tokenFor(input: string): string | null {
  const p = adminPassword();
  return p && same(sign(input), sign(p)) ? sign(p) : null;
}

export async function isAdmin(): Promise<boolean> {
  const p = adminPassword();
  const c = (await cookies()).get(COOKIE)?.value;
  return !!p && !!c && same(c, sign(p));
}

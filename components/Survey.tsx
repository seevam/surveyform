"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CONSENT, ROLE_COPY, SITE, UI } from "@/lib/copy";
import { SURVEYS, isVisible, optionsFor, type Answers, type Question, type Role } from "@/lib/surveys";
import { LangSwitch, useLang } from "./Lang";
import { Quilt, TILE_COUNT, savePattern } from "./Quilt";

type Phase = "intro" | "ask" | "steps" | "sent" | "ended";
type Step = { key: string; chapter: number; q?: Question };
type Saved = {
  id: string;
  seed: number;
  phase: Phase;
  step: string;
  consent: "adult" | "guardian" | null;
  source: string | null;
  answers: Answers;
};

const MAX_TEXT = 500;
const fresh = (): Saved => ({
  id: crypto.randomUUID(),
  seed: Math.floor(Math.random() * 2 ** 31),
  phase: "intro",
  step: "",
  consent: null,
  source: new URLSearchParams(location.search).get("from"),
  answers: {},
});

export function Survey({ role }: { role: Role }) {
  const { lang, tr } = useLang();
  const survey = SURVEYS[role];
  const copy = ROLE_COPY[role];
  const store = `survey-${role}`;
  const [s, setS] = useState<Saved | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Kept in this tab only, so a refresh is safe but the next person to use
  // a shared phone doesn't see someone's answers.
  useEffect(() => {
    let start: Saved | null = null;
    try {
      start = JSON.parse(sessionStorage.getItem(store) ?? "null");
    } catch {}
    setS(start ?? fresh());
  }, [store]);
  useEffect(() => {
    if (!s) return;
    try {
      if (s.phase === "sent" || s.phase === "ended") sessionStorage.removeItem(store);
      else sessionStorage.setItem(store, JSON.stringify(s));
    } catch {}
  }, [s, store]);

  const answers = s?.answers;
  const steps = useMemo<Step[]>(() => {
    const out: Step[] = [];
    survey.chapters.forEach((c, i) => {
      if (i > 0 && role === "student") out.push({ key: `break-${i}`, chapter: i });
      for (const q of c.questions) if (isVisible(survey, q, answers ?? {})) out.push({ key: q.id, chapter: i, q });
    });
    out.push({ key: "send", chapter: survey.chapters.length - 1 });
    return out;
  }, [survey, role, answers]);

  const at = Math.max(0, steps.findIndex((x) => x.key === s?.step));
  const step = steps[at];
  const total = steps.filter((x) => x.q).length;
  const before = steps.slice(0, at).filter((x) => x.q).length;
  const filled = !s || s.phase === "intro" || s.phase === "ask" ? 0 : s.phase === "sent" ? TILE_COUNT : Math.round((before / total) * TILE_COUNT);

  const screen = s ? `${s.phase}:${s.phase === "steps" ? step.key : ""}` : "";
  const firstScreen = useRef(true);
  useEffect(() => {
    if (!screen) return;
    window.speechSynthesis?.cancel();
    if (firstScreen.current) {
      firstScreen.current = false;
      return;
    }
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [screen]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const patch = useCallback((p: Partial<Saved>) => setS((x) => (x ? { ...x, ...p } : x)), []);

  if (!s) return <div className="page" data-tone="0" aria-busy="true" />;

  const begin = (consent: "adult" | "guardian") => patch({ consent, phase: "steps", step: steps[0].key });
  const go = (d: 1 | -1) => {
    clearTimeout(timer.current);
    setError(false);
    if (d === -1 && at === 0) return patch({ phase: "intro" });
    patch({ step: steps[Math.min(at + d, steps.length - 1)].key });
  };

  const setAnswer = (id: string, value: string | string[]) => {
    const next = { ...s.answers };
    if (value.length) next[id] = value;
    else delete next[id];
    patch({ answers: next });
    return next;
  };

  const choose = (q: Question, id: string) => {
    const opts = optionsFor(survey, q, s.answers);
    const opt = opts.find((x) => x.id === id)!;
    if (q.kind === "many") {
      const now = Array.isArray(s.answers[q.id]) ? (s.answers[q.id] as string[]) : [];
      if (now.includes(id)) return void setAnswer(q.id, now.filter((x) => x !== id));
      if (opt.exclusive) return void setAnswer(q.id, [id]);
      const kept = now.filter((x) => !opts.find((y) => y.id === x)?.exclusive);
      if (q.max && kept.length >= q.max) return;
      return void setAnswer(q.id, [...kept, id]);
    }
    if (opt.ends) return patch({ phase: "ended" });
    setAnswer(q.id, id);
    if (opt.other) return;
    // Short pause so the choice is seen, then move on by itself
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setS((x) => {
        if (!x || x.step !== q.id) return x;
        const order: string[] = [];
        survey.chapters.forEach((c, i) => {
          if (i > 0 && role === "student") order.push(`break-${i}`);
          for (const y of c.questions) if (isVisible(survey, y, x.answers)) order.push(y.id);
        });
        order.push("send");
        return { ...x, step: order[order.indexOf(q.id) + 1] };
      });
    }, 380);
  };

  const send = async () => {
    setSending(true);
    setError(false);
    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: s.id, role, lang, consent: s.consent, source: s.source, answers: s.answers }),
      });
      if (!res.ok) throw new Error();
      patch({ phase: "sent", answers: {} });
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  };

  const share = async (path: string) => {
    const url = `${location.origin}${path}${path.includes("?") ? "&" : "?"}lang=${lang}`;
    try {
      if (navigator.share) return await navigator.share({ url, title: tr(UI.title) });
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {}
  };

  // A plain function, not a component, so the heading keeps focus between renders
  const title = (text: string) => (
    <h1 ref={heading} tabIndex={-1}>
      {text}
    </h1>
  );

  let body;
  if (s.phase === "intro") {
    body = (
      <>
        {title(tr(copy.title))}
        <ul className="points">
          {copy.points.map((p) => (
            <li key={p.en}>{tr(p)}</li>
          ))}
        </ul>
        {role === "student" && <h2>{tr(CONSENT.studentAsk)}</h2>}
        <div className="options">
          {role === "student" ? (
            <>
              <button type="button" className="option" onClick={() => begin("guardian")}>{tr(CONSENT.under)}</button>
              <button type="button" className="option" onClick={() => patch({ phase: "ask" })}>{tr(CONSENT.notYet)}</button>
              <button type="button" className="option" onClick={() => begin("adult")}>{tr(CONSENT.over)}</button>
            </>
          ) : (
            <button type="button" className="main" onClick={() => begin("adult")}>{tr(CONSENT.adultAgree)}</button>
          )}
        </div>
        <p className="small">
          {tr(UI.runBy)} <Link href="/about">{tr(UI.aboutLink)}</Link>
        </p>
      </>
    );
  } else if (s.phase === "ask") {
    body = (
      <>
        {title(tr(CONSENT.askTitle))}
        <p className="lead">{tr(CONSENT.askBody)}</p>
        <div className="row">
          <button type="button" className="main" onClick={() => share("/about")}>{tr(copied ? UI.copied : CONSENT.askShare)}</button>
          <a className="quiet" href="/about" target="_blank" rel="noreferrer">{tr(CONSENT.askOpen)}</a>
        </div>
        <div className="row">
          <button type="button" className="quiet" onClick={() => patch({ phase: "intro" })}>{tr(UI.back)}</button>
          <button type="button" className="quiet" onClick={() => begin("guardian")}>{tr(CONSENT.askYes)}</button>
        </div>
      </>
    );
  } else if (s.phase === "ended") {
    body = (
      <>
        {title(tr(UI.endTitle))}
        <p className="lead">{tr(UI.endBody)}</p>
        <div className="row">
          <button type="button" className="quiet" onClick={() => patch({ phase: "steps", step: "describes" })}>{tr(UI.endBack)}</button>
          <Link className="quiet" href="/">{tr(UI.home)}</Link>
        </div>
      </>
    );
  } else if (s.phase === "sent") {
    body = (
      <>
        {title(tr(UI.thanks))}
        <p className="lead">{tr(role === "student" ? UI.thanksBody : UI.thanksAdult)}</p>
        <div className="row">
          {role === "student" ? (
            <button type="button" className="main" onClick={() => {
              // The big pattern is hidden on phones, so take whichever is there
              const svg = art.current?.querySelector("svg");
              if (svg) void savePattern(svg);
            }}>{tr(UI.save)}</button>
          ) : (
            <button type="button" className="main" onClick={() => share("/s/student")}>{tr(copied ? UI.copied : UI.shareStudent)}</button>
          )}
        </div>
        <p>{tr(UI.notMedical)}</p>
        {role === "student" && <p>{tr(UI.help)}</p>}
        {SITE.contactEmail && (
          <p className="small">
            {tr(UI.contact)} <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
          </p>
        )}
      </>
    );
  } else if (step.key === "send") {
    const empty = Object.keys(s.answers).length === 0;
    body = (
      <>
        {title(tr(UI.sendTitle))}
        <p className="lead">{tr(UI.sendBody)}</p>
        {error && <p className="error" role="alert">{tr(UI.sendError)}</p>}
        <div className="row">
          <button type="button" className="quiet" onClick={() => go(-1)}>{tr(UI.back)}</button>
          <button type="button" className="main" disabled={sending || empty} onClick={send}>{tr(sending ? UI.sending : UI.send)}</button>
        </div>
      </>
    );
  } else if (!step.q) {
    body = (
      <>
        <p className="small">{tr(UI.partDone)}: {tr(survey.chapters[step.chapter - 1].title)}</p>
        {title(tr(UI.breathe))}
        <p className="lead">{tr(UI.upNext)}: {tr(survey.chapters[step.chapter].title)}</p>
        <div className="row">
          <button type="button" className="quiet" onClick={() => go(-1)}>{tr(UI.back)}</button>
          <button type="button" className="main" onClick={() => go(1)}>{tr(UI.keepGoing)}</button>
        </div>
      </>
    );
  } else {
    const q = step.q;
    const value = s.answers[q.id];
    const options = optionsFor(survey, q, s.answers);
    const has = (id: string) => (Array.isArray(value) ? value.includes(id) : value === id);
    const full = !!q.max && Array.isArray(value) && value.length >= q.max;
    const otherOn = options.some((x) => x.other && has(x.id));
    const answered = value !== undefined && (q.kind !== "pick" || options.some((x) => has(x.id)));
    body = (
      <>
        <div className="qtop">
          <p className="small">{before + 1} {tr(UI.of)} {total}</p>
          <Listen text={[tr(q.t), q.hint ? tr(q.hint) : "", ...options.map((x) => tr(x.t))].filter(Boolean).join(". ")} />
        </div>
        {title(tr(q.t))}
        {q.hint && <p className="hint">{tr(q.hint)}</p>}
        {q.kind === "text" ? (
          <textarea
            aria-label={tr(q.t)}
            placeholder={tr(UI.write)}
            rows={4}
            maxLength={MAX_TEXT}
            value={(value as string) ?? ""}
            onChange={(e) => setAnswer(q.id, e.target.value)}
          />
        ) : (
          <div className={options.length > 6 ? "options many" : "options"} role="group" aria-label={tr(q.t)}>
            {options.map((x) => (
              <button
                key={x.id}
                type="button"
                className={q.kind === "many" ? "option tick" : "option"}
                aria-pressed={has(x.id)}
                disabled={full && !has(x.id) && !x.exclusive}
                onClick={() => choose(q, x.id)}
              >
                {tr(x.t)}
              </button>
            ))}
          </div>
        )}
        {otherOn && (
          <input
            type="text"
            className="otherbox"
            aria-label={tr(UI.tellUs)}
            placeholder={tr(UI.tellUs)}
            maxLength={120}
            value={(s.answers[`${q.id}_other`] as string) ?? ""}
            onChange={(e) => setAnswer(`${q.id}_other`, e.target.value)}
          />
        )}
        <div className="row nav">
          <button type="button" className="quiet" onClick={() => go(-1)}>{tr(UI.back)}</button>
          <button type="button" className={answered ? "main" : "quiet"} onClick={() => go(1)}>{tr(answered ? UI.next : UI.skip)}</button>
        </div>
      </>
    );
  }

  const running = s.phase === "steps";
  return (
    <div className="page" data-tone={running ? step.chapter % 4 : s.phase === "sent" ? 3 : 0}>
      <header>
        <strong>{running ? tr(survey.chapters[step.chapter].title) : tr(copy.card)}</strong>
        <LangSwitch />
      </header>
      {running && <Quilt className="strip" seed={s.seed} filled={filled} cols={10} />}
      <div className="split">
        <main key={screen}>{body}</main>
        <aside ref={art} className={s.phase === "sent" ? "art show" : "art"}>
          <Quilt seed={s.seed} filled={filled} cols={4} />
        </aside>
      </div>
    </div>
  );
}

function Listen({ text }: { text: string }) {
  const { lang, tr } = useLang();
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    // Only offer the button if this device has a voice for the language
    const check = () => setReady(synth.getVoices().some((v) => v.lang.toLowerCase().startsWith(lang)));
    check();
    synth.addEventListener?.("voiceschanged", check);
    return () => {
      synth.removeEventListener?.("voiceschanged", check);
      synth.cancel();
    };
  }, [lang]);

  if (!ready) return null;
  return (
    <button
      type="button"
      className="listen"
      onClick={() => {
        const synth = window.speechSynthesis;
        synth.cancel();
        if (on) return setOn(false);
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang === "hi" ? "hi-IN" : "en-IN";
        u.rate = 0.95;
        u.onend = u.onerror = () => setOn(false);
        setOn(true);
        synth.speak(u);
      }}
    >
      {tr(on ? UI.stop : UI.listen)}
    </button>
  );
}

"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang, T } from "@/lib/surveys";

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>("en");

  useEffect(() => {
    try {
      // ?lang=hi in a shared link wins over the last choice on this device
      const asked = new URLSearchParams(location.search).get("lang") ?? localStorage.getItem("lang");
      if (asked === "hi" || asked === "en") set(asked);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    set(l);
    try {
      localStorage.setItem("lang", l);
    } catch {}
  };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export function useLang() {
  const { lang, setLang } = useContext(Ctx);
  return { lang, setLang, tr: (t: T) => t[lang] };
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang" role="group" aria-label="Language / भाषा">
      <button type="button" lang="en" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
        English
      </button>
      <button type="button" lang="hi" aria-pressed={lang === "hi"} onClick={() => setLang("hi")}>
        हिंदी
      </button>
    </div>
  );
}

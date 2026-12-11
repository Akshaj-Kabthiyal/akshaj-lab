"use client";

import { useEffect, useState } from "react";

/* "Hello" in a handful of languages. Decorative; screen readers just get "Hello". */
const greetings = [
  { t: "नमस्ते", lang: "hi" },
  { t: "ನಮಸ್ಕಾರ", lang: "kn" },
  { t: "வணக்கம்", lang: "ta" },
  { t: "Hello", lang: "en" },
  { t: "Hola", lang: "es" },
  { t: "Bonjour", lang: "fr" },
  { t: "こんにちは", lang: "ja" },
  { t: "안녕하세요", lang: "ko" },
  { t: "Ciao", lang: "it" },
  { t: "Hallo", lang: "de" },
  { t: "Olá", lang: "pt" },
  { t: "Привет", lang: "ru" },
  { t: "مرحبا", lang: "ar" },
];

export function Greeting() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    const id = setInterval(() => {
      if (!reduce.matches) setI((n) => (n + 1) % greetings.length);
    }, 2200);
    return () => clearInterval(id);
  }, [i]);

  const g = greetings[i];
  return (
    <p className="text-2xl text-accent">
      <span className="sr-only">Hello</span>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={() => setI((n) => (n + 1) % greetings.length)}
        className="block h-[1.4em] cursor-pointer overflow-hidden text-left"
      >
        <span key={g.lang} lang={g.lang} className="inline-block animate-[greet-in_0.5s_cubic-bezier(0.16,1,0.3,1)]">
          {g.t}
        </span>
      </button>
    </p>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const STORAGE_KEY = "motivation_quote";

interface StoredQuote {
  text: string;
  author: string;
  fetchedAt: number;
}

const RUNNING_FALLBACKS: { text: string; author: string }[] = [
  { text: "The miracle isn't that I finished. The miracle is that I had the courage to start.", author: "John Bingham" },
  { text: "Run when you can, walk if you have to, crawl if you must; just never give up.", author: "Dean Karnazes" },
  { text: "Running is the greatest metaphor for life, because you get out of it what you put into it.", author: "Oprah Winfrey" },
  { text: "I run because if I didn't, I'd be sluggish and glum and spend too much time on the couch.", author: "Kristin Armstrong" },
  { text: "The real purpose of running isn't to win a race. It's to test the limits of the human heart.", author: "Bill Bowerman" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "There is magic in misery. Just ask any runner.", author: "Dean Karnazes" },
  { text: "Every morning in Africa, a gazelle wakes up. It knows it must outrun the fastest lion or it will be killed. Every morning in Africa, a lion wakes up. It knows it must run faster than the slowest gazelle, or it will starve. It doesn't matter whether you're the lion or a gazelle — when the sun comes up, you'd better be running.", author: "Christopher McDougall" },
  { text: "Your body will argue that there is no justifiable reason to continue. Your only recourse is to call on your spirit, which fortunately functions independently of logic.", author: "Tim Noakes" },
  { text: "If you want to become the best runner you can be, start now. Don't spend the rest of your life wondering if you can do it.", author: "Bart Yasso" },
  { text: "Somebody may beat me, but they are going to have to bleed to do it.", author: "Steve Prefontaine" },
  { text: "There's not one body type that equals success. Accept the body you have and be the best you can be with it.", author: "Mary Decker Slaney" },
];

function getFallbackQuote(): { text: string; author: string } {
  const idx = Math.floor(Date.now() / TWO_HOURS_MS) % RUNNING_FALLBACKS.length;
  return RUNNING_FALLBACKS[idx];
}

function readStored(): StoredQuote | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredQuote;
  } catch {
    return null;
  }
}

function writeStored(q: StoredQuote) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(q));
  } catch { /* quota errors are non-critical */ }
}

export default function MotivationPage() {
  const [quote, setQuote] = useState<{ text: string; author: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [nextRefresh, setNextRefresh] = useState<number>(0);

  const fetchQuote = useCallback(async (force = false) => {
    const stored = readStored();
    const now = Date.now();

    if (!force && stored && now - stored.fetchedAt < TWO_HOURS_MS) {
      setQuote({ text: stored.text, author: stored.author });
      setNextRefresh(stored.fetchedAt + TWO_HOURS_MS);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/quote");
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      if (!data.text) throw new Error("Empty quote");
      const entry: StoredQuote = { text: data.text, author: data.author, fetchedAt: now };
      writeStored(entry);
      setQuote({ text: data.text, author: data.author });
      setNextRefresh(now + TWO_HOURS_MS);
    } catch {
      const fb = getFallbackQuote();
      setQuote(fb);
      setNextRefresh(now + TWO_HOURS_MS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  useEffect(() => {
    if (nextRefresh <= 0) return;
    const delay = Math.max(nextRefresh - Date.now(), 1000);
    const timer = setTimeout(() => fetchQuote(true), delay);
    return () => clearTimeout(timer);
  }, [nextRefresh, fetchQuote]);

  const timeLeft = useTimeUntil(nextRefresh);

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <header className="mb-8">
        <h1 className="text-whoop-muted text-xs font-semibold uppercase tracking-widest">
          Motivation
        </h1>
        <p className="mt-1 text-2xl font-bold tracking-tight text-white">
          Stay inspired
        </p>
        <p className="mt-0.5 text-sm text-whoop-muted">
          A new quote every two hours to keep you moving
        </p>
      </header>

      <div className="rounded-2xl border border-whoop-border bg-whoop-card p-8 shadow-xl">
        {loading && !quote ? (
          <div className="flex flex-col items-center justify-center gap-4 py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-whoop-border border-t-whoop-green" />
            <p className="text-whoop-muted text-sm">Fetching inspiration…</p>
          </div>
        ) : quote ? (
          <>
            <span className="mb-4 block text-4xl text-whoop-green" aria-hidden>
              &#8220;
            </span>
            <blockquote className="text-lg leading-relaxed text-zinc-200">
              {quote.text}
            </blockquote>
            <p className="mt-4 text-sm font-medium text-whoop-muted">
              — {quote.author}
            </p>
          </>
        ) : null}
      </div>

      {timeLeft && (
        <div className="mt-6 rounded-2xl border border-whoop-border bg-whoop-surface/50 p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
                Next quote in
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums text-white">
                {timeLeft}
              </p>
            </div>
            <button
              onClick={() => fetchQuote(true)}
              className="rounded-xl border border-whoop-border bg-whoop-card px-4 py-2 text-sm font-medium text-whoop-green transition-colors hover:bg-whoop-surface"
            >
              New quote
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-whoop-border bg-whoop-surface/50 p-5 shadow-lg">
        <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
          Fuel your run
        </p>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          Every step counts. Whether it&apos;s a 5K or a half marathon, progress
          is progress. Lace up your shoes and keep moving forward.
        </p>
      </div>
    </div>
  );
}

function useTimeUntil(target: number): string | null {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (target <= 0) return null;
  const diff = Math.max(0, target - now);
  if (diff <= 0) return "0:00:00";
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

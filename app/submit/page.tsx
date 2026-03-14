"use client";

import { useState } from "react";
import Link from "next/link";
import type { SensoryPassport, SensoryLevel } from "@/lib/types";

const levelClass: Record<SensoryLevel, string> = {
  LOW: "sensory-low",
  MEDIUM: "sensory-medium",
  HIGH: "sensory-high",
  EXTREME: "sensory-extreme",
};

type GeneratedResult = {
  id: string;
  title: string;
  venue: string;
  date: string;
  passport: SensoryPassport;
};

export default function SubmitPage() {
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedResult | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setContent((prev) => prev + (reader.result as string));
    reader.readAsText(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !venue.trim() || !content.trim()) {
      setError("Please fill in title, venue, and script or description.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate-passport", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          venue: venue.trim(),
          content: content.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate passport");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const categories = result
    ? ([
        { key: "sound", label: "Sound", ...result.passport.sound },
        { key: "light", label: "Light", ...result.passport.light },
        { key: "touch", label: "Touch", ...result.passport.touch },
        { key: "content", label: "Content", ...result.passport.content },
        { key: "space", label: "Space", ...result.passport.space },
        { key: "timing", label: "Timing", ...result.passport.timing },
      ] as const)
    : [];

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-10">
      <div className="mx-auto max-w-2xl px-4">
        <h1 className="text-2xl font-semibold text-[#1C1917]">
          Submit your show
        </h1>
        <p className="mt-2 text-[#57534e]">
          Add your event title and venue, then upload a script or paste an event description. We&apos;ll generate a sensory passport.
        </p>

        {!result ? (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-[#1C1917]">
                Show title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e5e2dd] bg-white px-4 py-3 text-[#1C1917] focus:border-[#1C1917] focus:outline-none focus:ring-1 focus:ring-[#1C1917]"
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="venue" className="block text-sm font-medium text-[#1C1917]">
                Venue name
              </label>
              <input
                id="venue"
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#e5e2dd] bg-white px-4 py-3 text-[#1C1917] focus:border-[#1C1917] focus:outline-none focus:ring-1 focus:ring-[#1C1917]"
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1C1917]">
                Script or event description
              </label>
              <p className="mt-1 text-xs text-[#78716c]">
                Upload a file or paste text below. You can also paste content from an event URL.
              </p>
              <input
                type="file"
                accept=".txt,.md"
                onChange={handleFileChange}
                className="mt-2 text-sm text-[#57534e] file:mr-2 file:rounded file:border-0 file:bg-[#1C1917] file:px-3 file:py-1.5 file:text-[#FAF8F5]"
                disabled={loading}
              />
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste script or event description here…"
                className="mt-2 w-full rounded-lg border border-[#e5e2dd] bg-white px-4 py-3 text-[#1C1917] placeholder:text-[#78716c] focus:border-[#1C1917] focus:outline-none focus:ring-1 focus:ring-[#1C1917]"
                rows={8}
                disabled={loading}
              />
            </div>
            {error && (
              <p className="text-sm text-[#8b2635]">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1C1917] px-4 py-3 text-sm font-medium text-[#FAF8F5] hover:bg-[#2d2a26] disabled:opacity-50"
            >
              {loading ? "Generating passport…" : "Generate passport"}
            </button>
          </form>
        ) : (
          <div className="mt-8">
            <div className="overflow-hidden rounded-lg border-2 border-[#1C1917] bg-white shadow-lg">
              <div className="border-b-2 border-[#1C1917] bg-[#1C1917] px-6 py-5 text-center">
                <p className="text-xs uppercase tracking-widest text-[#e5e2dd]">
                  Your sensory passport
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  {result.title}
                </h2>
                <p className="mt-1 text-sm text-[#a8a29e]">
                  {result.venue} · {result.date}
                </p>
              </div>
              <div className="px-6 py-6">
                {categories.map(({ key, label, level, description }) => (
                  <div
                    key={key}
                    className="border-b border-[#e5e2dd] py-4 last:border-0"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm font-medium text-[#1C1917]">
                        {label}
                      </span>
                      <span
                        className={`rounded px-2 py-1 text-xs font-semibold ${levelClass[level]}`}
                      >
                        {level}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#57534e]">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-[#e5e2dd] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#1C1917]">
                Shareable link
              </h3>
              <p className="mt-2 text-sm text-[#57534e]">
                Your event is now on Threshold. Share this link with your audience:
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <code className="rounded bg-[#f5f5f4] px-2 py-1 text-sm text-[#1C1917]">
                  {typeof window !== "undefined"
                    ? `${window.location.origin}/passport/${result.id}`
                    : `/passport/${result.id}`}
                </code>
                <Link
                  href={`/passport/${result.id}`}
                  className="rounded-lg bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FAF8F5] hover:bg-[#2d2a26]"
                >
                  View passport →
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setResult(null);
                setTitle("");
                setVenue("");
                setContent("");
              }}
              className="mt-6 text-sm text-[#57534e] underline hover:text-[#1C1917]"
            >
              Create another passport
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

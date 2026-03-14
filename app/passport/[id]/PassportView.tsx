"use client";

import { useState } from "react";
import type { EventItem, VerdictType } from "@/lib/types";

const verdictStyles: Record<VerdictType, string> = {
  SUITABLE: "border-[#87a96b] bg-[#87a96b]/10 text-[#1C1917]",
  "WITH PREPARATION": "border-[#c9a227] bg-[#c9a227]/10 text-[#1C1917]",
  "NOT RECOMMENDED": "border-[#8b2635] bg-[#8b2635]/10 text-[#1C1917]",
};

export function PassportView({ event }: { event: EventItem }) {
  const [accessNeeds, setAccessNeeds] = useState("");
  const [loading, setLoading] = useState(false);
  const [verdict, setVerdict] = useState<{
    verdict: VerdictType;
    explanation: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!accessNeeds.trim()) return;
    setLoading(true);
    setError(null);
    setVerdict(null);
    try {
      const res = await fetch("/api/verdict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passport: event.passport,
          accessNeeds: accessNeeds.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setVerdict({ verdict: data.verdict, explanation: data.explanation });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-10">
      <h2 className="text-lg font-semibold text-[#1C1917]">
        Is this event right for me?
      </h2>
      <p className="mt-1 text-sm text-[#57534e]">
        Describe your access needs and we&apos;ll give you an honest verdict.
      </p>
      <form onSubmit={handleSubmit} className="mt-4">
        <textarea
          value={accessNeeds}
          onChange={(e) => setAccessNeeds(e.target.value)}
          placeholder="e.g. I'm autistic and hate sudden loud sounds"
          className="w-full rounded-lg border border-[#e5e2dd] bg-white px-4 py-3 text-[#1C1917] placeholder:text-[#78716c] focus:border-[#1C1917] focus:outline-none focus:ring-1 focus:ring-[#1C1917]"
          rows={3}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !accessNeeds.trim()}
          className="mt-3 rounded-lg bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FAF8F5] hover:bg-[#2d2a26] disabled:opacity-50"
        >
          {loading ? "Checking…" : "Get verdict"}
        </button>
      </form>
      {error && (
        <p className="mt-4 text-sm text-[#8b2635]">{error}</p>
      )}
      {verdict && (
        <div
          className={`mt-6 rounded-lg border-2 p-4 ${verdictStyles[verdict.verdict]}`}
        >
          <p className="font-semibold uppercase tracking-wide">
            {verdict.verdict}
          </p>
          <p className="mt-2 text-sm leading-relaxed">{verdict.explanation}</p>
        </div>
      )}
    </div>
  );
}

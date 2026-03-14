"use client";

import { useMemo, useState } from "react";
import { getAllEvents } from "@/lib/store";
import { EventCard } from "./components/EventCard";
import type { EventItem, SensoryLevel } from "@/lib/types";

const levelClass: Record<SensoryLevel, string> = {
  LOW: "sensory-low",
  MEDIUM: "sensory-medium",
  HIGH: "sensory-high",
  EXTREME: "sensory-extreme",
};

const eventTypes = ["all", "theatre", "music", "exhibition", "other"] as const;
const sensoryLevels: SensoryLevel[] = ["LOW", "MEDIUM", "HIGH", "EXTREME"];

function hasAnyLevel(event: EventItem, level: SensoryLevel): boolean {
  const p = event.passport;
  return (
    p.sound.level === level ||
    p.light.level === level ||
    p.content.level === level ||
    p.space.level === level
  );
}

export default function DiscoverPage() {
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("all");
  const [sensoryFilter, setSensoryFilter] = useState<SensoryLevel | "all">("all");
  const [accessibilityFilter, setAccessibilityFilter] = useState<string>("all");

  const events = useMemo(() => getAllEvents(), []);

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (eventTypeFilter !== "all" && e.eventType !== eventTypeFilter) return false;
      if (sensoryFilter !== "all" && !hasAnyLevel(e, sensoryFilter)) return false;
      if (
        accessibilityFilter !== "all" &&
        !e.accessibilityFeatures.some(
          (f) => f.toLowerCase().includes(accessibilityFilter.toLowerCase())
        )
      )
        return false;
      return true;
    });
  }, [events, eventTypeFilter, sensoryFilter, accessibilityFilter]);

  const accessibilityOptions = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) =>
      e.accessibilityFeatures.forEach((f) => set.add(f))
    );
    return Array.from(set);
  }, [events]);

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-2xl font-semibold text-[#1C1917]">
          Discover events with sensory passports
        </h1>
        <p className="mt-2 text-[#57534e]">
          Arts and cultural events across Scotland. Filter by sensory level, type, or accessibility.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-[#1C1917]">Event type:</span>
            {eventTypes.map((t) => (
              <button
                key={t}
                onClick={() => setEventTypeFilter(t)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  eventTypeFilter === t
                    ? "bg-[#1C1917] text-[#FAF8F5]"
                    : "bg-[#e5e2dd] text-[#1C1917] hover:bg-[#d4d0c9]"
                }`}
              >
                {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-[#1C1917]">Sensory level:</span>
            <button
              onClick={() => setSensoryFilter("all")}
              className={`rounded-full px-3 py-1.5 text-sm ${
                sensoryFilter === "all"
                  ? "bg-[#1C1917] text-[#FAF8F5]"
                  : "bg-[#e5e2dd] text-[#1C1917] hover:bg-[#d4d0c9]"
              }`}
            >
              All
            </button>
            {sensoryLevels.map((l) => (
              <button
                key={l}
                onClick={() => setSensoryFilter(l)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${levelClass[l]} ${
                  sensoryFilter === l ? "ring-2 ring-[#1C1917] ring-offset-2" : ""
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          {accessibilityOptions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-[#1C1917]">Accessibility:</span>
              <button
                onClick={() => setAccessibilityFilter("all")}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  accessibilityFilter === "all"
                    ? "bg-[#1C1917] text-[#FAF8F5]"
                    : "bg-[#e5e2dd] text-[#1C1917] hover:bg-[#d4d0c9]"
                }`}
              >
                All
              </button>
              {accessibilityOptions.slice(0, 5).map((f) => (
                <button
                  key={f}
                  onClick={() => setAccessibilityFilter(f)}
                  className={`rounded-full px-3 py-1.5 text-sm ${
                    accessibilityFilter === f
                      ? "bg-[#1C1917] text-[#FAF8F5]"
                      : "bg-[#e5e2dd] text-[#1C1917] hover:bg-[#d4d0c9]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="py-12 text-center text-[#57534e]">No events match your filters.</p>
        )}
      </div>
    </div>
  );
}

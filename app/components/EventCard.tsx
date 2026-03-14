import Link from "next/link";
import type { EventItem, SensoryLevel } from "@/lib/types";

const levelClass: Record<SensoryLevel, string> = {
  LOW: "sensory-low",
  MEDIUM: "sensory-medium",
  HIGH: "sensory-high",
  EXTREME: "sensory-extreme",
};

export function EventCard({ event }: { event: EventItem }) {
  const p = event.passport;
  return (
    <Link
      href={`/passport/${event.id}`}
      className="block rounded-lg border border-[#e5e2dd] bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <h2 className="text-lg font-semibold text-[#1C1917]">{event.title}</h2>
      <p className="mt-1 text-sm text-[#57534e]">{event.venue}</p>
      <p className="mt-0.5 text-sm text-[#57534e]">{event.date}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <span
          className={`rounded px-2 py-0.5 text-xs font-medium ${levelClass[p.sound.level]}`}
          title="Sound"
        >
          Sound: {p.sound.level}
        </span>
        <span
          className={`rounded px-2 py-0.5 text-xs font-medium ${levelClass[p.light.level]}`}
          title="Light"
        >
          Light: {p.light.level}
        </span>
        <span
          className={`rounded px-2 py-0.5 text-xs font-medium ${levelClass[p.content.level]}`}
          title="Content"
        >
          Content: {p.content.level}
        </span>
        <span
          className={`rounded px-2 py-0.5 text-xs font-medium ${levelClass[p.space.level]}`}
          title="Space"
        >
          Space: {p.space.level}
        </span>
      </div>
    </Link>
  );
}

import { notFound } from "next/navigation";
import { getEventById } from "@/lib/store";
import { PassportView } from "./PassportView";
import type { SensoryLevel } from "@/lib/types";

const levelClass: Record<SensoryLevel, string> = {
  LOW: "sensory-low",
  MEDIUM: "sensory-medium",
  HIGH: "sensory-high",
  EXTREME: "sensory-extreme",
};

export default async function PassportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = getEventById(id);
  if (!event) notFound();

  const categories = [
    { key: "sound", label: "Sound", ...event.passport.sound },
    { key: "light", label: "Light", ...event.passport.light },
    { key: "touch", label: "Touch", ...event.passport.touch },
    { key: "content", label: "Content", ...event.passport.content },
    { key: "space", label: "Space", ...event.passport.space },
    { key: "timing", label: "Timing", ...event.passport.timing },
  ] as const;

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-10">
      <div className="mx-auto max-w-2xl px-4">
        {/* Programme-style passport card */}
        <div className="overflow-hidden rounded-lg border-2 border-[#1C1917] bg-white shadow-lg">
          <div className="border-b-2 border-[#1C1917] bg-[#1C1917] px-6 py-5 text-center">
            <p className="text-xs uppercase tracking-widest text-[#e5e2dd]">
              Sensory passport
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-white">
              {event.title}
            </h1>
            <p className="mt-1 text-sm text-[#a8a29e]">
              {event.venue} · {event.date}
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

        <PassportView event={event} />
      </div>
    </div>
  );
}

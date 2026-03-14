import type { EventItem, SensoryPassport } from "./types";

const sampleEvents: EventItem[] = [
  {
    id: "the-crossing",
    title: "The Crossing",
    venue: "Traverse Theatre, Edinburgh",
    date: "15 April 2025",
    eventType: "theatre",
    accessibilityFeatures: ["Wheelchair access", "Relaxed performance available"],
    passport: {
      sound: {
        level: "HIGH",
        description:
          "Sudden gunshot sound at approximately 35 minutes, unannounced. Otherwise moderate dialogue and ambient sound.",
      },
      light: {
        level: "HIGH",
        description:
          "Strobe lighting at approximately 20 and 55 minutes. House lights dim for the duration.",
      },
      touch: {
        level: "LOW",
        description: "No audience participation or tactile elements.",
      },
      content: {
        level: "MEDIUM",
        description: "Themes of grief, immigration, and displacement. No graphic violence depicted.",
      },
      space: {
        level: "LOW",
        description:
          "Small studio space, 60 seats. Easy exit to foyer. Clear aisles.",
      },
      timing: {
        level: "LOW",
        description: "No interval. Running time approximately 75 minutes.",
      },
    },
  },
  {
    id: "still-life",
    title: "Still Life",
    venue: "Scottish Gallery, Edinburgh",
    date: "22 March – 18 May 2025",
    eventType: "exhibition",
    accessibilityFeatures: ["Step-free access", "Quiet hours available"],
    passport: {
      sound: {
        level: "LOW",
        description: "Quiet gallery environment. No amplified sound.",
      },
      light: {
        level: "LOW",
        description: "Natural gallery lighting. No flashing or strobe.",
      },
      touch: {
        level: "LOW",
        description: "Visual art only. No touching of works.",
      },
      content: {
        level: "LOW",
        description: "Themes of nature, solitude, and stillness. Calm imagery.",
      },
      space: {
        level: "LOW",
        description:
          "Sparse layout, very easy to move around. Few visitors at a time.",
      },
      timing: {
        level: "LOW",
        description: "No fixed timing. Visit at your own pace during opening hours.",
      },
    },
  },
  {
    id: "northern-soul",
    title: "Northern Soul",
    venue: "Queen's Hall, Edinburgh",
    date: "10 May 2025, 7:30pm",
    eventType: "music",
    accessibilityFeatures: ["Wheelchair spaces", "Hearing loop"],
    passport: {
      sound: {
        level: "HIGH",
        description: "Live band, sustained loud music. Ear defenders recommended for noise sensitivity.",
      },
      light: {
        level: "MEDIUM",
        description: "Stage lighting, some variation. No strobe.",
      },
      touch: {
        level: "LOW",
        description: "No audience participation. Seated or standing in own space.",
      },
      content: {
        level: "MEDIUM",
        description: "Nostalgia, joy, celebration. Occasional strong language in lyrics.",
      },
      space: {
        level: "MEDIUM",
        description:
          "Mixed standing and seated. Moderate crowd. Bar area can be busy.",
      },
      timing: {
        level: "MEDIUM",
        description: "Interval of approximately 20 minutes. Two sets.",
      },
    },
  },
];

// In-memory store: pre-loaded events + organiser-generated passports
const eventsMap = new Map<string, EventItem>();

function initStore() {
  sampleEvents.forEach((e) => eventsMap.set(e.id, e));
}
initStore();

export function getAllEvents(): EventItem[] {
  return Array.from(eventsMap.values());
}

export function getEventById(id: string): EventItem | undefined {
  return eventsMap.get(id);
}

export function saveEvent(event: EventItem): void {
  eventsMap.set(event.id, event);
}

export function savePassport(
  id: string,
  title: string,
  venue: string,
  date: string,
  passport: SensoryPassport
): EventItem {
  const event: EventItem = {
    id,
    title,
    venue,
    date,
    eventType: "other",
    accessibilityFeatures: [],
    passport,
  };
  eventsMap.set(id, event);
  return event;
}

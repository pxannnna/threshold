export type SensoryLevel = "LOW" | "MEDIUM" | "HIGH" | "EXTREME";

export interface SensoryCategory {
  level: SensoryLevel;
  description: string;
}

export interface SensoryPassport {
  sound: SensoryCategory;
  light: SensoryCategory;
  touch: SensoryCategory;
  content: SensoryCategory;
  space: SensoryCategory;
  timing: SensoryCategory;
}

export interface EventItem {
  id: string;
  title: string;
  venue: string;
  date: string;
  eventType: "theatre" | "music" | "exhibition" | "other";
  accessibilityFeatures: string[];
  passport: SensoryPassport;
}

export type VerdictType = "SUITABLE" | "WITH PREPARATION" | "NOT RECOMMENDED";

export interface AccessVerdict {
  verdict: VerdictType;
  explanation: string;
}

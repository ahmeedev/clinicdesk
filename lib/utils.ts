import { CURRENCY_PREFIX } from "./config";

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DAY_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_ABBR = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Local date as YYYY-MM-DD */
export function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

/** Abbreviated weekday ("Mon") for a YYYY-MM-DD date or Date */
export function dayAbbr(input: string | Date): string {
  const d = typeof input === "string" ? new Date(`${input}T00:00:00`) : input;
  return DAY_ABBR[d.getDay()];
}

/** "Tue, 8 Jul 2026" from an ISO datetime or YYYY-MM-DD date */
export function fmtDate(input: string): string {
  const d = input.length === 10 ? new Date(`${input}T00:00:00`) : new Date(input);
  if (isNaN(d.getTime())) return "—";
  return `${DAY_ABBR[d.getDay()]}, ${d.getDate()} ${MONTH_ABBR[d.getMonth()]} ${d.getFullYear()}`;
}

/** "10:24 AM" from an ISO datetime */
export function fmtTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ap}`;
}

/** "9:00 AM" from "09:00" */
export function fmtClock(hhmm: string): string {
  if (!hhmm) return "—";
  const [hs, ms] = hhmm.split(":");
  let h = Number(hs);
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${ms ?? "00"} ${ap}`;
}

export function fmtMoney(n: number): string {
  const value = Number.isFinite(n) ? n : 0;
  return `${CURRENCY_PREFIX} ${value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

/** Plain number formatting for receipts, always 2 decimals */
export function fmtAmount(n: number): string {
  const value = Number.isFinite(n) ? n : 0;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/** Days until a YYYY-MM-DD date (negative = past) */
export function daysUntil(dateStr: string): number {
  if (!dateStr) return Infinity;
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  const now = new Date(`${todayStr()}T00:00:00`).getTime();
  return Math.round((target - now) / 86_400_000);
}

import type { TokenStatus } from "@/lib/types";
import type { BadgeTone } from "@/components/ui";

export const TOKEN_STATUS_META: Record<TokenStatus, { label: string; tone: BadgeTone }> = {
  waiting: { label: "Waiting", tone: "amber" },
  "in-progress": { label: "In Consultation", tone: "blue" },
  completed: { label: "Completed", tone: "green" },
  cancelled: { label: "Cancelled", tone: "slate" },
};

export const TOKEN_STATUS_ORDER: TokenStatus[] = [
  "waiting",
  "in-progress",
  "completed",
  "cancelled",
];

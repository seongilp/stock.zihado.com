import type { ReactNode } from "react";

type Tone = "brand" | "warn" | "muted";

const TONES: Record<Tone, string> = {
  brand: "bg-soft text-brand",
  warn: "bg-[#FFF4E6] text-loss",
  muted: "bg-hair text-sub",
};

export function Badge({
  tone = "muted",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

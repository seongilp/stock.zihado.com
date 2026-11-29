import type { ReactNode } from "react";

interface SectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/** 제목 + 설명 + 카드 한 덩어리. */
export function Section({ title, description, children }: SectionProps) {
  return (
    <section className="mt-11">
      <h2 className="mb-1.5 text-[19px] font-bold tracking-[-0.01em]">
        {title}
      </h2>
      {description ? (
        <p className="mb-3.5 text-sm text-sub">{description}</p>
      ) : (
        <div className="mb-3.5" />
      )}
      {children}
    </section>
  );
}

export function Card({
  children,
  scroll = false,
}: {
  children: ReactNode;
  scroll?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-line bg-white p-4 sm:p-[18px] ${
        scroll ? "overflow-x-auto" : ""
      }`}
    >
      {children}
    </div>
  );
}

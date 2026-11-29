import type { ReactNode } from "react";

interface TileProps {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
}

export function Tile({ label, value, sub }: TileProps) {
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-white p-4">
      <small className="block text-[13px] text-sub">{label}</small>
      <strong className="my-1 block break-keep text-xl font-bold tracking-[-0.02em] tabular-nums sm:text-2xl">
        {value}
      </strong>
      {sub ? (
        <em className="block text-[13px] not-italic text-sub tabular-nums">
          {sub}
        </em>
      ) : null}
    </div>
  );
}

export function TileGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{children}</div>;
}

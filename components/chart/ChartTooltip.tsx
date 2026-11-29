import { formatEok, formatKrwSigned } from "@/lib/format";
import type { GapPoint } from "@/lib/types";

interface ChartTooltipProps {
  point: GapPoint;
  left: number;
}

export function ChartTooltip({ point, left }: ChartTooltipProps) {
  return (
    <div
      className="pointer-events-none absolute top-6 whitespace-nowrap rounded-xl border border-line bg-white px-3 py-2.5 text-[13px] tabular-nums shadow-[0_4px_16px_rgba(25,31,40,0.1)]"
      style={{ left }}
    >
      <b className="mb-1 block">{point.d}</b>
      <Row color="#E8590C" label="무거래" value={formatEok(point.n)} />
      <Row color="#3182F6" label="실제" value={formatEok(point.a)} />
      <div className="flex justify-between gap-4">
        <span>차이</span>
        <span>{formatKrwSigned(point.a - point.n)}</span>
      </div>
    </div>
  );
}

function Row({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span>
        <i
          className="mr-1.5 inline-block size-2 rounded-full"
          style={{ background: color }}
        />
        {label}
      </span>
      <span>{value}</span>
    </div>
  );
}

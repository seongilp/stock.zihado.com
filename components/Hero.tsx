import {
  formatKrw,
  formatKrwSigned,
  formatPercent,
  formatUsd,
} from "@/lib/format";
import type { Summary } from "@/lib/types";
import { Tile, TileGrid } from "./ui/Tile";

export function Hero({ summary, fx }: { summary: Summary; fx: number }) {
  const dayKrw = summary.dayUsd * fx + summary.dayKrw;
  const pnlKrw = summary.pnlUsd * fx + summary.pnlKrw;

  return (
    <section className="bg-gradient-to-b from-soft to-white">
      <div className="mx-auto max-w-[1040px] px-5 pb-2 pt-9">
        <p className="m-0 text-sm text-sub">총자산</p>
        <p className="mb-1 mt-1 break-keep text-[34px] font-bold leading-tight tracking-[-0.02em] tabular-nums sm:text-[44px]">
          {formatKrw(summary.total)}
        </p>
        <p className="m-0 text-sm text-sub tabular-nums">
          전일 대비 {formatKrwSigned(dayKrw)} · 환율 {fx.toLocaleString("ko-KR")}원
        </p>
        <div className="mt-6">
          <TileGrid>
            <Tile
              label="미국 주식"
              value={formatUsd(summary.usStockUsd, 0)}
              sub={`≈ ${formatKrw(summary.usStockUsd * fx)}`}
            />
            <Tile
              label="달러 현금"
              value={formatUsd(summary.usdCash, 0)}
              sub={`≈ ${formatKrw(summary.usdCash * fx)}`}
            />
            <Tile label="국내 주식" value={formatKrw(summary.krStock)} />
            <Tile
              label="평가손익"
              value={formatKrwSigned(pnlKrw)}
              sub={`수익률 ${formatPercent(summary.returnRate, true)}`}
            />
          </TileGrid>
        </div>
      </div>
    </section>
  );
}

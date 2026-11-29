import { formatEok, formatKrwSigned, formatPercent } from "@/lib/format";
import type { Dashboard } from "@/lib/types";
import { LineChart } from "./chart/LineChart";
import { Card, Section } from "./ui/Card";
import { Tile, TileGrid } from "./ui/Tile";

type Props = Pick<Dashboard, "year" | "yearStats" | "series">;

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-block h-[3px] w-3.5 rounded-sm"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}

export function ComparisonCard({ year, yearStats: s, series }: Props) {
  return (
    <Section title={`${year}년: 실제 계좌 vs 아무 거래도 안 했다면`}>
      <TileGrid>
        <Tile label="연초" value={formatEok(s.start)} sub={`${year - 1}-12-31 종가`} />
        <Tile
          label="실제"
          value={formatEok(s.actual)}
          sub={`${formatKrwSigned(s.actualPnl)} · ${formatPercent(s.actualPnl / s.start, true)}`}
        />
        <Tile
          label="아무 거래도 안 했다면"
          value={formatEok(s.noTrade)}
          sub={`${formatKrwSigned(s.noTradePnl)} · ${formatPercent(s.noTradePnl / s.start, true)}`}
        />
        <Tile
          label="매매가 만든 차이"
          value={formatKrwSigned(s.gap)}
          sub="실제 - 무거래"
        />
      </TileGrid>
      <div className="mt-3">
        <Card>
          <div className="mb-1.5 flex flex-wrap gap-x-[18px] gap-y-1 text-[13px]">
            <Legend color="#3182F6" label="실제" />
            <Legend color="#E8590C" label="아무 거래도 안 했다면" />
          </div>
          <LineChart data={series} year={year} maxGap={s.maxGap} />
          <p className="mb-0 mt-2 text-[13px] text-sub">
            연초 보유 주식 평가액에 누적 매매 손익을 더한 값입니다. 입출금은 제외했고 달러는 현재 환율로 고정 환산했습니다.
          </p>
        </Card>
      </div>
    </Section>
  );
}

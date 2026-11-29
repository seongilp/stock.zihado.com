import { formatKrwSigned } from "@/lib/format";
import type { SymbolPnl } from "@/lib/types";
import { Card, Section } from "./ui/Card";
import { NameCell } from "./ui/NameCell";

export function BySymbolCard({
  year,
  items,
}: {
  year: number;
  items: readonly SymbolPnl[];
}) {
  const max = Math.max(1, ...items.map((s) => Math.abs(s.pnl)));

  return (
    <Section title={`종목별 ${year}년 손익`}>
      <Card scroll>
        <table className="tbl min-w-[620px]">
          <thead>
            <tr>
              <th>종목</th>
              <th className="n">손익</th>
              <th aria-label="손익 크기" />
              <th className="n">무거래였다면</th>
            </tr>
          </thead>
          <tbody>
            {items.map((s) => (
              <tr key={s.symbol}>
                <td>
                  <NameCell
                    name={s.name}
                    symbol={s.symbol}
                    leveraged={s.leveraged}
                    held={s.held}
                  />
                </td>
                <td className="n">{formatKrwSigned(s.pnl)}</td>
                <td className="w-[28%] min-w-[120px]">
                  <div
                    className={`h-2.5 min-w-0.5 rounded-r ${
                      s.pnl < 0 ? "bg-loss" : "bg-gain"
                    }`}
                    style={{ width: `${(Math.abs(s.pnl) / max) * 100}%` }}
                  />
                </td>
                <td className="n">
                  {s.noTradePnl === 0 ? "-" : formatKrwSigned(s.noTradePnl)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Section>
  );
}

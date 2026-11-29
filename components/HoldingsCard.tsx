import {
  formatKrw,
  formatPercent,
  formatPrice,
  formatQty,
} from "@/lib/format";
import type { Holding } from "@/lib/types";
import { Card, Section } from "./ui/Card";
import { NameCell } from "./ui/NameCell";

export function HoldingsCard({ holdings }: { holdings: readonly Holding[] }) {
  return (
    <Section title="보유 종목">
      <Card scroll>
        <table className="tbl min-w-[860px]">
          <thead>
            <tr>
              <th>종목</th>
              <th className="n">수량</th>
              <th className="n">평단</th>
              <th className="n">현재가</th>
              <th className="n">평가액</th>
              <th className="n">수익률</th>
              <th className="n">전일</th>
              <th>비중</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => (
              <tr key={h.symbol}>
                <td>
                  <NameCell
                    name={h.name}
                    symbol={h.symbol}
                    leveraged={h.leveraged}
                  />
                </td>
                <td className="n">{formatQty(h.qty)}</td>
                <td className="n">{formatPrice(h.avg, h.currency)}</td>
                <td className="n">{formatPrice(h.price, h.currency)}</td>
                <td className="n">{formatKrw(h.valueKrw)}</td>
                <td className="n">{formatPercent(h.pnlRate, true)}</td>
                <td className="n">{formatPercent(h.dayRate, true)}</td>
                <td className="min-w-[130px]">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-[70px] shrink-0 overflow-hidden rounded bg-hair">
                      <div
                        className="h-full rounded-r bg-brand"
                        style={{ width: `${Math.min(100, h.weight * 100)}%` }}
                      />
                    </div>
                    <span className="tabular-nums">
                      {formatPercent(h.weight)}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Section>
  );
}

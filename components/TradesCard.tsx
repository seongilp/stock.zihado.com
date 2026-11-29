"use client";

import { useState } from "react";
import { formatAmount, formatPrice, formatQty } from "@/lib/format";
import type { Trade } from "@/lib/types";
import { Badge } from "./ui/Badge";
import { Card, Section } from "./ui/Card";

const PAGE = 20;

export function TradesCard({
  year,
  trades,
}: {
  year: number;
  trades: readonly Trade[];
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? trades : trades.slice(0, PAGE);

  return (
    <Section title={`${year}년 체결 내역`}>
      <Card scroll>
        <table className="tbl min-w-[640px]">
          <thead>
            <tr>
              <th>날짜</th>
              <th>종목</th>
              <th>구분</th>
              <th className="n">수량</th>
              <th className="n">체결가</th>
              <th className="n">금액</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((t, i) => (
              <tr key={`${t.d}-${t.symbol}-${i}`}>
                <td className="whitespace-nowrap tabular-nums">{t.d}</td>
                <td>
                  <span className="font-semibold">{t.name}</span>
                  <span className="block text-[13px] text-sub">{t.symbol}</span>
                </td>
                <td>
                  <Badge tone={t.side === "BUY" ? "brand" : "muted"}>
                    {t.side === "BUY" ? "매수" : "매도"}
                  </Badge>
                </td>
                <td className="n">{formatQty(t.qty)}</td>
                <td className="n">{formatPrice(t.price, t.currency)}</td>
                <td className="n">{formatAmount(t.amount, t.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!expanded && trades.length > PAGE ? (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-3 w-full cursor-pointer rounded-xl bg-hair py-3 text-sm font-semibold text-ink hover:bg-line"
          >
            더 보기 ({trades.length - PAGE}건)
          </button>
        ) : null}
      </Card>
    </Section>
  );
}

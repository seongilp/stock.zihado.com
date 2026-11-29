import { formatEok, formatKrwSigned, formatMonth } from "@/lib/format";
import type { MonthPoint } from "@/lib/types";
import { Card, Section } from "./ui/Card";

export function MonthlyCard({ monthly }: { monthly: readonly MonthPoint[] }) {
  return (
    <Section title="월말 기준">
      <Card scroll>
        <table className="tbl">
          <thead>
            <tr>
              <th>월</th>
              <th className="n">실제</th>
              <th className="n">무거래</th>
              <th className="n">차이</th>
            </tr>
          </thead>
          <tbody>
            {monthly.map((p, i) => (
              <tr key={p.m}>
                <td>{i === 0 ? "연초" : formatMonth(p.m)}</td>
                <td className="n">{formatEok(p.a)}</td>
                <td className="n">{formatEok(p.n)}</td>
                <td className="n">{formatKrwSigned(p.a - p.n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Section>
  );
}

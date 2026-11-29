import { CircleAlert, CircleCheck } from "lucide-react";
import type { Rule } from "@/lib/types";
import { Badge } from "./ui/Badge";
import { Card, Section } from "./ui/Card";

export function RulesCard({ rules }: { rules: readonly Rule[] }) {
  return (
    <Section
      title="규칙 점검"
      description="제안된 운용 규칙 대비 현재 상태입니다."
    >
      <Card>
        <ul className="m-0 list-none p-0">
          {rules.map((r) => (
            <li
              key={r.label}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-hair py-3 last:border-b-0"
            >
              <span className="min-w-0 flex-1 basis-[200px] font-semibold">
                {r.label}
              </span>
              <span className="text-sm text-sub tabular-nums">{r.value}</span>
              {r.ok ? (
                <Badge tone="brand">
                  <CircleCheck size={13} aria-hidden /> 지킴
                </Badge>
              ) : (
                <Badge tone="warn">
                  <CircleAlert size={13} aria-hidden /> 어김
                </Badge>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </Section>
  );
}

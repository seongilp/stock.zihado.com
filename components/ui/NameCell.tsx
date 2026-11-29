import { Badge } from "./Badge";

interface NameCellProps {
  name: string;
  symbol: string;
  leveraged: boolean;
  held?: boolean;
}

export function NameCell({ name, symbol, leveraged, held }: NameCellProps) {
  return (
    <div className="min-w-[96px]">
      <div className="flex flex-wrap items-center gap-1.5 font-semibold">
        <span>{name}</span>
        {leveraged ? <Badge tone="warn">레버리지</Badge> : null}
        {held ? <Badge tone="brand">보유 중</Badge> : null}
      </div>
      <span className="block text-[13px] font-normal text-sub">{symbol}</span>
    </div>
  );
}

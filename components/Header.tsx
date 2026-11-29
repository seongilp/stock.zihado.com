import { formatDateTime } from "@/lib/format";

interface HeaderProps {
  asOf: string;
  generatedAt: string;
}

export function Header({ asOf, generatedAt }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-hair bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1040px] items-center gap-2.5 px-5 py-3.5 font-semibold">
        <i className="inline-block size-[22px] shrink-0 rounded-[7px] bg-brand" />
        <span className="truncate">stock.zihado.com</span>
        <span className="ml-auto shrink-0 text-right text-xs font-normal leading-snug text-sub sm:text-[13px]">
          <span className="block sm:inline">기준 {asOf}</span>
          <span className="hidden sm:inline"> · </span>
          <span className="block sm:inline">
            갱신 {formatDateTime(generatedAt)}
          </span>
        </span>
      </div>
    </header>
  );
}

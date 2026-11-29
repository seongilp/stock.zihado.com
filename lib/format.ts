import type { Currency } from "./types";

const nf = (max = 0) =>
  new Intl.NumberFormat("ko-KR", { maximumFractionDigits: max });

const sign = (v: number) => (v < 0 ? "-" : "+");

/** 원화 금액을 "1억 8,923만원" / "8,923만원" / "5,300원" 로 표시한다. */
export function formatKrw(value: number): string {
  const abs = Math.abs(value);
  const prefix = value < 0 ? "-" : "";
  if (abs < 1e4) return `${prefix}${nf().format(Math.round(abs))}원`;
  const man = Math.round(abs / 1e4);
  const eok = Math.floor(man / 1e4);
  const rest = man % 1e4;
  if (eok === 0) return `${prefix}${nf().format(man)}만원`;
  if (rest === 0) return `${prefix}${eok}억원`;
  return `${prefix}${eok}억 ${nf().format(rest)}만원`;
}

/** 부호를 항상 붙인 원화 금액. 0은 부호 없이 표시한다. */
export function formatKrwSigned(value: number): string {
  if (Math.round(value) === 0) return "0원";
  return `${sign(value)}${formatKrw(Math.abs(value))}`;
}

/** 그래프 축·툴팁용 "2.44억". */
export function formatEok(value: number): string {
  return `${(value / 1e8).toFixed(2)}억`;
}

export function formatPercent(ratio: number, withSign = false): string {
  const text = `${Math.abs(ratio * 100).toFixed(1)}%`;
  if (!withSign) return `${ratio < 0 ? "-" : ""}${text}`;
  return `${sign(ratio)}${text}`;
}

export function formatUsd(value: number, digits = 2): string {
  const text = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(value));
  return `${value < 0 ? "-" : ""}$${text}`;
}

export function formatPrice(value: number, currency: Currency): string {
  return currency === "USD"
    ? formatUsd(value)
    : `${nf().format(Math.round(value))}원`;
}

export function formatQty(value: number): string {
  return nf(4).format(value);
}

/** 체결 금액: 달러는 소수 2자리, 원화는 정수. */
export function formatAmount(value: number, currency: Currency): string {
  return formatPrice(value, currency);
}

/** "2026-11-29T20:44+09:00" -> "2026-11-29 20:44" */
export function formatDateTime(iso: string): string {
  return iso.replace("T", " ").slice(0, 16);
}

/** "2026-10" -> "2026년 10월" 이 아니라 "10월" 로 표시한다. */
export function formatMonth(ym: string): string {
  return `${Number(ym.slice(5, 7))}월`;
}

export type Currency = "USD" | "KRW";

export interface Summary {
  total: number;
  usStockUsd: number;
  usdCash: number;
  krStock: number;
  krwCash: number;
  pnlUsd: number;
  pnlKrw: number;
  returnRate: number;
  dayUsd: number;
  dayKrw: number;
}

export interface GapPoint {
  d: string;
  a: number;
  n: number;
}

export interface YearStats {
  start: number;
  actual: number;
  noTrade: number;
  actualPnl: number;
  noTradePnl: number;
  gap: number;
  maxGap: GapPoint;
}

export interface Holding {
  symbol: string;
  name: string;
  currency: Currency;
  qty: number;
  avg: number;
  price: number;
  value: number;
  valueKrw: number;
  weight: number;
  pnl: number;
  pnlRate: number;
  dayRate: number;
  leveraged: boolean;
}

export interface Rule {
  label: string;
  value: string;
  ok: boolean;
}

export interface MonthPoint {
  m: string;
  a: number;
  n: number;
}

export interface SymbolPnl {
  symbol: string;
  name: string;
  pnl: number;
  noTradePnl: number;
  held: boolean;
  leveraged: boolean;
}

export interface Trade {
  d: string;
  symbol: string;
  name: string;
  side: "BUY" | "SELL";
  qty: number;
  price: number;
  amount: number;
  currency: Currency;
}

export interface Dashboard {
  generatedAt: string;
  asOf: string;
  year: number;
  fx: number;
  summary: Summary;
  yearStats: YearStats;
  holdings: Holding[];
  rules: Rule[];
  series: GapPoint[];
  monthly: MonthPoint[];
  bySymbol: SymbolPnl[];
  trades: Trade[];
}

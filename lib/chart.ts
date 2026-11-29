import type { GapPoint } from "./types";

export const CHART = {
  W: 960,
  H: 430,
  L: 52,
  R: 150,
  T: 28,
  B: 34,
  STEP: 0.5e8,
} as const;

export interface Scale {
  y0: number;
  y1: number;
  x: (i: number) => number;
  y: (v: number) => number;
  ticks: number[];
}

/** 데이터 범위에 맞춰 0.5억 간격으로 y축 범위를 잡는다. */
export function buildScale(data: readonly GapPoint[]): Scale {
  const { W, H, L, R, T, B, STEP } = CHART;
  const values = data.flatMap((p) => [p.a, p.n]);
  const y0 = Math.floor(Math.min(...values) / STEP) * STEP;
  const y1 = Math.ceil(Math.max(...values) / STEP) * STEP;
  const span = Math.max(1, data.length - 1);
  const ticks: number[] = [];
  for (let v = y0; v <= y1 + 1; v += STEP) ticks.push(v);
  return {
    y0,
    y1,
    ticks,
    x: (i) => L + ((W - L - R) * i) / span,
    y: (v) => T + (H - T - B) * (1 - (v - y0) / (y1 - y0)),
  };
}

export function linePath(
  data: readonly GapPoint[],
  key: "a" | "n",
  scale: Scale,
): string {
  return data
    .map(
      (p, i) =>
        `${i ? "L" : "M"}${scale.x(i).toFixed(1)} ${scale.y(p[key]).toFixed(1)}`,
    )
    .join("");
}

/** 각 달 첫 거래일의 인덱스와 월 번호. */
export function monthTicks(
  data: readonly GapPoint[],
  year: number,
): { index: number; month: number }[] {
  const out: { index: number; month: number }[] = [];
  let prev = "";
  data.forEach((p, i) => {
    const ym = p.d.slice(0, 7);
    if (ym !== prev && p.d >= String(year)) {
      prev = ym;
      out.push({ index: i, month: Number(ym.slice(5, 7)) });
    }
  });
  return out;
}

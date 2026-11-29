"use client";

import { useRef, useState } from "react";
import { CHART, buildScale, linePath, monthTicks } from "@/lib/chart";
import { formatEok, formatKrw } from "@/lib/format";
import type { GapPoint } from "@/lib/types";
import { ChartTooltip } from "./ChartTooltip";

const BRAND = "#3182F6";
const ALT = "#E8590C";
const { W, H, L, R, T, B } = CHART;

interface LineChartProps {
  data: readonly GapPoint[];
  year: number;
  maxGap: GapPoint;
}

export function LineChart({ data, year, maxGap }: LineChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [tipLeft, setTipLeft] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  const scale = buildScale(data);
  const last = data[data.length - 1];
  const xe = scale.x(data.length - 1);
  const gapIdx = Math.max(
    0,
    data.findIndex((p) => p.d >= maxGap.d),
  );
  const gapPoint = data[gapIdx];

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * W;
    const raw = Math.round(((sx - L) / (W - L - R)) * (data.length - 1));
    const i = Math.max(0, Math.min(data.length - 1, raw));
    const px = (scale.x(i) / W) * r.width;
    const tipW = tipRef.current?.offsetWidth ?? 170;
    setHover(i);
    setTipLeft(px + 14 + tipW > r.width ? Math.max(0, px - 14 - tipW) : px + 14);
  };

  const p = hover === null ? null : data[hover];

  return (
    <div className="overflow-x-auto">
      <div className="relative min-w-[680px]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${year}년 실제 계좌와 무거래 가정의 일별 평가액 선 그래프`}
          className="chart-svg block h-auto w-full"
        >
          {scale.ticks.map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={scale.y(v)} y2={scale.y(v)} stroke="#F2F4F6" />
              <text x={L - 8} y={scale.y(v) + 4} textAnchor="end">
                {(v / 1e8).toFixed(1)}억
              </text>
            </g>
          ))}
          {monthTicks(data, year).map(({ index, month }) => (
            <g key={month}>
              <line x1={scale.x(index)} x2={scale.x(index)} y1={H - B} y2={H - B + 5} stroke="#E5E8EB" />
              <text x={scale.x(index) + 3} y={H - B + 19}>
                {month}월
              </text>
            </g>
          ))}
          <path d={linePath(data, "n", scale)} fill="none" stroke={ALT} strokeWidth={2} strokeLinejoin="round" />
          <path d={linePath(data, "a", scale)} fill="none" stroke={BRAND} strokeWidth={2} strokeLinejoin="round" />

          <line
            x1={scale.x(gapIdx)}
            x2={scale.x(gapIdx)}
            y1={scale.y(gapPoint.n)}
            y2={scale.y(gapPoint.a)}
            stroke="#B0B8C1"
            strokeDasharray="3 3"
          />
          <circle cx={scale.x(gapIdx)} cy={scale.y(gapPoint.n)} r={4.5} fill={ALT} stroke="#fff" strokeWidth={2} />
          <circle cx={scale.x(gapIdx)} cy={scale.y(gapPoint.a)} r={4.5} fill={BRAND} stroke="#fff" strokeWidth={2} />
          <text x={scale.x(gapIdx)} y={scale.y(gapPoint.n) - 26} textAnchor="middle" className="ink">
            격차 최대 {formatKrw(Math.abs(gapPoint.n - gapPoint.a))}
          </text>
          <text x={scale.x(gapIdx)} y={scale.y(gapPoint.n) - 11} textAnchor="middle">
            {Number(gapPoint.d.slice(5, 7))}/{Number(gapPoint.d.slice(8, 10))}
          </text>

          {(
            [
              ["n", ALT, "무거래"],
              ["a", BRAND, "실제"],
            ] as const
          ).map(([k, c, t]) => (
            <g key={k}>
              <circle cx={xe} cy={scale.y(last[k])} r={4} fill={c} stroke="#fff" strokeWidth={2} />
              <text x={xe + 10} y={scale.y(last[k]) - 2} className="ink">
                {t}
              </text>
              <text x={xe + 10} y={scale.y(last[k]) + 14}>
                {formatEok(last[k])}
              </text>
            </g>
          ))}

          {hover !== null && p ? (
            <g pointerEvents="none">
              <line x1={scale.x(hover)} x2={scale.x(hover)} y1={T} y2={H - B} stroke="#B0B8C1" strokeDasharray="3 3" />
              <circle cx={scale.x(hover)} cy={scale.y(p.a)} r={4.5} fill={BRAND} stroke="#fff" strokeWidth={2} />
              <circle cx={scale.x(hover)} cy={scale.y(p.n)} r={4.5} fill={ALT} stroke="#fff" strokeWidth={2} />
            </g>
          ) : null}
          <rect
            x={L}
            y={T}
            width={W - L - R}
            height={H - T - B}
            fill="transparent"
            style={{ touchAction: "pan-y" }}
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
            onPointerCancel={() => setHover(null)}
          />
        </svg>
        <div ref={tipRef} className="contents">
          {p ? <ChartTooltip point={p} left={tipLeft} /> : null}
        </div>
      </div>
    </div>
  );
}

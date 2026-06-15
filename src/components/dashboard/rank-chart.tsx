"use client";

import { useId, useState } from "react";
import { formatDate } from "@/lib/utils";

interface RankChartProps {
  data: { date: string; position: number }[];
  height?: number;
}

export function RankChart({ data, height = 220 }: RankChartProps) {
  const gradientId = useId();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-slate-400">
        Pas encore de données de suivi.
      </div>
    );
  }

  const width = 600;
  const padding = { top: 16, right: 16, bottom: 28, left: 32 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const maxPosition = Math.max(...data.map((d) => d.position), 10);
  const minPosition = 1;

  const xStep = data.length > 1 ? innerWidth / (data.length - 1) : 0;

  const yForPosition = (position: number) => {
    const ratio = (position - minPosition) / (maxPosition - minPosition || 1);
    return padding.top + ratio * innerHeight;
  };

  const points = data.map((d, i) => ({
    x: padding.left + i * xStep,
    y: yForPosition(d.position),
    ...d,
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${(
    padding.top + innerHeight
  ).toFixed(2)} L ${points[0].x.toFixed(2)} ${(padding.top + innerHeight).toFixed(2)} Z`;

  const top5Y = yForPosition(5);

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Top 5 zone */}
        {top5Y >= padding.top && (
          <>
            <rect
              x={padding.left}
              y={padding.top}
              width={innerWidth}
              height={Math.max(0, top5Y - padding.top)}
              fill="#10b981"
              opacity={0.08}
            />
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={top5Y}
              y2={top5Y}
              stroke="#10b981"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
            <text x={width - padding.right} y={top5Y - 4} textAnchor="end" fontSize={10} fill="#10b981">
              Top 5
            </text>
          </>
        )}

        {/* Area + line */}
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path d={linePath} fill="none" stroke="#4f46e5" strokeWidth={2} />

        {/* Points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={hoverIndex === i ? 5 : 3}
            fill="#4f46e5"
            stroke="white"
            strokeWidth={1.5}
            onMouseEnter={() => setHoverIndex(i)}
            onMouseLeave={() => setHoverIndex(null)}
          />
        ))}

        {/* X axis labels (first, middle, last) */}
        {[0, Math.floor((points.length - 1) / 2), points.length - 1]
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .map((i) => (
            <text
              key={i}
              x={points[i].x}
              y={height - 8}
              textAnchor="middle"
              fontSize={10}
              fill="#94a3b8"
            >
              {formatDate(points[i].date)}
            </text>
          ))}

        {/* Y axis labels */}
        <text x={4} y={padding.top + 4} fontSize={10} fill="#94a3b8">
          #1
        </text>
        <text x={4} y={padding.top + innerHeight} fontSize={10} fill="#94a3b8">
          #{maxPosition}
        </text>
      </svg>

      {hoverIndex !== null && (
        <div className="pointer-events-none absolute -top-2 left-0 rounded-lg bg-slate-900 px-2 py-1 text-xs text-white shadow-lg"
          style={{
            left: `${(points[hoverIndex].x / width) * 100}%`,
            transform: "translate(-50%, -100%)",
          }}
        >
          {formatDate(points[hoverIndex].date)} — position #{points[hoverIndex].position}
        </div>
      )}
    </div>
  );
}

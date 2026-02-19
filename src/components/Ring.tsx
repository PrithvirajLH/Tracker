"use client";

type RingProps = {
  value: number; // 0–1
  size?: number;
  strokeWidth?: number;
  color?: string;
  label: string;
  sublabel?: string;
};

export function Ring({
  value,
  size = 72,
  strokeWidth = 6,
  color = "var(--whoop-green)",
  label,
  sublabel,
}: RingProps) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - Math.min(1, Math.max(0, value)));
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative inline-flex" style={{ width: size, height: size }}>
        <svg
          className="ring-progress"
          width={size}
          height={size}
          style={{ width: size, height: size }}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-whoop-border"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ stroke: color }}
          />
        </svg>
      </div>
      <span className="text-xs font-medium text-whoop-muted">{label}</span>
      {sublabel != null && (
        <span className="text-[10px] text-whoop-muted/80">{sublabel}</span>
      )}
    </div>
  );
}

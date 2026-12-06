import { FloatingTooltip, StatusLight } from '@umami/react-zen';
import type { ReactNode } from 'react';

export function ChartTooltip({
  title,
  color,
  value,
}: {
  title?: string;
  color?: string;
  value?: ReactNode;
}) {
  return (
    <FloatingTooltip style={{ backgroundColor: 'transparent', padding: 0 }}>
      <div className="chart-tooltip">
        {title && <span className="chart-tooltip-title">{title}</span>}
        <StatusLight color={color}>
          <span className="chart-tooltip-value">{value}</span>
        </StatusLight>
      </div>
    </FloatingTooltip>
  );
}

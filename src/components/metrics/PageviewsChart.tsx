import { useCallback, useMemo } from 'react';
import { BarChart, type BarChartProps } from '@/components/charts/BarChart';
import { useLocale, useMessages } from '@/components/hooks';
import { useThemeColors, verticalFill } from '@/lib/chart-colors';
import { renderDateLabels } from '@/lib/charts';
import { generateTimeSeries } from '@/lib/date';

export interface PageviewsChartProps extends BarChartProps {
  data: {
    pageviews: any[];
    sessions: any[];
    compare?: {
      pageviews: any[];
      sessions: any[];
    };
  };
  unit: string;
}

// Previous-period lines: smooth, without dots until hovered.
const compareLine = {
  borderWidth: 2,
  tension: 0.35,
  pointRadius: 0,
  pointHoverRadius: 4,
  pointHitRadius: 10,
};

export function PageviewsChart({ data, unit, minDate, maxDate, ...props }: PageviewsChartProps) {
  const { t, labels } = useMessages();
  const { locale, dateLocale } = useLocale();
  const { colors } = useThemeColors();

  const chartData: any = useMemo(() => {
    if (!data) return;

    return {
      __id: Date.now(),
      datasets: [
        {
          type: 'bar',
          label: t(labels.visitors),
          data: generateTimeSeries(data.sessions, minDate, maxDate, unit, dateLocale),
          borderWidth: 1,
          barPercentage: 0.9,
          categoryPercentage: 0.9,
          ...colors.chart.visitors,
          backgroundColor: verticalFill(colors.chart.visitors.backgroundColor),
          order: 3,
        },
        {
          type: 'bar',
          label: t(labels.views),
          data: generateTimeSeries(data.pageviews, minDate, maxDate, unit, dateLocale),
          barPercentage: 0.9,
          categoryPercentage: 0.9,
          borderWidth: 1,
          ...colors.chart.views,
          backgroundColor: verticalFill(colors.chart.views.backgroundColor),
          order: 4,
        },
        ...(data.compare
          ? [
              {
                type: 'line',
                label: `${t(labels.views)} (${t(labels.previous)})`,
                data: generateTimeSeries(
                  data.compare.pageviews,
                  minDate,
                  maxDate,
                  unit,
                  dateLocale,
                ),
                ...compareLine,
                ...colors.chart.compare.views,
                borderDash: [6, 4],
                order: 1,
              },
              {
                type: 'line',
                label: `${t(labels.visitors)} (${t(labels.previous)})`,
                data: generateTimeSeries(data.compare.sessions, minDate, maxDate, unit, dateLocale),
                ...compareLine,
                ...colors.chart.compare.visitors,
                order: 2,
              },
            ]
          : []),
      ],
    };
  }, [data, locale, colors]);

  const renderXLabel = useCallback(renderDateLabels(unit, locale), [unit, locale]);

  return (
    <BarChart
      {...props}
      chartData={chartData}
      unit={unit}
      minDate={minDate}
      maxDate={maxDate}
      renderXLabel={renderXLabel}
      height="400px"
    />
  );
}

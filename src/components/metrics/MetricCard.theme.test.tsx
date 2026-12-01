import { expect, test } from 'vitest';
import { render, screen } from '@/test/render';
import { MetricCard } from './MetricCard';
import { MetricsBar } from './MetricsBar';

const card = (label: string) => screen.getByText(label).closest('.dashboard-card');

test('a standalone card gets the dashboard card style', () => {
  render(<MetricCard label="Visitors" value={10} bordered />);

  expect(card('Visitors')).not.toBeNull();
});

test('a borderless card stays unstyled', () => {
  render(<MetricCard label="Visitors" value={10} bordered={false} />);

  expect(card('Visitors')).toBeNull();
});

test('a joined metrics bar is styled once, not per card', () => {
  const { container } = render(
    <MetricsBar>
      <MetricCard label="Visitors" value={10} />
      <MetricCard label="Views" value={20} />
    </MetricsBar>,
  );

  expect(container.querySelectorAll('.dashboard-card')).toHaveLength(1);
  expect(card('Visitors')).toBe(card('Views'));
});

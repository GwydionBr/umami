import { expect, test } from 'vitest';
import { render, screen } from '@/test/render';
import { LoadingPanel } from './LoadingPanel';

test('shows a skeleton placeholder while loading', () => {
  render(
    <LoadingPanel isLoading>
      <p>Content</p>
    </LoadingPanel>,
  );

  const skeleton = screen.getByRole('status', { name: 'Loading' });
  expect(skeleton).toHaveClass('loading-skeleton');
  expect(skeleton.querySelectorAll('span').length).toBeGreaterThan(0);
  expect(screen.queryByText('Content')).not.toBeInTheDocument();
});

test('keeps the spinner when one is asked for', () => {
  const { container } = render(
    <LoadingPanel isLoading loadingIcon="spinner">
      <p>Content</p>
    </LoadingPanel>,
  );

  expect(container.querySelector('.loading-skeleton')).toBeNull();
});

test('shows the content once loaded', () => {
  render(
    <LoadingPanel data={[1]}>
      <p>Content</p>
    </LoadingPanel>,
  );

  expect(screen.getByText('Content')).toBeInTheDocument();
  expect(screen.queryByRole('status', { name: 'Loading' })).toBeNull();
});

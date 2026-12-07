import { expect, test } from 'vitest';
import { render, screen } from '@/test/render';
import { NavMenu } from './NavMenu';

test('marks only the selected item as the current page', () => {
  render(
    <NavMenu
      selectedKey="users"
      items={[
        {
          label: 'Manage',
          items: [
            { id: 'users', label: 'Users', path: '/admin/users' },
            { id: 'teams', label: 'Teams', path: '/admin/teams' },
          ],
        },
      ]}
    />,
  );

  const current = screen.getByRole('link', { name: 'Users' });
  expect(current).toHaveAttribute('aria-current', 'page');
  expect(current.querySelector('.nav-item')).not.toBeNull();
  expect(screen.getByRole('link', { name: 'Teams' })).not.toHaveAttribute('aria-current');
});

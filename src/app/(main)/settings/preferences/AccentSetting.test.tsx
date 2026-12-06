import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { palettes, restoreAccent, saveAccent, saveCardStyle } from '@/lib/accent';
import { render, screen } from '@/test/render';
import deDE from '../../../../../public/intl/messages/de-DE.json';
import frFR from '../../../../../public/intl/messages/fr-FR.json';
import { AccentSetting } from './AccentSetting';

const root = document.documentElement;
const accent = () => root.style.getPropertyValue('--dashboard-accent');
const stored = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null');
const pressed = (name: string | RegExp) =>
  screen.getByRole('button', { name }).getAttribute('aria-pressed');

beforeEach(() => {
  localStorage.clear();
  restoreAccent();
});

afterEach(() => {
  localStorage.clear();
  restoreAccent();
});

test('marks the default palette and card style when nothing is saved', () => {
  render(<AccentSetting />);

  expect(pressed('Atlantic')).toBe('true');
  for (const palette of palettes.slice(1)) {
    expect(pressed(palette.name)).toBe('false');
  }
  expect(pressed('Gradient')).toBe('true');
  expect(screen.getByLabelText('Accent color')).toHaveValue(palettes[0].color);
});

test('shows the saved palette and card style when it opens', () => {
  saveAccent(palettes[4].color);
  saveCardStyle('paper');
  render(<AccentSetting />);

  expect(pressed(palettes[4].name)).toBe('true');
  expect(pressed('Atlantic')).toBe('false');
  expect(pressed('Paper')).toBe('true');
});

test('choosing a palette applies and saves it', async () => {
  const { user } = render(<AccentSetting />);
  const studio = palettes[2];

  await user.click(screen.getByRole('button', { name: 'Studio' }));

  expect(pressed('Studio')).toBe('true');
  expect(pressed('Atlantic')).toBe('false');
  expect(accent()).toBe(studio.color);
  expect(root.style.getPropertyValue('--dashboard-secondary')).toBe(studio.secondary);
  expect(stored('umami-accent-color')).toBe(studio.color);
  expect(screen.getByLabelText('Accent color')).toHaveValue(studio.color);
});

test('a custom colour clears the palette selection', () => {
  render(<AccentSetting />);

  fireEvent.input(screen.getByLabelText('Accent color'), { target: { value: '#ba3444' } });

  expect(accent()).toBe('#ba3444');
  expect(stored('umami-accent-color')).toBe('#ba3444');
  for (const palette of palettes) {
    expect(pressed(palette.name)).toBe('false');
  }
});

test('choosing a card style applies and saves it', async () => {
  const { user } = render(<AccentSetting />);

  await user.click(screen.getByRole('button', { name: 'Outline' }));

  expect(pressed('Outline')).toBe('true');
  expect(pressed('Gradient')).toBe('false');
  expect(root.dataset.cardStyle).toBe('outline');
  expect(stored('umami-card-style')).toBe('outline');
});

test('reset returns to the default look and forgets the saved choice', async () => {
  saveAccent(palettes[3].color);
  saveCardStyle('outline');
  const { user } = render(<AccentSetting />);

  await user.click(screen.getByRole('button', { name: 'Reset' }));

  expect(pressed('Atlantic')).toBe('true');
  expect(pressed('Gradient')).toBe('true');
  expect(accent()).toBe('');
  expect(root.dataset.cardStyle).toBe('gradient');
  expect(localStorage.getItem('umami-accent-color')).toBeNull();
  expect(stored('umami-card-style')).toBe('gradient');
});

test('renders the preview as a dashboard card', () => {
  render(<AccentSetting />);

  expect(screen.getByText('Card preview').closest('.dashboard-card')).not.toBeNull();
});

test('uses German labels', () => {
  render(<AccentSetting />, { locale: 'de-DE', messages: deDE });

  expect(screen.getByText('Farbpalette')).toBeInTheDocument();
  expect(screen.getByLabelText('Akzentfarbe')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Kontur' })).toBeInTheDocument();
});

test('falls back to English labels for languages without translations', () => {
  render(<AccentSetting />, { locale: 'fr-FR', messages: frFR });

  expect(screen.getByText('Color palette')).toBeInTheDocument();
  expect(screen.getByLabelText('Accent color')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Paper' })).toBeInTheDocument();
});

test('starts on the slate grey tone', () => {
  render(<AccentSetting />);

  expect(pressed('Slate')).toBe('true');
  for (const name of ['Gray', 'Zinc', 'Neutral', 'Stone']) {
    expect(pressed(name)).toBe('false');
  }
});

test('choosing a grey tone applies and saves it', async () => {
  const { user } = render(<AccentSetting />);

  await user.click(screen.getByRole('button', { name: 'Stone' }));

  expect(pressed('Stone')).toBe('true');
  expect(pressed('Slate')).toBe('false');
  expect(root.dataset.palette).toBe('stone');
  expect(localStorage.getItem('zen.palette')).toBe('stone');
});

test('each grey tone swatch shows its own greys', () => {
  render(<AccentSetting />);

  const swatch = screen.getByRole('button', { name: 'Zinc' }).querySelector('[data-palette]');
  expect(swatch).toHaveAttribute('data-palette', 'zinc');
});

test('reset also returns to the slate grey tone', async () => {
  const { user } = render(<AccentSetting />);
  await user.click(screen.getByRole('button', { name: 'Neutral' }));

  await user.click(screen.getByRole('button', { name: 'Reset' }));

  expect(pressed('Slate')).toBe('true');
  expect(root.dataset.palette).toBe('slate');
});

test('uses German grey tone labels', () => {
  render(<AccentSetting />, { locale: 'de-DE', messages: deDE });

  expect(screen.getByText('Grauton')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Stein' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Schiefer' })).toBeInTheDocument();
});

test('offers the glass card style', async () => {
  const { user } = render(<AccentSetting />);

  await user.click(screen.getByRole('button', { name: 'Glass' }));

  expect(pressed('Glass')).toBe('true');
  expect(root.dataset.cardStyle).toBe('glass');
  expect(stored('umami-card-style')).toBe('glass');
});

test('starts with automatic corners, leaving the radius to the card style', () => {
  render(<AccentSetting />);

  expect(pressed('Auto')).toBe('true');
  expect(root.dataset.cardRadius).toBeUndefined();
});

test('choosing corners applies and saves them', async () => {
  const { user } = render(<AccentSetting />);

  await user.click(screen.getByRole('button', { name: 'Round' }));

  expect(pressed('Round')).toBe('true');
  expect(pressed('Auto')).toBe('false');
  expect(root.dataset.cardRadius).toBe('round');
  expect(stored('umami-card-radius')).toBe('round');
});

test('restores saved corners and shows them when it opens', () => {
  localStorage.setItem('umami-card-radius', JSON.stringify('sharp'));
  restoreAccent();
  render(<AccentSetting />);

  expect(root.dataset.cardRadius).toBe('sharp');
  expect(pressed('Sharp')).toBe('true');
});

test('ignores an unknown saved radius', () => {
  localStorage.setItem('umami-card-radius', JSON.stringify('blob'));
  restoreAccent();

  expect(root.dataset.cardRadius).toBeUndefined();
});

test('reset returns to automatic corners', async () => {
  const { user } = render(<AccentSetting />);
  await user.click(screen.getByRole('button', { name: 'Soft' }));

  await user.click(screen.getByRole('button', { name: 'Reset' }));

  expect(pressed('Auto')).toBe('true');
  expect(root.dataset.cardRadius).toBeUndefined();
  expect(localStorage.getItem('umami-card-radius')).toBeNull();
});

test('uses German labels for corners and glass', () => {
  render(<AccentSetting />, { locale: 'de-DE', messages: deDE });

  expect(screen.getByText('Ecken')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Rund' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Glas' })).toBeInTheDocument();
});

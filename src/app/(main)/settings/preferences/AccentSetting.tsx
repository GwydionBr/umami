import { Button, Column, Row, useTheme } from '@umami/react-zen';
import { useEffect, useState } from 'react';
import { useMessages } from '@/components/hooks';
import {
  applyPreset,
  type CardRadius,
  type CardStyle,
  cardRadii,
  cardStyles,
  type Density,
  defaultGreyTone,
  densities,
  type Font,
  findPreset,
  fonts,
  type GreyTone,
  getCardRadius,
  getDensity,
  getFont,
  getMotion,
  greyTones,
  type MotionMode,
  motionModes,
  type Preset,
  palettes,
  presets,
  saveAccent,
  saveCardRadius,
  saveCardStyle,
  saveDensity,
  saveFont,
  saveGreyTone,
  saveMotion,
} from '@/lib/accent';
import styles from './AccentSetting.module.css';

const greyToneNames: Record<GreyTone, string> = {
  slate: 'Slate',
  gray: 'Gray',
  zinc: 'Zinc',
  neutral: 'Neutral',
  stone: 'Stone',
};

const fontOptions: Record<Font, { name: string; family: string }> = {
  inter: { name: 'Inter', family: 'var(--font-inter)' },
  geist: { name: 'Geist', family: 'var(--font-geist)' },
  manrope: { name: 'Manrope', family: 'var(--font-manrope)' },
  system: { name: 'System', family: 'system-ui' },
};

export function AccentSetting() {
  const { t, labels } = useMessages();
  const [color, setColor] = useState('');
  const [style, setStyle] = useState<CardStyle>('gradient');
  const [radius, setRadius] = useState<CardRadius>('auto');
  const [motion, setMotion] = useState<MotionMode>('auto');
  const [density, setDensity] = useState<Density>('comfortable');
  const [font, setFont] = useState<Font>('inter');
  const greyTone = useTheme(state => state.palette);
  useEffect(() => {
    const root = document.documentElement;
    setColor(root.style.getPropertyValue('--dashboard-accent'));
    setStyle(cardStyles.find(option => option === root.dataset.cardStyle) ?? 'gradient');
    setRadius(getCardRadius());
    setMotion(getMotion());
    setDensity(getDensity());
    setFont(getFont());
  }, []);
  const label = (key: string, fallback: string) =>
    t.has(`label.${key}`) ? t(`label.${key}`) : fallback;
  function changeColor(value: string) {
    saveAccent(value);
    setColor(value);
  }
  function changeStyle(value: CardStyle) {
    saveCardStyle(value);
    setStyle(value);
  }
  function changeRadius(value: CardRadius) {
    saveCardRadius(value);
    setRadius(value);
  }
  function changeMotion(value: MotionMode) {
    saveMotion(value);
    setMotion(value);
  }
  function changeDensity(value: Density) {
    saveDensity(value);
    setDensity(value);
  }
  function changeFont(value: Font) {
    saveFont(value);
    setFont(value);
  }
  function choosePreset(choice: Preset) {
    applyPreset(choice);
    setColor(choice.color);
    setStyle(choice.cardStyle);
    setRadius(choice.cardRadius);
  }
  const activeColor = color || palettes[0].color;
  const activePreset = findPreset({ color, greyTone, cardStyle: style, cardRadius: radius });
  return (
    <Column gap="3">
      <fieldset className={styles.group}>
        <legend>{label('theme-presets', 'Presets')}</legend>
        <div className={styles.palettes}>
          {presets.map(option => (
            <button
              key={option.name}
              type="button"
              aria-pressed={activePreset === option}
              onClick={() => choosePreset(option)}
            >
              <span
                data-palette={option.greyTone}
                className={`${styles.swatch} ${styles.preset}`}
                style={{
                  background: `linear-gradient(110deg, ${option.color} 45%, ${option.secondary} 45% 72%, var(--zen-palette-300) 72%)`,
                  borderRadius: { auto: 4, sharp: 2, soft: 5, round: 8 }[option.cardRadius],
                }}
              />
              {option.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend>{label('color-palette', 'Color palette')}</legend>
        <div className={styles.palettes}>
          {palettes.map(palette => (
            <button
              key={palette.name}
              type="button"
              aria-pressed={activeColor === palette.color}
              onClick={() => changeColor(palette.color)}
            >
              <span
                className={styles.swatch}
                style={{
                  background: `linear-gradient(110deg, ${palette.color} 58%, ${palette.secondary} 58%)`,
                }}
              />
              {palette.name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend>{label('grey-tone', 'Grey tone')}</legend>
        <div className={styles.palettes}>
          {greyTones.map(tone => (
            <button
              key={tone}
              type="button"
              aria-pressed={greyTone === tone}
              onClick={() => saveGreyTone(tone)}
            >
              <span data-palette={tone} className={`${styles.swatch} ${styles.grey}`} />
              {label(`grey-${tone}`, greyToneNames[tone])}
            </button>
          ))}
        </div>
      </fieldset>
      <Row gap="2" alignItems="center">
        <label htmlFor="dashboard-accent">{label('accent-color', 'Accent color')}</label>
        <input
          id="dashboard-accent"
          type="color"
          value={activeColor}
          onChange={event => changeColor(event.target.value)}
        />
      </Row>
      <fieldset className={styles.group}>
        <legend>{label('card-style', 'Card style')}</legend>
        <div className={styles.choices}>
          {cardStyles.map(option => (
            <button
              type="button"
              key={option}
              aria-pressed={option === style}
              onClick={() => changeStyle(option)}
            >
              {label(
                `card-${option}`,
                { gradient: 'Gradient', outline: 'Outline', paper: 'Paper', glass: 'Glass' }[
                  option
                ],
              )}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend>{label('card-corners', 'Corners')}</legend>
        <div className={styles.choices}>
          {cardRadii.map(option => (
            <button
              type="button"
              key={option}
              aria-pressed={option === radius}
              onClick={() => changeRadius(option)}
            >
              {label(
                `corners-${option}`,
                { auto: 'Auto', sharp: 'Sharp', soft: 'Soft', round: 'Round' }[option],
              )}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend>{label('density', 'Density')}</legend>
        <div className={styles.palettes}>
          {densities.map(option => (
            <button
              type="button"
              key={option}
              aria-pressed={option === density}
              onClick={() => changeDensity(option)}
            >
              {label(
                `density-${option}`,
                { compact: 'Compact', comfortable: 'Comfortable', spacious: 'Spacious' }[option],
              )}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend>{label('font', 'Font')}</legend>
        <div className={styles.choices}>
          {fonts.map(option => (
            <button
              type="button"
              key={option}
              aria-pressed={option === font}
              onClick={() => changeFont(option)}
              style={{ fontFamily: `${fontOptions[option].family}, sans-serif` }}
            >
              {fontOptions[option].name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend>{label('motion', 'Animations')}</legend>
        <div className={styles.choices}>
          {motionModes.map(option => (
            <button
              type="button"
              key={option}
              aria-pressed={option === motion}
              onClick={() => changeMotion(option)}
            >
              {label(`motion-${option}`, { auto: 'On', off: 'Off' }[option])}
            </button>
          ))}
        </div>
      </fieldset>
      <div className={`dashboard-card ${styles.preview}`}>
        <div>
          <small>{label('card-preview', 'Card preview')}</small>
          <strong>1.284</strong>
        </div>
        <div aria-hidden="true" className={styles.bars}>
          {[32, 50, 40, 68, 55, 76, 65, 92].map(height => (
            <i key={height} style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>
      <Row>
        <Button
          size="sm"
          onPress={() => {
            changeColor('');
            changeStyle('gradient');
            changeRadius('auto');
            changeMotion('auto');
            changeDensity('comfortable');
            changeFont('inter');
            saveGreyTone(defaultGreyTone);
          }}
        >
          {t(labels.reset)}
        </Button>
      </Row>
    </Column>
  );
}

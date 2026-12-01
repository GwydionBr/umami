import { Button, Row } from '@umami/react-zen';
import { useState } from 'react';
import { useMessages } from '@/components/hooks';
import { saveAccent } from '@/lib/accent';

export function AccentSetting() {
  const { t, labels } = useMessages();
  const [color, setColor] = useState(() =>
    typeof document === 'undefined'
      ? ''
      : document.documentElement.style.getPropertyValue('--dashboard-accent'),
  );
  const label = t.has('label.accent-color') ? t('label.accent-color') : 'Accent color';

  function change(value: string) {
    saveAccent(value);
    setColor(value);
  }

  return (
    <Row alignItems="center" gap="3">
      <label htmlFor="dashboard-accent">{label}</label>
      <input
        id="dashboard-accent"
        type="color"
        value={color || '#2856bc'}
        onChange={event => change(event.target.value)}
      />
      <Button size="sm" onPress={() => change('')}>
        {t(labels.reset)}
      </Button>
    </Row>
  );
}

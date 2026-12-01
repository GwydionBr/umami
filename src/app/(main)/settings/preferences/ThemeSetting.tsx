import { ThemeModeSelector } from '@/components/input/ThemeModeSelector';
import { useThemeMode } from '@/lib/theme-mode';

export function ThemeSetting() {
  const { mode, setThemeMode } = useThemeMode();

  return <ThemeModeSelector value={mode} onChange={setThemeMode} includeSystem />;
}

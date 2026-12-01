import { Button, Column, Row } from '@umami/react-zen';
import { PreferenceSettings } from '@/app/(main)/settings/preferences/PreferenceSettings';
import { IconLabel } from '@/components/common/IconLabel';
import { LinkButton } from '@/components/common/LinkButton';
import { PageHeader } from '@/components/common/PageHeader';
import { useMessages, useNavigation } from '@/components/hooks';
import { LayoutDashboard, Settings } from '@/components/icons';
import { DialogButton } from '@/components/input/DialogButton';

export function DashboardViewHeader() {
  const { t, labels } = useMessages();
  const { renderUrl } = useNavigation();

  return (
    <PageHeader title={t(labels.dashboard)}>
      <Row gap="2" style={{ flexWrap: 'wrap' }}>
        <DialogButton icon={<Settings />} label={t(labels.settings)} width="420px">
          {({ close }) => (
            <Column gap="6">
              <PreferenceSettings />
              <Row justifyContent="flex-end">
                <Button onPress={close}>{t(labels.close)}</Button>
              </Row>
            </Column>
          )}
        </DialogButton>
        <LinkButton href={renderUrl('/dashboard/edit', false)}>
          <IconLabel icon={<LayoutDashboard />}>{t(labels.design)}</IconLabel>
        </LinkButton>
      </Row>
    </PageHeader>
  );
}

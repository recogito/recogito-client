import { useTranslation } from 'react-i18next';

import './SettingsHeader.css';

export type SettingsTab = 'settings' | 'plugins' | 'tagging' | 'stylesheet';

interface SettingsHeaderProps {

  currentTab?: SettingsTab | undefined;
  onSwitchTab?(tab: SettingsTab): void;
}

export const SettingsHeader = (props: SettingsHeaderProps) => {
  const { t } = useTranslation(['project-settings']);

  return (
    <header className='settings-header-root'>
      <section className='settings-header-header-bottom'>
        {props.currentTab && props.onSwitchTab ? (
          <ul className='settings-header-header-tabs'>
            <li
              className={props.currentTab === 'settings' ? 'active' : undefined}
              onClick={() => props.onSwitchTab?.('settings')}
            >
              <button>{t('Project Settings', { ns: 'project-settings' })}</button>
            </li>
            <li
              className={props.currentTab === 'tagging' ? 'active' : undefined}
              onClick={() => props.onSwitchTab?.('tagging')}
            >
              <button>{t('Tagging', { ns: 'project-settings' })}</button>
            </li>
            <li
              className={props.currentTab === 'stylesheet' ? 'active' : undefined}
              onClick={() => props.onSwitchTab?.('stylesheet')}
            >
              <button>{t('Custom CSS', { ns: 'project-settings' })}</button>
            </li>
            <li
              className={props.currentTab === 'plugins' ? 'active' : undefined}
              onClick={() => props.onSwitchTab?.('plugins')}
            >
              <button>{t('Plugins', { ns: 'project-settings' })}</button>
            </li>
          </ul>
        ) : (
          <div className='settings-header-spacer' />
        )}
      </section>
    </header>
  );
};

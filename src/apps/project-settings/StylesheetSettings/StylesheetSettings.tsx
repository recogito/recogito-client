import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sanitizeCustomCSS } from '@recogito/studio-sdk/css';
import { supabase } from '@backend/supabaseBrowserClient';
import { getProjectCustomCSS, updateProjectCustomCSS } from '@backend/helpers';
import { Button } from '@components/Button';
import {
  type SaveState,
  TinySaveIndicator,
} from '@components/TinySaveIndicator';
import type { ExtendedProjectData } from 'src/Types';

import './StylesheetSettings.css';

interface StylesheetSettingsProps {
  project: ExtendedProjectData;

  onError(message: string): void;
}

export const StylesheetSettings = (props: StylesheetSettingsProps) => {
  const { t } = useTranslation(['project-settings']);

  const [saved, setSaved] = useState<string | undefined>();

  const [css, setCss] = useState('');

  const [state, setState] = useState<SaveState>('idle');

  // show sanitization errors while editing
  const sanitized = useMemo(() => sanitizeCustomCSS(css), [css]);

  useEffect(() => {
    getProjectCustomCSS(supabase, props.project.id).then(({ error, data }) => {
      if (error) {
        props.onError(
          t('Error loading stylesheet.', { ns: 'project-settings' })
        );
      } else {
        setSaved(data || '');
        setCss(data || '');
      }
    });
  }, [props.project.id]);

  const onSave = () => {
    setState('saving');

    // Store an empty stylesheet as null
    const value = css.trim() ? css : null;

    updateProjectCustomCSS(supabase, props.project.id, value).then(
      (success) => {
        if (success) {
          setSaved(css);
          setState('success');
        } else {
          setState('failed');
          props.onError(
            t('Error saving stylesheet.', { ns: 'project-settings' })
          );
        }
      }
    );
  };

  return (
    <div className='stylesheet-settings tab-container'>
      <h2>{t('Custom CSS', { ns: 'project-settings' })}</h2>

      <p>{t('stylesheet_info', { ns: 'project-settings' })}</p>

      <textarea
        aria-label={t('Custom CSS', { ns: 'project-settings' })}
        disabled={saved === undefined}
        maxLength={200000}
        spellCheck={false}
        value={css}
        onChange={(evt) => setCss(evt.target.value)}
      />

      {sanitized.error && (
        <div className='stylesheet-check error' role='alert'>
          <p>{t('stylesheet_error', { ns: 'project-settings' })}</p>
          <code>{sanitized.error}</code>
        </div>
      )}

      {!sanitized.error && sanitized.warnings.length > 0 && (
        <div className='stylesheet-check'>
          <p>{t('stylesheet_warnings', { ns: 'project-settings' })}</p>
          <ul>
            {sanitized.warnings.map((warning, idx) => (
              <li key={`${idx}-${warning}`}>
                <code>{warning}</code>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className='button-container'>
        <TinySaveIndicator resultOnly state={state} fadeOut={2500} />

        <Button
          className='primary'
          busy={state === 'saving'}
          disabled={saved === undefined || css === saved || !!sanitized.error}
          onClick={onSave}
        >
          <span>{t('Save Changes', { ns: 'project-settings' })}</span>
        </Button>
      </div>
    </div>
  );
};

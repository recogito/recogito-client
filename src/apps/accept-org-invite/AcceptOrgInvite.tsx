import { useState } from 'react';
import { WarningOctagonIcon } from '@phosphor-icons/react';
import { TextInput } from '@components/TextInput';
import type { ApiAcceptOrgInvite } from 'src/Types';
import { Button } from '@components/Button';
import { AnimatedCheck } from '@components/AnimatedIcons';
import { I18nextProvider, useTranslation } from 'react-i18next';

import './AcceptOrgInvite.css';
import clientI18next from 'src/i18n/client';

interface AcceptOrgInviteProps {
  token: string;
}

const AcceptOrgInvite = (props: AcceptOrgInviteProps) => {
  const { t, i18n } = useTranslation(['auth-reset-password']);

  const [password, setPassword] = useState('');

  const [email, setEmail] = useState('');

  const [verification, setVerification] = useState('');

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');

  const [success, setSuccess] = useState(false);

  const onAcceptOrgInvite = (evt: React.MouseEvent) => {
    evt.preventDefault();

    if (password.length < 6) {
      setError(
        t('Password should be at least 6 characters', {
          ns: 'auth-reset-password',
        })
      );
    } else if (password !== verification) {
      setError(t("Passwords don't match", { ns: 'auth-reset-password' }));
    } else {
      setBusy(true);
      setError('');

      const payload: ApiAcceptOrgInvite = {
        email: email.trim(),
        password,
        token: props.token,
      };

      fetch('/api/accept-new-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }).then(async (response) => {
        if (!response.ok) {
          console.error(response.status);
          try {
            const errorData = await response.json();
            if (errorData.error == 'Email not authorized') {
              setError(
                t('The provided email must match the invitee email', {
                  ns: 'auth-reset-password',
                })
              );
            } else if (
              ['Invalid token', 'Token Expired'].includes(errorData.error)
            ) {
              setError(
                t('The invite token is invalid or has expired', {
                  ns: 'auth-reset-password',
                })
              );
            } else {
              setError(
                t('Could not set new password', { ns: 'auth-reset-password' })
              );
            }
          } catch {
            setError(
              t('Could not set new password', { ns: 'auth-reset-password' })
            );
          }
        } else {
          setSuccess(true);
        }
        setBusy(false);
      });
    }
  };

  return (
    <div className='accept-org-invite'>
      {success ? (
        <main id='main'>
          <div className='success'>
            <AnimatedCheck size={38} />
            <p>
              {t('Credentials updated.', { ns: 'auth-reset-password' })}{' '}
              <a href={`/${i18n.language}/sign-in`}>
                {t('Login', { ns: 'auth-reset-password' })}
              </a>
            </p>
          </div>
        </main>
      ) : (
        <main id='main'>
          <h1>{t('Set Password', { ns: 'auth-reset-password' })}</h1>
          <form className='login'>
            <TextInput
              type='text'
              autoComplete={false}
              id='email'
              name='email'
              label={t('Your email address', { ns: 'auth-reset-password' })}
              className='lg w-full'
              onChange={setEmail}
            />
            <TextInput
              type='password'
              autoComplete={false}
              id='password'
              name='password'
              label={t('Enter new password', { ns: 'auth-reset-password' })}
              className='lg w-full'
              onChange={setPassword}
            />

            <TextInput
              type='password'
              autoComplete={false}
              id='verification'
              name='verification'
              label={t('Confirm password', { ns: 'auth-reset-password' })}
              className='lg w-full'
              error={Boolean(error)}
              onChange={setVerification}
            />

            {error && (
              <p className='error'>
                <WarningOctagonIcon
                  className='icon text-bottom'
                  size={18}
                  weight='fill'
                />{' '}
                {error}
              </p>
            )}

            <Button
              busy={busy}
              className='primary lg w-full'
              onClick={onAcceptOrgInvite}
            >
              <span>{t('Set Password', { ns: 'auth-reset-password' })}</span>
            </Button>
          </form>
        </main>
      )}
    </div>
  );
};

export const AcceptOrgInviteApp = (props: AcceptOrgInviteProps) => (
  <I18nextProvider i18n={clientI18next}>
    <AcceptOrgInvite {...props} />
  </I18nextProvider>
);

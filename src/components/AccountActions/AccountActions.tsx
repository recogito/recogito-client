import { useMemo, type ReactNode } from 'react';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import {
  FolderIcon,
  ListChecksIcon,
  QuestionIcon,
  SignOutIcon,
  SlidersIcon,
  UsersIcon,
} from '@phosphor-icons/react';
import { Avatar } from '@components/Avatar';
import type { MyProfile, UserProfile } from 'src/Types';

import './AccountActions.css';
import { useTranslation } from 'react-i18next';

const { Content, Item, Portal, Root, Trigger } = Dropdown;

const helpRedirect = import.meta.env.PUBLIC_HELP_REDIRECT;

interface AccountProps {
  align?: 'center' | 'end' | 'start';

  alignOffset?: number;

  children?: ReactNode;

  profile: MyProfile;

  sideOffset?: number;
}

export const getRealName = (profile: UserProfile): string =>
  [profile.first_name, profile.last_name].filter((str) => str).join(' ');

export const getInitials = (name: string): string => {
  const tokens = name.split(/\s+/);
  if (tokens.length === 1) {
    return tokens[0].charAt(0).toUpperCase();
  } else {
    return (
      tokens[0].charAt(0) + tokens[tokens.length - 1].charAt(0)
    ).toUpperCase();
  }
};

export const getProfileInitials = (profile: UserProfile): string => {
  if (profile.nickname) {
    // privilege nickname: split at space and show first and last initials
    return getInitials(profile.nickname);
  }
  const realname = getRealName(profile);
  // then use first/last name initials, if available;
  // otherwise, no name = empty string, will show icon
  return realname
    ? realname
        .split(' ')
        .map((name) => name[0])
        .join(' ')
        .toUpperCase()
    : '';
};

export const AccountActions = (props: AccountProps) => {
  const { profile } = props;

  const { i18n, t } = useTranslation(['a11y', 'account-menu', 'common']);

  const goto = (url: string) => () => (window.location.href = url);

  const align = props.align || 'end';

  const alignOffset = props.alignOffset || -10;

  const sideOffset = props.sideOffset || 8;

  const realname = useMemo(
    () => getRealName(profile),
    [profile.first_name, profile.last_name]
  );

  const initials = useMemo((): string => {
    return getProfileInitials(profile);
  }, [profile.first_name, profile.last_name, profile.nickname]);

  return (
    <Root>
      <Trigger asChild>
        {props.children ? (
          props.children
        ) : (
          <button
            className='unstyled account-actions-trigger'
            style={{ border: 'none' }}
            aria-label={t(
              initials ? 'accountActionsWithName' : 'accountActions',
              {
                ns: 'a11y',
                initials,
                name: profile.nickname || realname,
              }
            )}
          >
            <Avatar
              id={profile.id}
              initials={initials}
              avatar={profile.avatar_url}
            />
          </button>
        )}
      </Trigger>

      <Portal>
        <Content
          className='dropdown-content'
          align={align}
          alignOffset={alignOffset}
          sideOffset={sideOffset}
        >
          {(Boolean(profile.nickname) || Boolean(realname)) && (
            <section className='account-actions-meta'>
              {profile.nickname && realname ? (
                <>
                  <p className='account-actions-nickname'>{profile.nickname}</p>
                  <p className='account-actions-real-name'>{realname}</p>
                </>
              ) : profile.nickname ? (
                <p className='account-actions-nickname'>{profile.nickname}</p>
              ) : (
                <p className='account-actions-real-name'>{realname}</p>
              )}

              {profile.isOrgAdmin && (
                <div className='role-badge'>Organization Admin</div>
              )}
            </section>
          )}

          <section>
            <Item
              className='dropdown-item'
              onSelect={goto(`/${i18n.language}/account/me`)}
            >
              <SlidersIcon size={16} />
              <a href={`/${i18n.language}/account/me`}>
                {t('Profile Settings', { ns: 'account-menu' })}
              </a>
            </Item>

            {helpRedirect && (
              <Item className='dropdown-item'>
                <QuestionIcon size={16} />
                <a
                  href={helpRedirect}
                  target='_blank'
                  aria-label={t('help', { ns: 'a11y' })}
                  rel='noreferrer'
                >
                  {t('Help', { ns: 'account-menu' })}
                </a>
              </Item>
            )}

            <Item
              className='dropdown-item'
              onSelect={goto(`/${i18n.language}/sign-out`)}
            >
              <SignOutIcon size={16} />
              <a
                href={`/${i18n.language}/sign-out`}
                aria-label={t('sign out', { ns: 'a11y' })}
              >
                {t('Sign out', { ns: 'account-menu' })}
              </a>
            </Item>

            {props.profile.isOrgAdmin && (
              <>
                <div className='dropdown-separator' />

                <div className='dropdown-label'>
                  {t('Site Administration', { ns: 'common' })}
                </div>

                <Item
                  className='dropdown-item'
                  onSelect={goto(`/${i18n.language}/users`)}
                >
                  <UsersIcon size={16} />
                  <a
                    href={`/${i18n.language}/users`}
                    aria-label={t('user management', { ns: 'a11y' })}
                  >
                    {t('Users', { ns: 'common' })}
                  </a>
                </Item>

                <Item
                  className='dropdown-item'
                  onSelect={goto(`/${i18n.language}/collections`)}
                >
                  <FolderIcon size={16} />
                  <a
                    href={`/${i18n.language}/collections`}
                    aria-label={t('collection management', { ns: 'a11y' })}
                  >
                    {t('Collections', { ns: 'common' })}
                  </a>
                </Item>

                <Item
                  className='dropdown-item'
                  onSelect={goto(`/${i18n.language}/jobs`)}
                >
                  <ListChecksIcon size={16} />
                  <a
                    href={`/${i18n.language}/jobs`}
                    aria-label={t('jobs management', { ns: 'jobs-management' })}
                  >
                    {t('Jobs', { ns: 'jobs-management' })}
                  </a>
                </Item>
              </>
            )}
          </section>
        </Content>
      </Portal>
    </Root>
  );
};

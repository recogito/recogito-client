import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { EnvelopeIcon, XIcon } from '@phosphor-icons/react';
import { useFormik } from 'formik';
import { inviteUserToProject } from '@backend/crud';
import { Button } from '@components/Button';
import type {
  ExtendedProjectData,
  Invitation,
  MyProfile,
} from 'src/Types';
import { supabase } from '@backend/supabaseBrowserClient';
import { DialogContent } from '@components/DialogContent';
import { useTranslation } from 'react-i18next';

import './InviteUserDialog.css';

interface InviteUserProps {

  me: MyProfile;

  project: ExtendedProjectData;

  invitations: Invitation[];

  open: boolean;

  onInvitiationSent(invitation: Invitation, failedEmails: string[]): void;

  onInvitiationError(error: string): void;

  onClose(): void;
}

export const InviteUserDialog = (props: InviteUserProps) => {
  const { t, i18n } = useTranslation(['project-collaboration', 'common', 'a11y']);

  const { me, project } = props;

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState<string | undefined>(undefined);

  const invitedBy = me.nickname
    ? me.nickname
    : me.first_name || me.last_name
    ? [me.first_name, me.last_name].join(' ')
    : undefined;

  const sendInvitation = async (email: string, group: string) => {
    setBusy(true);

    try {
      // Wait until the invite was processed in the backend, then close the dialog
      const { error, data, failedEmails } = await inviteUserToProject(
        supabase, email, project, group, i18n.language, invitedBy
      );

      if (error) {
        props.onInvitiationError(error);
      } else {
        props.onInvitiationSent(data[0], failedEmails);
      }
    } finally {
      setBusy(false);
      props.onClose();
    }
  };

  const onSubmit = (values: { email: string; group: string }, actions: { resetForm: () => void }) => {
    if (busy) return;

    const { email, group } = values;

    // Because you never know what users do...
    const toMyself = props.me.email === email;

    const hasInvitation = props.invitations.some(
      (i) => i.email.toLowerCase() === email.toLowerCase()
    );

    if (toMyself) {
      setError(t('You cannot send an invitation to yourself.', { ns: 'project-collaboration' }));
    } else if (hasInvitation) {
      setError(t('This user already has an invitation waiting.', { ns: 'project-collaboration' }));
    } else {
      sendInvitation(email, group).then(() => actions.resetForm());
    }
  };

  const formik = useFormik({
    initialValues: {
      email: '',
      // TODO maybe a better way to handle this?
      // Default to last in list
      group: project.groups[project.groups.length - 1].id,
    },
    onSubmit,
  });

  const { resetForm } = formik;

  useEffect(() => {
    resetForm();
    setError(undefined);
  }, [props.open, resetForm]);

  // Keep the dialog open while an invitation is being sent
  const onOpenChange = (open: boolean) => {
    if (!open && !busy) props.onClose();
  };

  return (
    <Dialog.Root open={props.open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className='dialog-overlay' />

        <DialogContent className='invite-users dialog-content'>
          <Dialog.Title className='dialog-title'>
            {t('Invite User to Project', { ns: 'project-collaboration' })}
          </Dialog.Title>

          <Dialog.Description className='dialog-description'>
            {t('Enter e-mail and access level.', { ns: 'project-collaboration' })}
          </Dialog.Description>

          <form onSubmit={formik.handleSubmit}>
            <fieldset>
              <div className='field'>
                <label>{t('E-Mail', { ns: 'common' })}</label>
                <input
                  id='email'
                  name='email'
                  type='email'
                  onChange={formik.handleChange}
                  value={formik.values.email}
                  required
                  aria-label={t('enter user email address', { ns: 'a11y' })}
                />
              </div>

              <div className='field'>
                <label>{t('Access Level', { ns: 'common' })}</label>

                <select
                  id='group'
                  name='group'
                  onChange={formik.handleChange}
                  value={formik.values.group}
                  aria-label={t('select users access level', { ns: 'a11y' })}
                >
                  {props.project.groups.map((group) => (
                    <option
                      key={group.id}
                      value={group.id}
                      aria-label={t(group.name)}
                    >
                      {t(group.name)}
                    </option>
                  ))}
                </select>
              </div>

              {error && <div className='error'>{error}</div>}
            </fieldset>

            <Button busy={busy} disabled={busy} className='primary' type='submit'>
              <EnvelopeIcon size={20} />
              <span>{t('Send invitation', { ns: 'project-collaboration' })}</span>
            </Button>
          </form>

          <Dialog.Close asChild>
            <button
              className='dialog-close icon-only unstyled'
              aria-label={t('Close', { ns: 'common' })}
            >
              <XIcon size={16} />
            </button>
          </Dialog.Close>
        </DialogContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

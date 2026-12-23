import { exportProject } from '@backend/helpers';
import { SelectRecordsDialog } from '@components/SelectRecordsDialog';
import { TagContext } from '@components/TagContext';
import {
  useCallback,
  useContext,
  useMemo,
  useState
} from 'react';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import {
  ArrowRightIcon,
  CloudArrowDownIcon,
  DotsThreeVerticalIcon,
  PencilSimpleIcon,
  SignOutIcon,
  TrashIcon
} from '@phosphor-icons/react';
import { supabase } from '@backend/supabaseBrowserClient';
import { archiveProject, leaveProject } from '@backend/crud';
import { ConfirmedAction } from '@components/ConfirmedAction';
import type {
  ExtendedProjectData,
  Member,
  MyProfile,
  Policies,
  Tag,
  TagDefinition
} from 'src/Types';
import { ProjectDetailsForm } from './ProjectDetailsForm';
import { useTranslation } from 'react-i18next';

const { Content, Item, Portal, Root, Trigger } = Dropdown;

export interface ProjectCardActionsProps {

  me: MyProfile;

  project: ExtendedProjectData;

  onDeleted(): void;

  onLeaveProject(): void;

  onDetailsChanged(updated: ExtendedProjectData): void;

  onError(error: string): void;

  orgPolicies: Policies | undefined;
}

export const ProjectCardActions = (props: ProjectCardActionsProps) => {
  const { i18n, t } = useTranslation(['common', 'dashboard-projects']);

  const [editing, setEditing] = useState(false);

  const [confirming, setConfirming] = useState(false);

  const [busy, setBusy] = useState(false);

  const [addToGroup, setAddToGroup] = useState(false);

  const isMine = props.me.id === props.project.created_by?.id;
  const isOrgAdmin = props.me.isOrgAdmin;

  const {
    loadTagDefinitions,
    onSaveTagsForTagDefinitions,
    setToast,
    tagDefinitions
  } = useContext(TagContext);

  const onDetailsSaved = (updated: ExtendedProjectData) => {
    setEditing(false);
    props.onDetailsChanged(updated);
  };

  const onDetailsError = (error: string) => {
    setEditing(false);
    props.onError(error);
  };

  const onDeleteProject = () => {
    setBusy(true);

    archiveProject(supabase, props.project.id)
      .then(() => {
        props.onDeleted();
        setBusy(false);
      })
      .then(loadTagDefinitions)
      .catch((error) => {
        console.error(error);
        props.onError('Could not delete the project.');
        setBusy(false);
      });
  };

  const onExportProject = () => {
    setBusy(true);

    exportProject(supabase, props.project).then((success) => {
      setBusy(false);

      if (success) {
        window.location.href = `/${i18n.language}/jobs`;
      } else {
        props.onError(t('Failed to export project', { ns: 'dashboard-projects' }))
      }
    });
  };

  const onLeaveProject = () => {
    setBusy(true);

    leaveProject(supabase, props.project.id).then((result) => {
      if (!result) props.onError('Failed to leave project.');
      else props.onLeaveProject();
    });
  };

  const allowAddToGroup = useMemo(() => {
    return !(props.project.is_open_join && !props.project.users.find(({ user }: Member) => user.id === props.me.id))
  }, [props.project, props.me]);

  const onTagsSaved = useCallback((tagDefinitionIds: string[]) => (
    onSaveTagsForTagDefinitions(tagDefinitionIds, props.project.id)
      .then(() => setAddToGroup(false))
      .then(() => setToast({
        title: t('Success', { ns: 'common' }),
        description: t('Successfully updated groups for project', { ns: 'dashboard-projects', name: props.project.name }),
        type: 'success'
      }))
  ), [props.project]);

  const selectedTagDefinitions = useMemo(() => {
    const tagDefinitionIds = tagDefinitions
      .flatMap((tagDefinition) => tagDefinition.tags ?? [])
      .filter((tag: Tag) => tag.target_id === props.project.id)
      .map((tag: Tag) => tag.tag_definition_id);

    return tagDefinitionIds;
  }, [props.project, tagDefinitions]);

  return (
    <ConfirmedAction.Root open={confirming} onOpenChange={setConfirming}>
      <Root>
        <Trigger asChild>
          <button
            className='unstyled icon-only project-card-actions'
            aria-label={`${t('Show menu actions menu for project:', { ns: 'dashboard-projects' })} ${props.project.name}`}
          >
            <DotsThreeVerticalIcon weight='bold' size={20} color='black' />
          </button>
        </Trigger>

        <Portal>
          <Content
            className='dropdown-content no-icons'
            sideOffset={5}
            align='start'
          >
            {(isMine || isOrgAdmin) && (
              <Item
                className='dropdown-item'
                onSelect={() => setEditing(true)}
              >
                <PencilSimpleIcon size={16} />{' '}
                <span>{t('Edit project details', { ns: 'dashboard-projects' })}</span>
              </Item>
            )}

            { allowAddToGroup && tagDefinitions && tagDefinitions.length > 0 && (
              <Item
                className='dropdown-item'
                onSelect={() => setAddToGroup(true)}
              >
                <ArrowRightIcon size={16} className='dark' />{' '}
                <span>{t('Add to group', { ns: 'dashboard-projects' })}</span>
              </Item>
            )}

            {isOrgAdmin && (
              <Item
                className='dropdown-item'
                onSelect={onExportProject}
              >
                <CloudArrowDownIcon size={16} className='dark' />{' '}
                <span>{t('Export project', { ns: 'dashboard-projects' })}</span>
              </Item>
            )}

            <ConfirmedAction.Trigger>
              <Item className='dropdown-item'>
                {isMine || isOrgAdmin ? (
                  <>
                    <TrashIcon size={16} className='destructive' />{' '}
                    <span>{t('Delete project', { ns: 'dashboard-projects' })}</span>
                  </>
                ) : (
                  <>
                    <SignOutIcon size={16} className='destructive' />{' '}
                    <span>{t('Leave project', { ns: 'dashboard-projects' })}</span>
                  </>
                )}
              </Item>
            </ConfirmedAction.Trigger>
          </Content>
        </Portal>
      </Root>

      <ConfirmedAction.Dialog
        busy={busy}
        title={t('Are you sure?', { ns: 'common' })}
        description={
          isMine || isOrgAdmin
            ? t('Are you sure you want to delete this project permanently?', { ns: 'dashboard-projects' })
            : t('Are you sure you want to leave this project', { ns: 'dashboard-projects' })
        }
        cancelLabel={t('Cancel', { ns: 'common' })}
        confirmLabel={
          <>
            <TrashIcon size={16} />
            <span>
              {isMine || isOrgAdmin ? t('Delete project', { ns: 'dashboard-projects' }) : t('Leave project', { ns: 'dashboard-projects' })}
            </span>
          </>
        }
        onConfirm={isMine || isOrgAdmin ? onDeleteProject : onLeaveProject}
      />

      <ProjectDetailsForm
        project={props.project}
        open={editing}
        onSaved={onDetailsSaved}
        onCancel={() => setEditing(false)}
        onError={onDetailsError}
      />

      <SelectRecordsDialog
        columns={[{
          name: 'name',
          label: t('Name', { ns: 'common' }),
          resolve: ({ name }: TagDefinition) => name
        }, {
          name: 'count',
          label: t('Number of Projects', { ns: 'dashboard-projects' }),
          resolve: ({ tags }: TagDefinition) => tags?.length || 0
        }]}
        description={t('Select Groups', { ns: 'dashboard-projects' })}
        filterBy={['name']}
        header={t('All Groups', { ns: 'dashboard-projects' })}
        onCancel={() => setAddToGroup(false)}
        onSave={onTagsSaved}
        open={addToGroup}
        records={tagDefinitions}
        selected={selectedTagDefinitions}
        subtitle={t('Select group(s) to add project to', { ns: 'dashboard-projects' })}
        title={t('Add project to group', { ns: 'dashboard-projects', name: props.project.name })}
      />

    </ConfirmedAction.Root>
  );
};

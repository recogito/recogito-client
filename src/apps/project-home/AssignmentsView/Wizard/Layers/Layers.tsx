import type { Document } from 'src/Types';
import type { AssignmentSpec } from '@apps/project-home/AssignmentsView/Wizard/AssignmentSpec';
import type { AvailableLayers } from '@backend/Types';
import * as Accordion from '@radix-ui/react-accordion';
import * as Checkbox from '@radix-ui/react-checkbox';
import { CaretDownIcon } from '@phosphor-icons/react';
import React, { useEffect, useState } from 'react';
import { CheckSquareIcon, SquareIcon, ArticleIcon, ImageIcon } from '@phosphor-icons/react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';

import './Layers.css';

interface LayersProps {

  assignment: AssignmentSpec;

  availableLayers: AvailableLayers[];

  documents: Document[];

  onChange(
    op: 'add' | 'remove',
    documentLayers: { documentId: string; layerId: string }[]
  ): void;

  onCancel(): void;

  onBack(): void;
  onNext(): void;
}

interface LayersInAssignment extends AvailableLayers {
  selected: boolean;
}

type DocumentLayers = {
  [document: string]: {
    documentName: string;
    contentType?: string;
    layers: LayersInAssignment[];
  };
};

const AccordionTrigger = React.forwardRef<
  React.ComponentRef<typeof Accordion.Trigger>,
  React.ComponentPropsWithoutRef<typeof Accordion.Trigger>
>(
  ({ children, className, ...props }, forwardedRef) => (
    <Accordion.Header className='accordion-header'>
      <Accordion.Trigger
        className={classNames('accordion-trigger', className)}
        {...props}
        ref={forwardedRef}
      >
        <CaretDownIcon className='accordion-chevron' aria-hidden />
        {children}
      </Accordion.Trigger>
    </Accordion.Header>
  )
);

const AccordionContent = React.forwardRef<
  React.ComponentRef<typeof Accordion.Content>,
  React.ComponentPropsWithoutRef<typeof Accordion.Content>
>(
  ({ children, className, ...props }, forwardedRef) => (
    <Accordion.Content
      className={classNames('accordion-content', className)}
      {...props}
      ref={forwardedRef}
    >
      <div className='accordion-content-text'>{children}</div>
    </Accordion.Content>
  )
);

export const Layers = (props: LayersProps) => {
  const [documentLayers, setDocumentLayers] = useState<
    DocumentLayers | undefined
  >();

  const { t } = useTranslation(['project-assignments', 'common']);

  useEffect(() => {
    if (props.availableLayers && props.documents) {
      const available: DocumentLayers = {};
      props.availableLayers
        .filter((a) => a.context_id !== props.assignment.id && a.is_active)
        .forEach((l) => {
          if (
            l.context_id !== props.assignment.id ||
            (l.context_id === props.assignment.id && !l.is_active)
          ) {
            const docIdx = props.assignment.documents.findIndex(
              (d) => d.id === l.document_id
            );
            const doc = props.documents.find((d) => d.id === l.document_id);
            if (doc && docIdx > -1) {
              const assignmentDoc = props.assignment.documents.find(
                (d) => d.id === doc.id
              );

              if (!available[l.document_id]) {
                available[l.document_id] = {
                  contentType: doc.content_type,
                  documentName: doc.name,
                  layers: [],
                };
              }

              const selected = assignmentDoc
                ? !!assignmentDoc.layers.find(
                    (layer) => l.layer_id === layer.id
                  )
                : false;

              available[l.document_id].layers.push({
                ...l,
                selected: selected,
              });
            }
          }
        });

      setDocumentLayers(available);
    }
  }, [props.availableLayers, props.documents, props.assignment]);

  if (documentLayers) {
    const display: any[] = [];
    Object.keys(documentLayers).forEach((l: any) => {
      const val = documentLayers[l];
      const isAllSelected = val.layers.reduce(
        (accumulator, currentValue) =>
          accumulator ? currentValue.selected : accumulator,
        true
      );
      display.push(
        <Accordion.Item
          className='accordion-item'
          value={val.documentName}
          key={val.documentName}
        >
          <AccordionTrigger>
            <div className='layer-document-name-container'>
              {' '}
              {val.contentType ? <ArticleIcon size={16} /> : <ImageIcon size={16} />}
              <div className='layer-document-name-text'>{val.documentName}</div>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className='layers-checkbox-select-all'>
              <Checkbox.Root
                className='checkbox-root'
                checked={isAllSelected}
                onCheckedChange={(checked) => {
                  const documentLayers: {
                    documentId: string;
                    layerId: string;
                  }[] = [];
                  if (checked) {
                    val.layers.forEach((layer) => {
                      if (!layer.selected) {
                        documentLayers.push({
                          documentId: layer.document_id,
                          layerId: layer.layer_id,
                        });
                      }
                    });

                    props.onChange('add', documentLayers);
                  } else {
                    val.layers.forEach((layer) => {
                      if (layer.selected) {
                        documentLayers.push({
                          documentId: layer.document_id,
                          layerId: layer.layer_id,
                        });
                      }
                    });

                    props.onChange('remove', documentLayers);
                  }
                }}
              >
                <Checkbox.Indicator>
                  <CheckSquareIcon size={20} weight='fill' />
                </Checkbox.Indicator>

                {!isAllSelected && (
                  <span>
                    <SquareIcon size={20} />
                  </span>
                )}
              </Checkbox.Root>
              <label className='layers-checkbox-label' htmlFor='c1'>
                {t('Select All', { ns: 'project-assignments' })}
              </label>
            </div>
            {val.layers.map((l) => {
              return (
                <div className='layers-checkbox-layer' key={l.layer_id}>
                  <Checkbox.Root
                    className='checkbox-root'
                    checked={l.selected}
                    onCheckedChange={(checked) =>
                      props.onChange(checked ? 'add' : 'remove', [
                        { documentId: l.document_id, layerId: l.layer_id },
                      ])
                    }
                  >
                    <Checkbox.Indicator>
                      <CheckSquareIcon size={20} weight='fill' />
                    </Checkbox.Indicator>

                    {!l.selected && (
                      <span>
                        <SquareIcon size={20} />
                      </span>
                    )}
                  </Checkbox.Root>
                  <label className='layers-checkbox-label' htmlFor='c1'>
                    {l.context_name || t('Base Assignment', { ns: 'project-assignments' })}
                  </label>
                </div>
              );
            })}
          </AccordionContent>
        </Accordion.Item>
      );
    });

    return (
      <>
        <div className='row tab-team'>
          <section className='column'>
            <h2>{`${t('Step', { ns: 'project-assignments' })} 3 (${t('Optional', { ns: 'project-assignments' })})`}</h2>
            <p>
              {
                t('Import read only layers from other assignments to add to each document.', { ns: 'project-assignments' })
              }
            </p>
          </section>

          <section className='column'>
            <Accordion.Root type='multiple'>{display}</Accordion.Root>
          </section>
        </div>
        <section className='wizard-nav'>
          <button onClick={props.onCancel}>{t('Cancel', { ns: 'common' })}</button>

          <button onClick={props.onBack}>{t('Back', { ns: 'project-assignments' })}</button>

          <button className='primary' onClick={props.onNext}>
            {t('Next', { ns: 'project-assignments' })}
          </button>
        </section>
      </>
    );
  } else {
    return <div />;
  }
};

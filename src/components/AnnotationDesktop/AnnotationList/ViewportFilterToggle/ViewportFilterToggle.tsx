import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react';
import * as Select from '@radix-ui/react-select';
import { useTranslation } from 'react-i18next';

interface ViewportFilterToggleProps {

  onChange(filter: ViewportFilter): void;

}

export enum ViewportFilter {

  NONE = 'NONE',

  VIEWPORT = 'VIEWPORT'

}

export const ViewportFilterToggle = (props: ViewportFilterToggleProps) => {
  const { t } = useTranslation(['annotation-common']);

  return (
    <div className="annotation-list-filter">
      <label>{t('Show', { ns: 'annotation-common' })}</label>

      <Select.Root defaultValue={ViewportFilter.NONE} onValueChange={props.onChange}>
        <Select.Trigger className="select-trigger" aria-label={t('Filter annotations by', { ns: 'annotation-common' })}>
          <Select.Value />
          <Select.Icon className="select-icon">
            <CaretDownIcon />
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content className="select-content">
            <Select.Viewport className="select-viewport">
              <Select.Item value={ViewportFilter.NONE} className="select-item">
                <Select.ItemIndicator className="select-item-indicator">
                  <CheckIcon />
                </Select.ItemIndicator>
                <Select.ItemText>{t('all annotations', { ns: 'annotation-common' })}</Select.ItemText>
              </Select.Item>

              <Select.Item value={ViewportFilter.VIEWPORT} className="select-item">
                <Select.ItemIndicator className="select-item-indicator">
                  <CheckIcon />
                </Select.ItemIndicator>
                <Select.ItemText>{t('annotations in current view', { ns: 'annotation-common' })}</Select.ItemText>
              </Select.Item> 
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  )

}
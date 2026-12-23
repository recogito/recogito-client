import { CheckIcon, StackIcon, EyeSlashIcon } from '@phosphor-icons/react';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as Switch from '@radix-ui/react-switch';
import type { SupabaseAnnotation } from '@recogito/annotorious-supabase';
import type { Layer } from 'src/Types';
import { useFilterSettingsState } from '@recogito/studio-sdk/components';
import { useTranslation } from 'react-i18next';

import './AnnotationLayers.css';

interface AnnotationLayersProps {

  layers?: Layer[];

  layerNames: Map<string, string>;

}

export const AnnotationLayers = (props: AnnotationLayersProps) => {

  const { t } = useTranslation(['annotation-common', 'common']);

  const active = props.layers?.find((l) => l.is_active);

  const readOnly = props.layers?.filter((l) => !l.is_active) || [];

  const { layerSettings, setLayerSettings } = useFilterSettingsState();

  const isChecked = (layerId: string) =>
    layerSettings?.state === undefined || layerSettings.state.includes(layerId);

  const onCheckedChange = (layerId: string, checked: boolean) => {
    if (!active) return;

    let next: Set<string>;

    if (layerSettings?.state) {
      next = new Set(
        checked
          ? [...layerSettings.state, layerId]
          : layerSettings.state.filter((id) => id !== layerId)
      );
    } else {
      // State currently undefined
      next = new Set(
        checked
          ? [layerId]
          : [active.id, ...readOnly.map((l) => l.id)].filter(
              (id) => id !== layerId
            )
      );
    }

    // All selected?
    if (next.size === readOnly.length + 1) {
      setLayerSettings(undefined);
    } else {
      const filter = (a: SupabaseAnnotation) =>
        Boolean(a.layer_id) && next.has(a.layer_id!);
      setLayerSettings({ state: [...next], filter });
    }
  };

  return props.layers?.length === 1 && active ? (
    <section className="filters-annotationlayers single-layer">
      <label htmlFor="hide-annotations">
        <EyeSlashIcon size={18} /> {t('Hide Annotations', { ns: 'annotation-common' })}
      </label>

      <Switch.Root 
        className="switch-root" 
        id="hide-annotations"
        checked={!isChecked(active.id)}
        onCheckedChange={checked => 
          onCheckedChange(active.id, !checked)
        }>
        <Switch.Thumb className="switch-thumb" />
      </Switch.Root>
    </section>
  ) : active ? (
    <section className="filters-annotationlayers">
      <h2>
        <StackIcon size={18} /> {t('Annotation Layers', { ns: 'annotation-common' })}
      </h2>

      <section>
        <h3>{t('Active', { ns: 'common' })}</h3>

        <div className="active-layer">
          <Checkbox.Root
            id="active-layer"
            className="checkbox-root"
            checked={isChecked(active.id)}
            onCheckedChange={checked =>
              onCheckedChange(active.id, checked as boolean)
            }>
            <Checkbox.Indicator>
              <CheckIcon size={14} weight='bold' />
            </Checkbox.Indicator>
          </Checkbox.Root>

          <label htmlFor="active-layer">
            {props.layerNames.get(active.id) || t('Baselayer', { ns: 'annotation-common' })}
          </label>
        </div>
      </section>

      {readOnly.length > 0 && (
        <section>
          <h3>{t('Read-Only', { ns: 'annotation-common' })}</h3>

          <ul>
            {readOnly.map((l) => (
              <li key={l.id}>
                <Checkbox.Root
                  id={`layer-${l.id}`}
                  className="checkbox-root"
                  checked={isChecked(l.id)}
                  onCheckedChange={(checked) =>
                    onCheckedChange(l.id, checked as boolean)
                  }>
                  <Checkbox.Indicator>
                    <CheckIcon size={14} weight='bold' />
                  </Checkbox.Indicator>
                </Checkbox.Root>

                <label htmlFor={`layer-${l.id}`}>
                  {props.layerNames.get(l.id) || t('Baselayer', { ns: 'annotation-common' })}
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  ) : null;

}

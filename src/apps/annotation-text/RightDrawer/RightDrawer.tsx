import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Annotation, PresentUser } from '@annotorious/react';
import { AnnotationList, DocumentNotesList, DocumentNotesTabButton } from '@components/AnnotationDesktop';
import { useFilter } from '@recogito/studio-sdk/components';
import { ChatsIcon } from '@phosphor-icons/react';
import { animated, easings, useSpring, useTransition } from '@react-spring/web';
import { isMe, type SupabaseAnnotation } from '@recogito/annotorious-supabase';
import type { TextAnnotationLike } from '@recogito/text-annotator';
import type { HighlightStyleExpression } from '@recogito/react-text-annotator';
import type { Layer, Policies, VocabularyTerm } from 'src/Types';

import './RightDrawer.css';

interface RightDrawerProps {

  isProjectLocked: boolean;

  layers?: Layer[];

  layerNames: Map<string, string>;

  open: boolean;

  policies?: Policies;

  present: PresentUser[];

  sorting?: ((a: TextAnnotationLike, b: TextAnnotationLike) => number);

  style?: HighlightStyleExpression;

  tagVocabulary?: VocabularyTerm[];

  beforeSelectAnnotation(a?: Annotation): void;

  onNavigateTo(annotation: SupabaseAnnotation): void;

  onTabChanged(tab: 'ANNOTATIONS' | 'NOTES'): void;

  tab: 'ANNOTATIONS' | 'NOTES';
}

export const RightDrawer = (props: RightDrawerProps) => {

  const { t } = useTranslation(['annotation-common']);

  const me = props.present.find(isMe)!;

  const { filter } = useFilter();

  // Is defined **after** the component mounts
  const el = useRef<HTMLDivElement>(null);

  const spacerAnimation = useSpring({
    from: { flexGrow: props.open ? 1 : 0 },
    to: { flexGrow: props.open ? 0 : 1 },
    // Intentional: Immediate animation on first run only
    // eslint-disable-next-line react-hooks/refs
    immediate: !el.current,
    config: {
      duration: 450,
      easing: easings.easeInOutCubic
    }
  });

  const drawerTransition = useTransition([props.open], {
    from: { flexBasis: 0, flexGrow: 0, opacity: 0 },
    enter: { flexBasis: 340, flexGrow: 1, opacity: 1 },
    leave: { flexBasis: 0, flexGrow: 0, opacity: 0 },
    config: {
      duration: 450,
      easing: easings.easeInOutCubic
    }
  });

  return ( 
    <>
      <animated.div 
        ref={el}
        style={spacerAnimation} 
        className="spacer" />

      {drawerTransition((style, open) => open && (
        <animated.div 
          className="anno-drawer ta-drawer ta-right-drawer"
          style={style}>
          <aside>
            <div className="tablist">
              <ul>
                <li 
                  className={props.tab === 'ANNOTATIONS' ? 'active' : undefined}>
                  <button onClick={() => props.onTabChanged('ANNOTATIONS')}>
                    <ChatsIcon size={18} /> {t('Annotations', { ns: 'annotation-common' })}
                  </button>
                </li>

                <li 
                  className={props.tab === 'NOTES' ? 'active' : undefined}>
                  <DocumentNotesTabButton
                    onClick={() => props.onTabChanged('NOTES')} />
                </li>
              </ul>
            </div>

            <div className="tabcontent">
              {props.tab === 'ANNOTATIONS' ? (
                <AnnotationList 
                  currentStyle={props.style}
                  filter={filter}
                  isProjectLocked={props.isProjectLocked}
                  layers={props.layers}
                  layerNames={props.layerNames}
                  me={me}
                  policies={props.policies}
                  present={props.present} 
                  sorting={props.sorting}
                  tagVocabulary={props.tagVocabulary}
                  beforeSelect={props.beforeSelectAnnotation}
                  onNavigateTo={props.onNavigateTo} />
                ) : (
                  <DocumentNotesList 
                    isProjectLocked={props.isProjectLocked}
                    layers={props.layers}
                    layerNames={props.layerNames}
                    present={props.present}
                    policies={props.policies} 
                    tagVocabulary={props.tagVocabulary}
                    onNavigateTo={props.onNavigateTo} />
                )}
            </div>
          </aside>
        </animated.div>
      ))}
    </>
  )

}
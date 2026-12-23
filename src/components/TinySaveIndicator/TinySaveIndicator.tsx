import { useEffect, useRef, useState } from 'react';
import { CheckIcon, XIcon } from '@phosphor-icons/react';
import { Spinner } from '../Spinner';

import './TinySaveIndicator.css';

export type SaveState = 'saving' | 'success' | 'failed' | 'idle';

interface TinySaveIndicatorProps {

  resultOnly?: boolean;
  
  state: SaveState;

  fadeOut?: number;

}

export const TinySaveIndicator = (props: TinySaveIndicatorProps) => {

  const { state } = props;

  const fadeOut = props.fadeOut || 5000;

  const [opacity, setOpacity] = useState(1);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!fadeOut)
      return;

    if (timer)
      clearTimeout(timer.current ?? undefined);

    if (state === 'success') {
      timer.current = setTimeout(() => setOpacity(0), fadeOut);
    } else {
      setOpacity(1);
    }

    return () => {
      clearTimeout(timer.current ?? undefined);
    }
  }, [state, fadeOut]);

  return (
    <div className={`tiny-save-indicator ${state}`} style={{ opacity }}>
      {state === 'idle' ? (
        <div />
      ) : state === 'success' ? (
        <CheckIcon size={16} weight="bold" />
      ) : state === 'failed' ? (
        <XIcon size={16} weight="bold" />
      ) : !props.resultOnly && (
        <Spinner className="button-busy-spinner" size={16} />
      )}
    </div>
  )

}
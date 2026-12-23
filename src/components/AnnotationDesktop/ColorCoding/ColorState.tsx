import { type ReactNode, createContext, useContext, useState } from 'react';
import type { ColorCoding } from './ColorCoding';

interface ColorStateContextValue {

  colorCoding?: ColorCoding;

  setColorCoding: React.Dispatch<React.SetStateAction<ColorCoding | undefined>>;

}

const ColorStateContext = createContext<ColorStateContextValue | undefined>(undefined);

interface ColorStateProps {

  children: ReactNode;

}

export const ColorState = (props: ColorStateProps) => {

  const [colorCoding, setColorCoding] = useState<ColorCoding | undefined>();

  return (
    <ColorStateContext.Provider value={{ colorCoding, setColorCoding }}>
      {props.children}
    </ColorStateContext.Provider>
  )

}

export const useColorCodingState = () => {
  const context = useContext(ColorStateContext);
  if (!context) throw new Error('useColorCodingState must be used within ColorState');

  return context;
}

export const useColorCoding = () => {
  const { colorCoding } = useColorCodingState();
  return colorCoding;
}

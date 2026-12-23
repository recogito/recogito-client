import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type Quill from 'quill';

interface QuillEditorContextValue {

  quill?: Quill;

  setQuill: React.Dispatch<React.SetStateAction<Quill | undefined>>;

}

const QuillEditorContext = createContext<QuillEditorContextValue | undefined>(undefined);

export const QuillEditorRoot = ({ children }: { children: ReactNode }) => {

  const [quill, setQuill] = useState<Quill | undefined>(undefined); 

  return (
    <QuillEditorContext.Provider value={{ quill, setQuill }}>
      {children}
    </QuillEditorContext.Provider>
  );
};

export const useQuillEditor = () => {
  const context = useContext(QuillEditorContext);
  if (!context) throw new Error('useQuillEditor must be used within QuillEditorRoot');

  return context;
};

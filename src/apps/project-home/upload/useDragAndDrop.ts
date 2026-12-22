import { useState } from 'react';
import { type FileRejection, useDropzone } from 'react-dropzone';

const withType = (file: File, type: string) =>
  new File([file], file.name, { type, lastModified: file.lastModified });

// Uploads rely on file.type, but browsers don't always report the one we need
const ensureType = (file: File) => {
  // The type is blank if the browser/OS doesn't know .jp2
  if (!file.type && /\.jp2$/i.test(file.name))
    return withType(file, 'image/jp2');

  // TEI documents are identified by text/xml, not application/xml
  if (file.type !== 'text/xml' && /\.xml$/i.test(file.name))
    return withType(file, 'text/xml');

  return file;
};

export const useDragAndDrop = (onDrop: (accepted: File[] | string, rejected: FileRejection[]) => void, maxSize?: number) => {

  const [isDragActive, setIsDragActive] = useState(false);

  const { 
    getRootProps, 
    getInputProps, 
    open, 
    rootRef 
  } = useDropzone({ 
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'text/xml': ['.xml'],
      'image/jpg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/tiff': ['.tif', '.tiff'],
      'image/gif': ['.gif'],
      'image/bmp': ['.bmp'],
      'image/jp2': ['.jp2']
    },
    maxSize,
    noClick: true, 
    noKeyboard: true,
    noPaste: true,
    noDragEventsBubbling: true,
    onDrop: (accepted: File[], rejected: FileRejection[]) =>
      onDrop(accepted.map(ensureType), rejected)
  });

  const isUploadDrag = (evt: React.DragEvent) =>
    evt.dataTransfer.types.includes('Files') ||
    evt.dataTransfer.types.includes('text/uri-list');

  const handleDragOver = (evt: React.DragEvent) => { 
    evt.preventDefault();

    if (!isDragActive && isUploadDrag(evt))
      setIsDragActive(true);
  }

  const handleDragLeave = (evt: React.DragEvent<HTMLDivElement>) => {
    evt.preventDefault();

    if (evt.target == rootRef.current)
      setIsDragActive(false);
  }

  const handleDrop = (evt: React.DragEvent) => {
    evt.preventDefault();

    const url = evt.dataTransfer.getData('URL');
    if (url)
      onDrop(url, []);

    setIsDragActive(false);
  }

  const _getRootProps = () => ({
    ...getRootProps({
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop 
    })
  });

  return {
    getRootProps: _getRootProps, 
    getInputProps, 
    isDragActive,
    open,
    rootRef
  }

}
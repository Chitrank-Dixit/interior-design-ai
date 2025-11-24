import React, { useCallback } from 'react';
import { UploadIcon } from './Icons';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div 
      className="flex flex-col items-center justify-center w-full h-96 border-2 border-gray-300 border-dashed rounded-2xl bg-white hover:bg-gray-50 transition-colors cursor-pointer group shadow-sm"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
          <div className="group-hover:scale-110 transition-transform duration-300 mb-4">
             <UploadIcon />
          </div>
          <h3 className="mb-2 text-2xl font-serif font-semibold text-gray-700">
            Upload your room
          </h3>
          <p className="mb-2 text-sm text-gray-500">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-400">SVG, PNG, JPG or WEBP (MAX. 8MB)</p>
        </div>
        <input id="dropzone-file" type="file" className="hidden" onChange={handleInputChange} accept="image/*" />
      </label>
    </div>
  );
};

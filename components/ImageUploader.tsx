
import React, { useRef } from 'react';
import { UploadIcon, AnalyzeIcon, ResetIcon } from './icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  imagePreviewUrl: string | null;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  onReset: () => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageUpload,
  imagePreviewUrl,
  onAnalyze,
  isAnalyzing,
  onReset
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 flex flex-col items-center space-y-4">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        id="file-upload"
      />
      
      {!imagePreviewUrl && (
        <label
          htmlFor="file-upload"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="w-full h-64 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-cyan-400 hover:bg-gray-700/50 transition-colors"
        >
          <UploadIcon className="h-12 w-12 text-gray-500 mb-2" />
          <span className="text-gray-400 font-semibold">Drag & Drop or Click to Upload</span>
          <span className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP, etc.</span>
        </label>
      )}

      {imagePreviewUrl && (
        <div className="w-full flex flex-col items-center space-y-4">
          <div className="w-full max-w-md bg-black rounded-lg overflow-hidden shadow-lg border border-gray-600">
            <img src={imagePreviewUrl} alt="OCT Scan Preview" className="w-full h-auto object-contain" />
          </div>
          <div className="flex space-x-4">
            <button
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="px-6 py-2 bg-cyan-600 text-white font-semibold rounded-md hover:bg-cyan-500 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center space-x-2 transition-transform transform hover:scale-105"
            >
              <AnalyzeIcon className="h-5 w-5" />
              <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Image'}</span>
            </button>
             <button
              onClick={onReset}
              disabled={isAnalyzing}
              className="px-6 py-2 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-500 disabled:bg-gray-700 disabled:cursor-not-allowed flex items-center space-x-2 transition-transform transform hover:scale-105"
            >
              <ResetIcon className="h-5 w-5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;

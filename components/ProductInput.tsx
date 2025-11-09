
import React, { useState, useRef } from 'react';
import { ImageIcon } from './icons/ImageIcon';
import { LinkIcon } from './icons/LinkIcon';

interface ProductInputProps {
  onSubmit: (data: { image?: string; url?: string }) => void;
  isLoading: boolean;
}

const ProductInput: React.FC<ProductInputProps> = ({ onSubmit, isLoading }) => {
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit({ url: url.trim() });
      setUrl('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        onSubmit({ image: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleUrlSubmit} className="space-y-2">
        <label htmlFor="url-input" className="text-sm font-medium text-gray-700 flex items-center">
            <LinkIcon className="h-4 w-4 mr-2 text-gray-400" />
            Cole o link do produto
        </label>
        <div className="flex items-center space-x-2">
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://exemplo.com/produto"
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              disabled={isLoading}
            />
            <button
                type="submit"
                disabled={isLoading || !url.trim()}
                className="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
            >
                Ok
            </button>
        </div>
      </form>
      
      <div className="relative">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center">
            <span className="px-2 bg-white text-sm text-gray-500">ou</span>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
          <ImageIcon className="h-4 w-4 mr-2 text-gray-400" />
          Envie uma imagem do produto
        </label>
        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png, image/jpeg"
            className="hidden"
            disabled={isLoading}
        />
        <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="w-full flex justify-center items-center px-4 py-3 border-2 border-dashed border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {fileName || 'Clique para selecionar a imagem'}
        </button>
      </div>
    </div>
  );
};

export default ProductInput;

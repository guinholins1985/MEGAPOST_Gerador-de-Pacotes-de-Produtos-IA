
import React from 'react';
import type { BundleSuggestion } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';

interface BundleSuggestionCardProps {
  bundle: BundleSuggestion;
}

const BundleSuggestionCard: React.FC<BundleSuggestionCardProps> = ({ bundle }) => {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden transition-all hover:shadow-lg">
      <div className="p-6">
        <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-bold text-gray-900">{bundle.bundleName}</h3>
              <p className="text-sm text-gray-500 mt-1">{bundle.rationale}</p>
            </div>
            <div className="flex-shrink-0 ml-4 text-right">
              <p className="text-xl font-bold text-indigo-600">R$ {bundle.totalPriceBRL.toFixed(2)}</p>
              <p className="text-sm font-medium text-green-600">Margem: {bundle.totalProfitMarginPercentage.toFixed(1)}%</p>
            </div>
        </div>
        
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-gray-600 mb-3">Produtos no pacote:</h4>
          <div className="flex items-center space-x-4 overflow-x-auto pb-2 -mb-2">
            {bundle.products.map((product, index) => (
              <div key={index} className="flex-shrink-0 w-32 text-center">
                <div className="relative">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-24 h-24 object-cover rounded-lg mx-auto bg-gray-100"
                  />
                  {index > 0 && <div className="absolute -right-2 top-1/2 -translate-y-1/2 text-gray-400 text-2xl font-light">+</div>}
                </div>
                <p className="mt-2 text-xs font-medium text-gray-800 truncate">{product.name}</p>
                <p className="text-xs text-gray-500">R$ {product.priceBRL.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-green-50 px-6 py-2">
        <div className="flex items-center text-xs text-green-800">
            <SparklesIcon className="w-4 h-4 mr-2 text-green-600"/>
            <p><span className="font-semibold">Potencial:</span> Aumentar o valor médio do pedido.</p>
        </div>
      </div>
    </div>
  );
};

export default BundleSuggestionCard;

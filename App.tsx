
import React, { useState, useCallback } from 'react';
import type { BundleSuggestion, Product } from './types';
import { generateBundles, analyzeProductFromImage, analyzeProductFromUrl } from './services/geminiService';
import ProductInput from './components/ProductInput';
import BundleSuggestionCard from './components/BundleSuggestionCard';
import Loader from './components/Loader';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [baseProduct, setBaseProduct] = useState<Product | null>(null);
  const [bundleSuggestions, setBundleSuggestions] = useState<BundleSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleProductAnalysis = useCallback(async (data: { image?: string; url?: string }) => {
    setIsLoading(true);
    setError(null);
    setBundleSuggestions([]);
    setBaseProduct(null);

    try {
      let analyzedProduct: Product;
      if (data.image) {
        analyzedProduct = await analyzeProductFromImage(data.image);
      } else if (data.url) {
        analyzedProduct = await analyzeProductFromUrl(data.url);
      } else {
        throw new Error("Nenhuma imagem ou URL fornecida.");
      }
      
      setBaseProduct(analyzedProduct);

      const bundles = await generateBundles(analyzedProduct);
      setBundleSuggestions(bundles);

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Ocorreu um erro desconhecido.";
      setError(`Falha ao processar a solicitação. Motivo: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const resetState = () => {
    setBaseProduct(null);
    setBundleSuggestions([]);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex items-center space-x-3">
           <div className="bg-indigo-600 p-2 rounded-lg">
             <SparklesIcon className="h-6 w-6 text-white" />
           </div>
           <h1 className="text-2xl font-bold text-gray-900">Gerador de Pacotes de Produtos IA</h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Coluna de Controle */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-md space-y-6 h-fit">
            <h2 className="text-xl font-semibold text-gray-800">Adicionar Produto Base</h2>
            <p className="text-sm text-gray-500">Forneça uma imagem ou link de um produto para que a IA gere sugestões de pacotes de vendas.</p>
            <ProductInput onSubmit={handleProductAnalysis} isLoading={isLoading} />
            {baseProduct && !isLoading && (
              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Produto Analisado</h3>
                <div className="flex flex-col items-center text-center p-4 border rounded-lg bg-gray-50">
                    <img src={baseProduct.imageUrl} alt={baseProduct.name} className="w-24 h-24 object-cover rounded-md mb-3" />
                    <p className="font-semibold text-gray-900">{baseProduct.name}</p>
                    <p className="text-sm text-indigo-600 font-medium">R$ {baseProduct.priceBRL.toFixed(2)}</p>
                    <button onClick={resetState} className="mt-4 text-sm text-red-500 hover:text-red-700 font-medium">Limpar</button>
                </div>
              </div>
            )}
          </div>

          {/* Coluna de Sugestões */}
          <div className="lg:col-span-2">
             <h2 className="text-xl font-semibold text-gray-800 mb-4 px-1">Sugestões de Pacotes Gerados</h2>
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
                  <strong className="font-bold">Ocorreu um erro: </strong>
                  <span className="block sm:inline">{error}</span>
                </div>
              )}
              {isLoading ? (
                <div className="flex justify-center items-center h-96 bg-white rounded-xl shadow-md">
                    <Loader />
                </div>
              ) : bundleSuggestions.length > 0 ? (
                <div className="space-y-6">
                    {bundleSuggestions.map((bundle, index) => (
                        <BundleSuggestionCard key={index} bundle={bundle} />
                    ))}
                </div>
              ) : !error && (
                <div className="flex flex-col justify-center items-center h-96 bg-white rounded-xl shadow-md text-center p-6">
                    <div className="bg-gray-100 p-4 rounded-full">
                      <SparklesIcon className="h-10 w-10 text-indigo-500"/>
                    </div>
                    <p className="mt-5 text-lg font-medium text-gray-700">As sugestões de pacotes aparecerão aqui</p>
                    <p className="text-sm text-gray-500">Adicione um produto para começar.</p>
                </div>
              )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

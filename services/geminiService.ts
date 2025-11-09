
import { GoogleGenAI, Type } from "@google/genai";
import type { BundleSuggestion, Product } from '../types';

// A inicialização do cliente da API foi movida para uma função para ser chamada sob demanda.
// Isso evita que a aplicação quebre no carregamento se a API_KEY não estiver presente.
function getAiClient() {
  const API_KEY = process.env.API_KEY;
  if (!API_KEY) {
    throw new Error("A variável de ambiente API_KEY não está configurada. Adicione-a nas configurações de ambiente do seu projeto (ex: Vercel).");
  }
  return new GoogleGenAI({ apiKey: API_KEY });
}

const productSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Nome claro e conciso do produto.' },
    category: { type: Type.STRING, description: 'Categoria principal do produto (ex: Eletrônicos, Vestuário).' },
    priceBRL: { type: Type.NUMBER, description: 'Preço estimado de venda do produto em Reais (BRL).' },
    profitMarginPercentage: { type: Type.NUMBER, description: 'Margem de lucro estimada para o produto, em porcentagem (ex: 30 para 30%).' },
    description: { type: Type.STRING, description: 'Uma descrição curta e atrativa do produto, com até 50 palavras.' },
    imageUrl: { type: Type.STRING, description: 'Use uma URL de placeholder da https://picsum.photos para a imagem do produto. Use 200x200.' }
  },
  required: ['name', 'category', 'priceBRL', 'profitMarginPercentage', 'description', 'imageUrl']
};

const bundleSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      bundleName: { type: Type.STRING, description: 'Um nome criativo e atraente para o pacote.' },
      products: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: 'Nome do produto no pacote.' },
            priceBRL: { type: Type.NUMBER, description: 'Preço individual do produto em BRL.' },
            imageUrl: { type: Type.STRING, description: 'URL de placeholder da https://picsum.photos (200x200) para a imagem do produto.' }
          },
          required: ['name', 'priceBRL', 'imageUrl']
        }
      },
      totalPriceBRL: { type: Type.NUMBER, description: 'Preço total do pacote, possivelmente com um pequeno desconto.' },
      totalProfitMarginPercentage: { type: Type.NUMBER, description: 'Margem de lucro combinada estimada para o pacote.' },
      rationale: { type: Type.STRING, description: 'Uma justificativa de marketing curta e convincente explicando por que este pacote é uma boa oferta para o cliente.' }
    },
    required: ['bundleName', 'products', 'totalPriceBRL', 'totalProfitMarginPercentage', 'rationale']
  }
};

async function analyzeProduct(promptContent: any): Promise<Product> {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptContent,
        config: {
          responseMimeType: "application/json",
          responseSchema: productSchema
        }
    });

    const parsedJson = JSON.parse(response.text);
    return parsedJson as Product;
}

export const analyzeProductFromImage = async (base64Image: string): Promise<Product> => {
  const prompt = `Você é um analista de e-commerce especialista. Analise a imagem deste produto e extraia as informações solicitadas no formato JSON. Seja realista com preços e margens para o mercado brasileiro.`;
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Image,
    },
  };
  const textPart = { text: prompt };
  
  return analyzeProduct({ parts: [textPart, imagePart] });
};

export const analyzeProductFromUrl = async (url: string): Promise<Product> => {
  const prompt = `Você é um analista de e-commerce especialista. A URL a seguir é de um produto em um marketplace: ${url}. Você NÃO PODE acessar a internet, então analise a ESTRUTURA e o TEXTO da URL para inferir o nome do produto, categoria e outras características. Com base nessa inferência, extraia as informações solicitadas no formato JSON. Seja realista com preços e margens para o mercado brasileiro.`;
  return analyzeProduct(prompt);
};


export const generateBundles = async (baseProduct: Product): Promise<BundleSuggestion[]> => {
    const ai = getAiClient();
    const prompt = `
      Você é um estrategista de e-commerce de elite, mestre em criar pacotes de produtos (bundles) que maximizam o valor para o cliente e aumentam o ticket médio (AOV). Sua especialidade é a sinergia entre produtos.
      
      Produto de Referência (Importado pelo usuário):
      ${JSON.stringify(baseProduct, null, 2)}
      
      Sua missão é criar 3 pacotes de produtos distintos e altamente coerentes, partindo do produto de referência.
      
      Regras Essenciais para garantir a coerência:
      1.  **Sinergia Máxima:** Cada produto adicionado ao pacote DEVE ser um complemento direto e lógico ao produto de referência. Pense em "o que mais o cliente precisa para usar este produto?" ou "qual acessório melhora a experiência com este produto?".
      2.  **Relevância de Categoria:** Os produtos adicionais devem pertencer à mesma categoria do produto de referência ou a uma categoria diretamente adjacente e relevante. (Ex: para um smartphone, acessórios de celular; para um tênis de corrida, meias esportivas). Evite combinações aleatórias.
      3.  **Análise de Cliente:** Considere o perfil do cliente que compraria o produto de referência e sugira itens que ele valorizaria.
      
      Instruções para cada um dos 3 pacotes:
      -   **Nome Criativo:** Crie um nome de pacote que comunique o benefício (ex: "Kit Performance Total", "Combo Essencial Gamer").
      -   **Produtos Adicionais (1-2):** Adicione 1 ou 2 produtos complementares, seguindo as regras de sinergia acima. Para cada produto, defina um nome, preço realista para o mercado brasileiro e uma imagem de placeholder da picsum.photos.
      -   **Preço com Desconto:** Calcule o preço total do pacote, aplicando um desconto atrativo entre 5% e 10% sobre a soma dos preços individuais.
      -   **Margem de Lucro:** Calcule a margem de lucro total estimada para o pacote, considerando as margens individuais.
      -   **Justificativa Persuasiva:** Escreva uma justificativa de marketing curta, explicando o valor da combinação e o porquê de ser uma compra inteligente para o cliente.
      
      Formato da Resposta: Responda estritamente com um array JSON válido que corresponda ao schema fornecido. Não inclua texto ou explicações fora do JSON.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: bundleSchema,
            temperature: 0.7,
        },
    });

    const parsedJson = JSON.parse(response.text);
    return parsedJson as BundleSuggestion[];
};


export interface Product {
  name: string;
  priceBRL: number;
  imageUrl: string;
  category?: string;
  profitMarginPercentage?: number;
  description?: string;
}

export interface BundleSuggestion {
  bundleName: string;
  products: Product[];
  totalPriceBRL: number;
  totalProfitMarginPercentage: number;
  rationale: string;
}

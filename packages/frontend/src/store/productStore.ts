import { create } from 'zustand';

import { createProduct, getProducts } from '../services/api';
import type { Product } from '../types';

export interface ProductView extends Product {
  priceCategory: 'cheap' | 'medium' | 'expensive';
  searchableText: string;
  stockStatus: 'out' | 'low' | 'available';
}

export interface ProductFilters {
  priceFilter: string;
  searchTerm: string;
  stockFilter: string;
}

interface ProductStore {
  error: string | null;
  filters: ProductFilters;
  loading: boolean;
  products: ProductView[];
  setFilters: (partialFilters: Partial<ProductFilters>) => void;
  resetFilters: () => void;
  fetchProducts: () => Promise<void>;
  addProduct: (
    payload: Pick<Product, 'name'> & { price?: number | string; stock?: number | string }
  ) => Promise<Product>;
}

const INITIAL_FILTERS: ProductFilters = { priceFilter: '', searchTerm: '', stockFilter: '' };

const processProducts = (products: Product[]): ProductView[] =>
  products.map((item) => ({
    ...item,
    priceCategory: item.price < 50 ? 'cheap' : item.price < 100 ? 'medium' : 'expensive',
    searchableText: `${item.name.toLowerCase()} ${item.price} ${item.stock}`,
    stockStatus: item.stock === 0 ? 'out' : item.stock < 10 ? 'low' : 'available'
  }));

export const useProductStore = create<ProductStore>((set, get) => ({
  error: null,
  filters: INITIAL_FILTERS,
  loading: false,
  products: [],
  setFilters: (partialFilters) => set((state) => ({ filters: { ...state.filters, ...partialFilters } })),
  resetFilters: () => set({ filters: INITIAL_FILTERS }),
  fetchProducts: async () => {
    set({ error: null, loading: true });
    try {
      set({ loading: false, products: processProducts(await getProducts()) });
    } catch (error_: unknown) {
      set({ error: error_ instanceof Error ? error_.message : 'Failed to load products', loading: false });
      throw error_;
    }
  },
  addProduct: async (payload) => {
    set({ error: null, loading: true });
    try {
      const created = await createProduct(payload);
      await get().fetchProducts();
      set({ loading: false });
      return created;
    } catch (error_: unknown) {
      const message = error_ instanceof Error ? error_.message : 'Failed to create product';
      set({ error: message, loading: false });
      throw error_;
    }
  }
}));

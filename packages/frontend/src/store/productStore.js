import { create } from 'zustand';

import { createProduct, getProducts } from '../services/api';

const INITIAL_FILTERS = {
  priceFilter: '',
  searchTerm: '',
  stockFilter: ''
};

export const useProductStore = create((set, get) => ({
  error: null,
  filters: INITIAL_FILTERS,
  loading: false,
  products: [],

  setFilters: (partialFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...partialFilters }
    })),

  resetFilters: () => set({ filters: INITIAL_FILTERS }),

  fetchProducts: async () => {
    set({ error: null, loading: true });
    try {
      const data = await getProducts();
      const processed = data.map((item) => ({
        ...item,
        priceCategory: item.price < 50 ? 'cheap' : item.price < 100 ? 'medium' : 'expensive',
        searchableText: `${item.name.toLowerCase()} ${item.price} ${item.stock}`,
        stockStatus: item.stock === 0 ? 'out' : item.stock < 10 ? 'low' : 'available'
      }));
      set({ loading: false, products: processed });
    } catch (error_) {
      set({
        error: error_.response?.data?.error || 'Failed to load products',
        loading: false
      });
    }
  },

  addProduct: async (payload) => {
    set({ error: null, loading: true });
    try {
      const created = await createProduct(payload);
      await get().fetchProducts();
      set({ loading: false });
      return created;
    } catch (error_) {
      const message = error_.response?.data?.error || 'Failed to create product';
      set({ error: message, loading: false });
      throw error_;
    }
  }
}));

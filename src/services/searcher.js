// src/services/search.js
import api from './api';
import { defineStore } from 'pinia';
import { searchProducts } from '@/services/search';


export function searchProducts(params) {
  // params: { q, category_id, price_min, price_max, rating_min, sort, page, per_page }
  return api.get('/search', { params });
}
 

export const useSearchStore = defineStore('search', {
  state: () => ({
    open: false,
    q: '',
    category_id: null,
    price_min: null,
    price_max: null,
    rating_min: null,
    sort: 'relevance', // 'price_asc' | 'price_desc' | 'rating_desc' | 'newest'
    page: 1,
    per_page: 20,
    loading: false,
    results: [],       // array de productos
    total: 0,
    categories: [],    // opcional: para mostrar chips/lista
  }),
  actions: {
    setOpen(val){ this.open = val; },
    resetPage(){ this.page = 1; this.results = []; },
    async fetch() {
      this.loading = true;
      try {
        const { data } = await searchProducts({
          q: this.q || null,
          category_id: this.category_id || null,
          price_min: this.price_min || null,
          price_max: this.price_max || null,
          rating_min: this.rating_min || null,
          sort: this.sort,
          page: this.page,
          per_page: this.per_page,
        });
        // backend devuelve { data, total, categories? }
        if (this.page === 1) this.results = data.data;
        else this.results.push(...data.data);
        this.total = data.total;
        if (data.categories) this.categories = data.categories;
      } finally {
        this.loading = false;
      }
    },
    async searchFromStart(){
      this.page = 1;
      this.results = [];
      await this.fetch();
    },
    async loadMore(){
      if (this.results.length >= this.total) return;
      this.page += 1;
      await this.fetch();
    }
  }
});

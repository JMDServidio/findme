// src/stores/search.js
import { defineStore } from 'pinia';
import api from '@/services/api'; // tu instancia axios

export const useSearchStore = defineStore('search', {
  state: () => ({
    open: false,

    // filtros / query
    q: '',
    category_id: null,
    price_min: null,
    price_max: null,
    rating_min: null,
    sort: 'relevance', // 'price_asc' | 'price_desc' | 'rating_desc' | 'newest'

    // paginación
    page: 1,
    per_page: 20,

    // data
    loading: false,
    results: [],
    total: 0,
    categories: [],
  }),

  actions: {
    setOpen(v) { this.open = v; },
    resetPage(){ this.page = 1; this.results = []; },

    async fetch() {
      this.loading = true;
      try {
        const { data } = await api.get('/search', {
          params: {
            q: this.q || null,
            category_id: this.category_id || null,
            price_min: this.price_min ?? null,
            price_max: this.price_max ?? null,
            rating_min: this.rating_min ?? null,
            sort: this.sort,
            page: this.page,
            per_page: this.per_page,
          }
        });

        // backend esperado: { data: [...], total: n, categories?: [...] }
        const items = Array.isArray(data?.data) ? data.data : [];
        if (this.page === 1) this.results = items;
        else this.results.push(...items);

        this.total = Number(data?.total ?? items.length);
        if (Array.isArray(data?.categories)) this.categories = data.categories;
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

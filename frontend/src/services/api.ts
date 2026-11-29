import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
});

export const marketService = {
  getOverview: () => api.get('/market/overview').then(res => res.data),
  getIndices: () => api.get('/market/indices').then(res => res.data),
  getStocks: (sector?: string, search?: string) => 
    api.get('/stocks', { params: { sector, search } }).then(res => res.data),
  getStockDetail: (symbol: string, period = '1mo', interval = '1d') =>
    api.get(`/stocks/${symbol}`, { params: { period, interval } }).then(res => res.data),
  getNews: (category?: string, sector?: string, sentiment?: string) =>
    api.get('/news', { params: { category, sector, sentiment } }).then(res => res.data),
  getGoldForex: () => api.get('/gold-forex').then(res => res.data),
  getCompanyIntelligence: (symbol: string) =>
    api.get(`/companies/${symbol}/intelligence`).then(res => res.data),
  getSectors: () => api.get('/sectors').then(res => res.data),
  getRisk: (symbol: string) => api.get(`/risk/${symbol}`).then(res => res.data),
  getPredictions: (symbol: string) => api.get(`/predictions/${symbol}`).then(res => res.data),
  getModelPerformance: () => api.get('/model/performance').then(res => res.data),
  getDataSources: () => api.get('/data-sources').then(res => res.data),
  analyzeCustomText: (text: string) => api.post('/ai/sentiment', { text }).then(res => res.data),
};

export default api;

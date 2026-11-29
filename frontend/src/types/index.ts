export type MarketDataStatus = 'LIVE' | 'DELAYED' | 'LAST CLOSE' | 'HISTORICAL' | 'DEMO' | 'UNAVAILABLE';

export interface MarketIndex {
  symbol: string;
  name: string;
  unit?: string;
  current_value: number;
  change: number;
  change_pct: number;
  day_high?: number;
  day_low?: number;
  data_provider: string;
  data_status: MarketDataStatus;
  market_data_timestamp?: string;
  fetched_at: string;
}

export interface StockSummary {
  name: string;
  symbol: string;
  bse_code?: string;
  sector: string;
  current_price: number;
  change: number;
  change_pct: number;
  volume: number;
  data_status: MarketDataStatus;
  data_provider: string;
  market_data_timestamp?: string;
  fetched_at?: string;
}

export interface SentimentAnalysis {
  sentiment: 'positive' | 'negative' | 'neutral';
  positive_score: number;
  negative_score: number;
  neutral_score: number;
  confidence: number;
  impact_classification: string;
  explanation: string;
  affected_companies: string[];
  affected_sectors: string[];
  model: string;
}

export interface MarketTransmission {
  category: string;
  impact_type: string;
  explanation: string;
  affected_sectors: string[];
  affected_symbols: string[];
}

export interface NewsArticle {
  id: number;
  title: string;
  clean_title: string;
  content: string;
  source: string;
  publisher?: string;
  url: string;
  category: string;
  published_at: string;
  data_status: string;
  sentiment?: SentimentAnalysis;
  market_transmission?: MarketTransmission;
}

export interface GoldForexItem {
  pair: string;
  name: string;
  unit?: string;
  source_instrument?: string;
  usd_inr_conversion_rate?: number;
  current_value: number;
  change: number;
  change_pct: number;
  historical_trend: { date: string; value: number }[];
  data_provider: string;
  data_status: MarketDataStatus;
  market_data_timestamp?: string;
  fetched_at: string;
}

export interface TechnicalIndicators {
  sma_20?: number;
  sma_50?: number;
  sma_200?: number;
  ema_12?: number;
  ema_26?: number;
  rsi_14?: number;
  macd?: number;
  macd_signal?: number;
  macd_hist?: number;
  bollinger_upper?: number;
  bollinger_middle?: number;
  bollinger_lower?: number;
  detected_patterns: { pattern: string; bias: string; explanation: string }[];
}

export interface ResearchSignal {
  company_symbol: string;
  company_name: string;
  signal: 'BUY WATCH' | 'HOLD' | 'SELL / AVOID';
  confidence: number;
  supporting_factors: string[];
  negative_factors: string[];
  technical_evidence: Record<string, any>;
  news_evidence: Record<string, any>;
  timestamp: string;
  data_quality_status: string;
}

export interface ModelPerformanceData {
  model_name: string;
  version: string;
  dataset_name: string;
  sample_count: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  confusion_matrix: number[][];
  per_class_metrics: Record<string, { precision: number; recall: number; f1_score: number; support: number }>;
  avg_inference_latency_ms: number;
  methodology: string;
}

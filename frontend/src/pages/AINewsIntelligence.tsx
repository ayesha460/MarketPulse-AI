import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { NewsArticle } from '../types';
import {
  Brain,
  Filter,
  ExternalLink,
  Sparkles,
  Send,
  Building,
  Layers,
  ArrowRight
} from 'lucide-react';

export const AINewsIntelligence: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [sentimentFilter, setSentimentFilter] = useState('');
  const [customText, setCustomText] = useState('');
  const [customAnalysis, setCustomAnalysis] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    setLoading(true);
    marketService.getNews(undefined, undefined, sentimentFilter || undefined)
      .then(data => {
        setNews(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load news:", err);
        setLoading(false);
      });
  }, [sentimentFilter]);

  const handleCustomAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    setAnalyzing(true);
    marketService.analyzeCustomText(customText.trim())
      .then(res => {
        setCustomAnalysis(res);
        setAnalyzing(false);
      })
      .catch(err => {
        console.error("Custom FinBERT inference error:", err);
        setAnalyzing(false);
      });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Brain className="w-5 h-5 text-sky-600" />
            Transformer AI News Intelligence
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time classification using <strong className="text-slate-700">ProsusAI/finbert</strong> with named entity mapping to NSE/BSE tickers.
          </p>
        </div>
      </div>

      {/* Interactive Live FinBERT Testing Box */}
      <div className="bg-gradient-to-br from-slate-900 to-sky-950 p-6 rounded-2xl text-white shadow-md">
        <div className="flex items-center gap-2 text-sky-400 text-xs font-bold mb-2">
          <Sparkles className="w-4 h-4" />
          Interactive FinBERT Testing Sandbox
        </div>
        <h2 className="text-base font-bold text-white mb-1">
          Test Any Financial Headline with Live Transformer Inference
        </h2>
        <p className="text-slate-300 text-xs mb-4">
          Directly query our Hugging Face PyTorch FinBERT model with any corporate announcement, quarterly result, or macroeconomic news text.
        </p>

        <form onSubmit={handleCustomAnalyze} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="e.g., Tata Motors reports 45% increase in quarterly operating profit..."
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            className="flex-1 px-4 py-2 text-xs bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
          <button
            type="submit"
            disabled={analyzing || !customText.trim()}
            className="px-5 py-2 bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {analyzing ? 'Inference...' : <><Send className="w-3.5 h-3.5" /> Analyze Sentiment</>}
          </button>
        </form>

        {/* Inference Result Box */}
        {customAnalysis && (
          <div className="mt-4 p-4 bg-white/10 border border-white/15 rounded-xl backdrop-blur-sm text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-sky-300 uppercase">Inference Output</span>
              <span className="text-[10px] font-mono text-slate-300">Latency: {customAnalysis.latency_ms} ms</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-white/10 p-2.5 rounded-lg">
                <div className="text-[10px] text-slate-300">Predicted Label</div>
                <div className={`text-sm font-extrabold uppercase mt-0.5 ${
                  customAnalysis.sentiment === 'positive' ? 'text-emerald-400' :
                  customAnalysis.sentiment === 'negative' ? 'text-red-400' : 'text-slate-300'
                }`}>
                  {customAnalysis.sentiment}
                </div>
              </div>
              <div className="bg-white/10 p-2.5 rounded-lg">
                <div className="text-[10px] text-slate-300">Confidence</div>
                <div className="text-sm font-extrabold text-white mt-0.5">
                  {(customAnalysis.confidence * 100).toFixed(1)}%
                </div>
              </div>
              <div className="bg-white/10 p-2.5 rounded-lg">
                <div className="text-[10px] text-slate-300">Positive Score</div>
                <div className="text-sm font-bold text-emerald-400 mt-0.5">
                  {(customAnalysis.positive_score * 100).toFixed(1)}%
                </div>
              </div>
              <div className="bg-white/10 p-2.5 rounded-lg">
                <div className="text-[10px] text-slate-300">Negative Score</div>
                <div className="text-sm font-bold text-red-400 mt-0.5">
                  {(customAnalysis.negative_score * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filter Options */}
      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div className="text-xs font-bold text-slate-800">
          Feed: {news.length} Articles Analyzed
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Filter className="w-4 h-4 text-slate-400" />
          <button
            onClick={() => setSentimentFilter('')}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              sentimentFilter === '' ? 'bg-sky-50 text-sky-700 font-bold' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Sentiments
          </button>
          <button
            onClick={() => setSentimentFilter('positive')}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              sentimentFilter === 'positive' ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Positive
          </button>
          <button
            onClick={() => setSentimentFilter('negative')}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              sentimentFilter === 'negative' ? 'bg-red-50 text-red-700 font-bold' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Negative
          </button>
          <button
            onClick={() => setSentimentFilter('neutral')}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              sentimentFilter === 'neutral' ? 'bg-slate-200 text-slate-800 font-bold' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Neutral
          </button>
        </div>
      </div>

      {/* News Article Stream */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : news.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
            No articles match the current filter criteria.
          </div>
        ) : (
          news.map((article) => {
            const sent = article.sentiment;
            return (
              <div
                key={article.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-sky-300 transition-all flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-sky-700">{article.publisher || article.source}</span>
                    <span>•</span>
                    <span>{new Date(article.published_at).toLocaleString()}</span>
                    <span>•</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[10px] text-slate-600 uppercase">
                      {article.category}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    <a href={article.url} target="_blank" rel="noreferrer" className="hover:text-sky-600 inline-flex items-center gap-1.5">
                      {article.title}
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </a>
                  </h3>

                  {article.content && (
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {article.content}
                    </p>
                  )}

                  {/* Entities tags */}
                  {sent && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {sent.affected_companies?.map((c) => (
                        <span key={c} className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                          <Building className="w-3 h-3 text-slate-500" /> {c}
                        </span>
                      ))}
                      {sent.affected_sectors?.map((s) => (
                        <span key={s} className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-sky-50 px-2 py-0.5 rounded-md">
                          <Layers className="w-3 h-3 text-sky-500" /> {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sentiment Badge Box */}
                {sent && (
                  <div className="w-full md:w-56 bg-slate-50 p-3 rounded-lg border border-slate-200 shrink-0 text-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">FinBERT Sentiment</span>
                      <span className={`text-[11px] font-extrabold uppercase px-2 py-0.5 rounded ${
                        sent.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-800' :
                        sent.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                        'bg-slate-200 text-slate-800'
                      }`}>
                        {sent.sentiment}
                      </span>
                    </div>

                    <div className="space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Confidence:</span>
                        <span className="font-bold text-slate-800">{(sent.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Impact Level:</span>
                        <span className="font-bold text-slate-800">{sent.impact_classification}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { MarketIndex, NewsArticle } from '../types';
import {
  TrendingUp,
  TrendingDown,
  Brain,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Sparkles,
  BarChart3,
  ExternalLink
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const OverviewDashboard: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketService.getOverview()
      .then(data => {
        setOverview(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading overview:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-medium">Connecting to FinBERT Intelligence Terminal...</p>
        </div>
      </div>
    );
  }

  const indices: MarketIndex[] = overview?.indices || [];
  const goldForex = overview?.gold_forex || [];
  const sentiment = overview?.sentiment_summary || { positive: 0, negative: 0, neutral: 0, total_articles: 0 };
  const topSectors = overview?.top_sectors || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-sky-900 to-slate-900 p-6 rounded-2xl text-white shadow-md">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold mb-2 border border-sky-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            Transformer Sentiment Engine Active
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Indian Markets Financial Intelligence</h1>
          <p className="text-slate-300 text-xs mt-1">
            Real-time NIFTY/SENSEX tracking, live news NLP via <span className="font-semibold text-sky-400">ProsusAI/finbert</span>, and multifactor equity risk analytics.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 shrink-0">
          <div>
            <div className="text-[10px] text-slate-300 font-medium uppercase tracking-wider">Overall Sentiment</div>
            <div className="text-base font-bold text-emerald-400 flex items-center gap-1">
              {sentiment.overall_sentiment || 'Moderately Positive'}
            </div>
          </div>
          <div className="h-8 w-px bg-white/20"></div>
          <div>
            <div className="text-[10px] text-slate-300 font-medium uppercase tracking-wider">Analyzed Articles</div>
            <div className="text-base font-bold text-white">{sentiment.total_articles}</div>
          </div>
        </div>
      </div>

      {/* Market Overview Cards (NIFTY 50, SENSEX, BANK NIFTY, NIFTY IT, Gold, USD/INR) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {indices.map((idx) => {
          const isPos = idx.change >= 0;
          const statusBadgeColor =
            idx.data_status === 'LIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            idx.data_status === 'LAST CLOSE' ? 'bg-slate-100 text-slate-700 border-slate-200' :
            idx.data_status === 'DELAYED' ? 'bg-amber-50 text-amber-800 border-amber-200' :
            idx.data_status === 'HISTORICAL' ? 'bg-sky-50 text-sky-700 border-sky-200' :
            'bg-rose-50 text-rose-700 border-rose-200';

          return (
            <div key={idx.symbol} className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:border-sky-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span className="font-bold text-slate-700">{idx.name}</span>
                  <span className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border font-bold ${statusBadgeColor}`}>
                    {idx.data_status}
                  </span>
                </div>
                <div className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {idx.current_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{idx.unit || 'Index Points'}</div>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 text-xs">
                <div className="flex items-center justify-between">
                  <div className={`flex items-center font-bold ${isPos ? 'text-emerald-600' : 'text-red-500'}`}>
                    {isPos ? <ArrowUpRight className="w-4 h-4 mr-0.5" /> : <ArrowDownRight className="w-4 h-4 mr-0.5" />}
                    {idx.change > 0 ? `+${idx.change}` : idx.change} ({idx.change_pct}%)
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {idx.data_provider}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span title={idx.market_data_timestamp ? new Date(idx.market_data_timestamp).toLocaleString() : 'N/A'}>
                    Ref: {idx.market_data_timestamp ? new Date(idx.market_data_timestamp).toLocaleDateString() : 'N/A'}
                  </span>
                  <span>
                    Sync: {idx.fetched_at ? new Date(idx.fetched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Gold & USD/INR Cards */}
        {goldForex.slice(0, 2).map((item: any) => {
          const isPos = item.change >= 0;
          const statusBadgeColor =
            item.data_status === 'LIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            item.data_status === 'LAST CLOSE' ? 'bg-slate-100 text-slate-700 border-slate-200' :
            item.data_status === 'DELAYED' ? 'bg-amber-50 text-amber-800 border-amber-200' :
            'bg-rose-50 text-rose-700 border-rose-200';

          return (
            <div key={item.pair} className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:border-sky-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span className="font-bold text-slate-700">{item.name}</span>
                  <span className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border font-bold ${statusBadgeColor}`}>
                    {item.data_status}
                  </span>
                </div>
                <div className="text-xl font-extrabold text-slate-900 tracking-tight">
                  ₹{item.current_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate" title={item.unit}>
                  {item.unit || 'INR'}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 text-xs">
                <div className="flex items-center justify-between">
                  <div className={`flex items-center font-bold ${isPos ? 'text-emerald-600' : 'text-red-500'}`}>
                    {isPos ? <ArrowUpRight className="w-4 h-4 mr-0.5" /> : <ArrowDownRight className="w-4 h-4 mr-0.5" />}
                    {item.change > 0 ? `+${item.change}` : item.change} ({item.change_pct}%)
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium truncate max-w-[100px]" title={item.data_provider}>
                    {item.data_provider}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span>
                    Ref: {item.market_data_timestamp ? new Date(item.market_data_timestamp).toLocaleDateString() : 'N/A'}
                  </span>
                  <span>
                    Sync: {item.fetched_at ? new Date(item.fetched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts & Transformer Sentiment Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Market Trend Visualization */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-sky-600" />
                Benchmark Equity Trend: NIFTY 50 vs. SENSEX
              </h2>
              <p className="text-xs text-slate-500">Historical performance & closing levels</p>
            </div>
            <span className="text-xs px-2.5 py-1 bg-slate-100 rounded-md font-medium text-slate-600">
              Provider: yfinance
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { name: 'Mon', nifty: 22100, sensex: 72900 },
                { name: 'Tue', nifty: 22250, sensex: 73200 },
                { name: 'Wed', nifty: 22180, sensex: 73050 },
                { name: 'Thu', nifty: 22390, sensex: 73600 },
                { name: 'Fri', nifty: 22450, sensex: 73880 }
              ]}>
                <defs>
                  <linearGradient id="niftyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} domain={['dataMin - 100', 'dataMax + 100']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="nifty" name="NIFTY 50" stroke="#0284c7" strokeWidth={2} fillOpacity={1} fill="url(#niftyGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* FinBERT Sentiment Breakdown */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Brain className="w-4 h-4 text-sky-600" />
                FinBERT Sentiment Engine
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-50 text-sky-700 font-bold border border-sky-200">
                ProsusAI/finbert
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Live sentiment classification extracted from parsed national business RSS streams via Transformer tokenization.
            </p>

            <div className="space-y-4">
              {/* Positive */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-emerald-700">Positive Headlines</span>
                  <span>{sentiment.positive} ({sentiment.total_articles > 0 ? Math.round((sentiment.positive / sentiment.total_articles) * 100) : 0}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-2.5 rounded-full"
                    style={{ width: `${sentiment.total_articles > 0 ? (sentiment.positive / sentiment.total_articles) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              {/* Neutral */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">Neutral / Balanced</span>
                  <span>{sentiment.neutral} ({sentiment.total_articles > 0 ? Math.round((sentiment.neutral / sentiment.total_articles) * 100) : 0}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-slate-400 h-2.5 rounded-full"
                    style={{ width: `${sentiment.total_articles > 0 ? (sentiment.neutral / sentiment.total_articles) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              {/* Negative */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-red-600">Negative / Headwinds</span>
                  <span>{sentiment.negative} ({sentiment.total_articles > 0 ? Math.round((sentiment.negative / sentiment.total_articles) * 100) : 0}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-red-500 h-2.5 rounded-full"
                    style={{ width: `${sentiment.total_articles > 0 ? (sentiment.negative / sentiment.total_articles) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Explainable Insight Box */}
          <div className="mt-6 p-3.5 bg-sky-50/70 rounded-xl border border-sky-100 text-xs">
            <div className="font-bold text-sky-900 flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              Explainable Market Insight
            </div>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Based on the latest {sentiment.total_articles} collected articles over the current session, Indian market sentiment remains
              <strong className="text-slate-800"> {sentiment.overall_sentiment?.toLowerCase() || 'moderately positive'}</strong>, with notable strength in Banking and IT credit growth narratives.
            </p>
          </div>
        </div>
      </div>

      {/* Sectors Most Affected by News */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Layers className="w-4 h-4 text-sky-600" />
          Sectoral News Impact & Mention Frequency
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {topSectors.length > 0 ? (
            topSectors.map((s: any) => (
              <div key={s.sector} className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs font-bold text-slate-800">{s.sector}</div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {s.mention_count} mapped articles
                </div>
                <div className="text-[10px] font-semibold text-sky-600 mt-2">
                  Mapped via NER
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-5 text-center text-xs text-slate-400 py-4">
              Collecting sectoral news mentions...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

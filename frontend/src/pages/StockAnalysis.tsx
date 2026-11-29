import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { marketService } from '../services/api';
import {
  TrendingUp,
  Brain,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  BarChart2
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const StockAnalysis: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const symbol = searchParams.get('symbol') || 'RELIANCE.NS';
  const [intel, setIntel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('1mo');

  useEffect(() => {
    setLoading(true);
    marketService.getCompanyIntelligence(symbol)
      .then(data => {
        setIntel(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load intelligence:", err);
        setLoading(false);
      });
  }, [symbol, period]);

  const periods = ['1d', '5d', '1mo', '3mo', '6mo', '1y'];

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const comp = intel?.company || {};
  const market = intel?.market_data || {};
  const technicals = intel?.technicals || {};
  const risk = intel?.risk_analytics || {};
  const signal = intel?.research_signal || {};
  const recentNews = intel?.recent_news || [];
  const candles = market?.candles || [];

  const isPos = (market.change || 0) >= 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header and Company Identity */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{comp.name || symbol}</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 font-mono text-xs font-bold border border-sky-200">
              {symbol}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
              {comp.sector}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Exchange: NSE India {comp.bse_code ? `| BSE Code: ${comp.bse_code}` : ''} | Real-time AI Sentiment & Technical Indicators
          </p>
        </div>

        {/* Current Price Box */}
        <div className="flex items-baseline gap-3 text-right">
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
            ₹{market.current_price?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className={`text-sm font-bold flex items-center ${isPos ? 'text-emerald-600' : 'text-red-500'}`}>
            {isPos ? <ArrowUpRight className="w-4 h-4 mr-0.5" /> : <ArrowDownRight className="w-4 h-4 mr-0.5" />}
            {market.change > 0 ? `+${market.change}` : market.change} ({market.change_pct}%)
          </div>
        </div>
      </div>

      {/* Main Chart Area */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-900">Historical Price Movement</h2>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
              {market.data_status || 'LIVE'}
            </span>
          </div>

          {/* Timeframe Buttons */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {periods.map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                  period === p ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={candles}>
              <defs>
                <linearGradient id="stockPriceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} />
              <YAxis stroke="#94a3b8" fontSize={10} domain={['dataMin - 10', 'dataMax + 10']} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
              />
              <Area type="monotone" dataKey="close" name="Close Price (₹)" stroke="#0284c7" strokeWidth={2} fillOpacity={1} fill="url(#stockPriceGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Research Signal, Technicals, and Risk Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* AI Research Signal */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Brain className="w-4 h-4 text-sky-600" />
                AI Research Signal
              </h2>
              <span className={`text-xs font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                signal.signal === 'BUY WATCH' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                signal.signal === 'SELL / AVOID' ? 'bg-red-100 text-red-800 border border-red-300' :
                'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                {signal.signal || 'HOLD'}
              </span>
            </div>

            <div className="text-xs text-slate-500 mb-4">
              Signal Confidence: <span className="font-bold text-slate-800">{Math.round((signal.confidence || 0.6) * 100)}%</span>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-700">Key Supporting Factors:</div>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {(signal.supporting_factors || []).map((f: string, i: number) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {signal.negative_factors && signal.negative_factors.length > 0 && (
                <>
                  <div className="text-xs font-bold text-slate-700 pt-2">Risk / Caution Factors:</div>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {signal.negative_factors.map((f: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400">
            * Educational model signal. Combines FinBERT text sentiment, RSI, MACD, and volatility. Not financial advice.
          </div>
        </div>

        {/* Technical Indicators */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-sky-600" />
            Technical Indicators
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">RSI (14-day)</span>
              <span className="font-mono font-bold text-slate-800">{technicals.rsi_14 ?? 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">SMA 20</span>
              <span className="font-mono font-bold text-slate-800">₹{technicals.sma_20 ?? 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">SMA 50</span>
              <span className="font-mono font-bold text-slate-800">₹{technicals.sma_50 ?? 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">MACD Histogram</span>
              <span className={`font-mono font-bold ${(technicals.macd_hist || 0) >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {technicals.macd_hist ?? 'N/A'}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Bollinger Upper</span>
              <span className="font-mono font-bold text-slate-800">₹{technicals.bollinger_upper ?? 'N/A'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Bollinger Lower</span>
              <span className="font-mono font-bold text-slate-800">₹{technicals.bollinger_lower ?? 'N/A'}</span>
            </div>
          </div>

          {/* Candlestick Patterns */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-700 mb-2">Detected Candle Patterns:</div>
            {technicals.detected_patterns && technicals.detected_patterns.length > 0 ? (
              technicals.detected_patterns.map((p: any, i: number) => (
                <div key={i} className="p-2 bg-slate-50 rounded-lg text-xs mb-1.5 border border-slate-200">
                  <span className="font-bold text-slate-800">{p.pattern}</span>: {p.explanation}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No major reversal candle pattern detected in recent bars.</p>
            )}
          </div>
        </div>

        {/* Risk Analytics */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-sky-600" />
                Risk Analytics Profile
              </h2>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                risk.risk_classification === 'High' ? 'bg-red-100 text-red-700' :
                risk.risk_classification === 'Low' ? 'bg-emerald-100 text-emerald-700' :
                'bg-amber-100 text-amber-700'
              }`}>
                {risk.risk_classification || 'Moderate'} Risk
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Annualized Volatility</span>
                <span className="font-mono font-bold text-slate-800">{risk.historical_volatility}%</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Maximum Drawdown</span>
                <span className="font-mono font-bold text-red-600">-{risk.max_drawdown}%</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Daily Return Std Dev</span>
                <span className="font-mono font-bold text-slate-800">{risk.daily_returns_std}%</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">Risk Score</span>
                <span className="font-mono font-bold text-slate-800">{risk.risk_score} / 100</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-lg text-[11px] text-slate-600 border border-slate-200">
            {risk.methodology_notes}
          </div>
        </div>
      </div>

      {/* Relevant News for Company */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 mb-3">
          Company News & FinBERT Sentiments ({recentNews.length} articles linked)
        </h2>
        {recentNews.length > 0 ? (
          <div className="space-y-2">
            {recentNews.map((n: any) => (
              <div key={n.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                <div>
                  <a href={n.url} target="_blank" rel="noreferrer" className="font-semibold text-slate-800 hover:text-sky-600">
                    {n.title}
                  </a>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {new Date(n.published_at).toLocaleDateString()}
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                  n.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-700' :
                  n.sentiment === 'negative' ? 'bg-red-100 text-red-700' : 'bg-slate-200 text-slate-700'
                }`}>
                  {n.sentiment}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-3">No direct company news mentions found in current session feed.</p>
        )}
      </div>
    </div>
  );
};

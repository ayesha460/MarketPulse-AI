import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { TrendingUp, Layers, CheckCircle2 } from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const TechnicalAnalysisPage: React.FC = () => {
  const [symbol, setSymbol] = useState('RELIANCE.NS');
  const [tech, setTech] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    marketService.getStockDetail(symbol, '6mo', '1d')
      .then(res => {
        setTech(res);
        setLoading(false);
      })
      .catch(err => {
        console.error("Technical analysis load error:", err);
        setLoading(false);
      });
  }, [symbol]);

  const stocks = ['RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'TATAMOTORS.NS', 'SBIN.NS'];
  const indicators = tech?.technicals || {};
  const candles = tech?.price_data?.candles || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-sky-600" />
            Advanced Technical Indicators & Pattern Scanner
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Rule-based algorithmic pattern detection (Doji, Engulfing, Hammer) with SMA, EMA, MACD, and Bollinger Bands.
          </p>
        </div>

        {/* Stock Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Company:</span>
          <select
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className="py-1.5 px-3 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-bold"
          >
            {stocks.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Main Chart with Volume & Moving Averages */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Price & Volume Chart ({symbol})</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={candles}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} />
              <YAxis yAxisId="price" stroke="#94a3b8" fontSize={10} domain={['dataMin - 10', 'dataMax + 10']} />
              <YAxis yAxisId="vol" orientation="right" stroke="#cbd5e1" fontSize={10} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              <Bar yAxisId="vol" dataKey="volume" fill="#e2e8f0" opacity={0.6} />
              <Line yAxisId="price" type="monotone" dataKey="close" stroke="#0284c7" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Technical Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
          <div className="text-slate-500 font-medium">RSI (14)</div>
          <div className="text-lg font-bold text-slate-900 mt-1">{indicators.rsi_14 ?? 'N/A'}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {indicators.rsi_14 < 35 ? 'Oversold' : indicators.rsi_14 > 70 ? 'Overbought' : 'Neutral Range'}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
          <div className="text-slate-500 font-medium">SMA 20 vs 50</div>
          <div className="text-lg font-bold text-slate-900 mt-1">₹{indicators.sma_20 ?? 'N/A'}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">SMA 50: ₹{indicators.sma_50 ?? 'N/A'}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
          <div className="text-slate-500 font-medium">MACD Histogram</div>
          <div className={`text-lg font-bold mt-1 ${(indicators.macd_hist || 0) >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {indicators.macd_hist ?? 'N/A'}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">MACD: {indicators.macd} | Signal: {indicators.macd_signal}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs">
          <div className="text-slate-500 font-medium">Bollinger Spread</div>
          <div className="text-lg font-bold text-slate-900 mt-1">₹{indicators.bollinger_upper ?? 'N/A'}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Lower: ₹{indicators.bollinger_lower ?? 'N/A'}</div>
        </div>
      </div>
    </div>
  );
};

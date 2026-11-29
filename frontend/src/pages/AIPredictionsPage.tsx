import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { Target, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

export const AIPredictionsPage: React.FC = () => {
  const [symbol, setSymbol] = useState('RELIANCE.NS');
  const [signal, setSignal] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    marketService.getPredictions(symbol)
      .then(res => {
        setSignal(res);
        setLoading(false);
      })
      .catch(err => {
        console.error("Signal load error:", err);
        setLoading(false);
      });
  }, [symbol]);

  const stocks = ['RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'TATAMOTORS.NS', 'SBIN.NS', 'BHARTIARTL.NS'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Target className="w-5 h-5 text-sky-600" />
            AI Research Signals & Explainable Predictions
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Multifactor signal synthesis integrating FinBERT contextual sentiment, price momentum, and volatility boundaries.
          </p>
        </div>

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

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : signal ? (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Generated Signal for</div>
              <h2 className="text-2xl font-bold text-slate-900 mt-0.5">{signal.company_name} ({signal.company_symbol})</h2>
            </div>
            <div className="text-right">
              <div className={`text-base font-extrabold px-4 py-1.5 rounded-lg inline-block uppercase tracking-wider ${
                signal.signal === 'BUY WATCH' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                signal.signal === 'SELL / AVOID' ? 'bg-red-100 text-red-800 border border-red-300' :
                'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                {signal.signal}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Model Confidence: <span className="font-bold text-slate-800">{Math.round((signal.confidence || 0.65) * 100)}%</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Supporting Factors */}
            <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
              <h3 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Supporting Analytical Evidence
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {signal.supporting_factors?.map((f: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Caution Factors */}
            <div className="p-4 bg-red-50/50 rounded-xl border border-red-100">
              <h3 className="text-xs font-bold text-red-900 flex items-center gap-1.5 mb-3">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                Risk & Cautionary Indicators
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {signal.negative_factors && signal.negative_factors.length > 0 ? (
                  signal.negative_factors.map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0"></span>
                      <span>{f}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-slate-500">No elevated risk flags detected for current session.</li>
                )}
              </ul>
            </div>
          </div>

          {/* Mandatory Academic Disclaimer */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800">Academic & Research Transparency:</strong> MarketPulse AI is an educational financial research and analytics platform. Its outputs are model-generated research signals, not personalised financial advice or guaranteed investment recommendations.
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

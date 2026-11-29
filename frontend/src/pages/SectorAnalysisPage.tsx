import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { PieChart, ShieldAlert, Sparkles, Building2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const SectorAnalysisPage: React.FC = () => {
  const [sectors, setSectors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketService.getSectors()
      .then(res => {
        setSectors(res);
        setLoading(false);
      })
      .catch(err => {
        console.error("Sector load error:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <PieChart className="w-5 h-5 text-sky-600" />
          Sectoral Sentiment & Risk Heatmap
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Comparative aggregation of Indian sectoral news volume, FinBERT net sentiment ratio, and exposure classification.
        </p>
      </div>

      {/* Sector Bar Chart */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Sector News Sentiment Distribution</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sectors}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="sector" stroke="#94a3b8" fontSize={10} />
              <YAxis stroke="#94a3b8" fontSize={10} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              <Bar dataKey="positive_count" name="Positive News" fill="#10B981" />
              <Bar dataKey="neutral_count" name="Neutral News" fill="#94A3B8" />
              <Bar dataKey="negative_count" name="Negative News" fill="#EF4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sector Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sectors.map((sec) => (
          <div key={sec.sector} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-slate-900 text-sm">{sec.sector}</h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                sec.risk_level === 'High' ? 'bg-red-100 text-red-700' :
                sec.risk_level === 'Low' ? 'bg-emerald-100 text-emerald-700' :
                'bg-amber-100 text-amber-700'
              }`}>
                {sec.risk_level} Risk
              </span>
            </div>

            <div className="text-xs text-slate-500 mb-3">
              Total Mapped News: <span className="font-bold text-slate-800">{sec.news_count}</span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Sentiment Ratio:</span>
                <span className="font-bold text-slate-800">{sec.sentiment_ratio}</span>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <div className="text-[11px] font-semibold text-slate-600 mb-1">Key Constituents:</div>
                <div className="text-[11px] text-slate-500 line-clamp-2">
                  {sec.companies?.join(', ') || 'N/A'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { GoldForexItem } from '../types';
import { Coins, ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const GoldForexPage: React.FC = () => {
  const [data, setData] = useState<GoldForexItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketService.getGoldForex()
      .then(res => {
        setData(res);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load gold/forex:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Coins className="w-5 h-5 text-sky-600" />
          Gold Prices & Currency Forex Analytics
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Real-time tracking of Gold 24k (INR), USD/INR, EUR/INR, and GBP/INR with historical trend charts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.map((item) => {
          const isPos = item.change >= 0;
          return (
            <div key={item.pair} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{item.name}</h3>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Pair: {item.pair}</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-slate-900">
                    ₹{item.current_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                  <div className={`text-xs font-bold inline-flex items-center ${isPos ? 'text-emerald-600' : 'text-red-500'}`}>
                    {isPos ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
                    {item.change > 0 ? `+${item.change}` : item.change} ({item.change_pct}%)
                  </div>
                </div>
              </div>

              {/* Trend Chart */}
              <div className="h-44 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={item.historical_trend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={10} domain={['dataMin', 'dataMax']} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="value" stroke="#0284c7" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                <span>Provider: {item.data_provider}</span>
                <span className="font-mono text-emerald-600 font-bold uppercase">{item.data_status}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { StockSummary } from '../types';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, ArrowUpRight, ArrowDownRight, ArrowRight, Star } from 'lucide-react';

export const MarketExplorer: React.FC = () => {
  const [stocks, setStocks] = useState<StockSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('mp_watchlist') || '[]');
    } catch {
      return [];
    }
  });

  const navigate = useNavigate();

  const sectors = [
    'All Sectors',
    'Banking',
    'Information Technology',
    'Automobile',
    'Energy',
    'Pharmaceuticals',
    'FMCG',
    'Metals',
    'Infrastructure',
    'Telecommunications'
  ];

  useEffect(() => {
    setLoading(true);
    const sec = selectedSector === 'All Sectors' ? '' : selectedSector;
    marketService.getStocks(sec, search)
      .then(data => {
        setStocks(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load stocks:", err);
        setLoading(false);
      });
  }, [selectedSector, search]);

  const toggleWatchlist = (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let updated;
    if (watchlist.includes(symbol)) {
      updated = watchlist.filter(s => s !== symbol);
    } else {
      updated = [...watchlist, symbol];
    }
    setWatchlist(updated);
    localStorage.setItem('mp_watchlist', JSON.stringify(updated));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Indian Equities Explorer</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            NSE & BSE listed equities tracked for Transformer news sentiment, technical indicators, and valuation.
          </p>
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-lg">
          {stocks.length} Companies Monitored
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search company name, symbol (e.g. Reliance, TCS)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="w-full sm:w-48 py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          >
            {sectors.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stock Cards Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="w-6 h-6 border-2 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 w-10"></th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Sector</th>
                  <th className="py-3 px-4 text-right">Price (₹)</th>
                  <th className="py-3 px-4 text-right">Change</th>
                  <th className="py-3 px-4 text-right">Volume</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stocks.map((stock) => {
                  const isPos = stock.change >= 0;
                  const inWatch = watchlist.includes(stock.symbol);
                  return (
                    <tr
                      key={stock.symbol}
                      onClick={() => navigate(`/stock-analysis?symbol=${encodeURIComponent(stock.symbol)}`)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4" onClick={(e) => toggleWatchlist(stock.symbol, e)}>
                        <Star className={`w-4 h-4 ${inWatch ? 'text-amber-400 fill-amber-400' : 'text-slate-300 hover:text-slate-400'}`} />
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{stock.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {stock.symbol} {stock.bse_code ? `| BSE: ${stock.bse_code}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px]">
                          {stock.sector}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        ₹{stock.current_price?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-right font-bold">
                        <div className={`inline-flex items-center ${isPos ? 'text-emerald-600' : 'text-red-500'}`}>
                          {isPos ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
                          {stock.change > 0 ? `+${stock.change}` : stock.change} ({stock.change_pct}%)
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        {stock.volume?.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold border ${
                          stock.data_status === 'LIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          stock.data_status === 'LAST CLOSE' ? 'bg-slate-100 text-slate-700 border-slate-200' :
                          stock.data_status === 'DELAYED' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                          stock.data_status === 'HISTORICAL' ? 'bg-sky-50 text-sky-700 border-sky-200' :
                          'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {stock.data_status || 'LAST CLOSE'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button className="text-sky-600 hover:text-sky-700 font-semibold inline-flex items-center gap-1">
                          Analyze <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

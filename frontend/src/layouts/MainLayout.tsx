import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { marketService } from '../services/api';
import {
  LayoutDashboard,
  Compass,
  LineChart,
  BrainCircuit,
  Newspaper,
  Globe,
  Coins,
  TrendingUp,
  Building2,
  PieChart,
  ShieldAlert,
  Zap,
  CalendarDays,
  Target,
  Award,
  Database,
  Settings as SettingsIcon,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronRight
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Overview Dashboard', icon: LayoutDashboard },
  { path: '/market-explorer', label: 'Market Explorer', icon: Compass },
  { path: '/stock-analysis', label: 'Stock Analysis', icon: LineChart },
  { path: '/ai-news', label: 'AI News Intelligence', icon: BrainCircuit },
  { path: '/national-news', label: 'National News', icon: Newspaper },
  { path: '/international-news', label: 'International News', icon: Globe },
  { path: '/gold-forex', label: 'Gold & Forex', icon: Coins },
  { path: '/technical-analysis', label: 'Technical Analysis', icon: TrendingUp },
  { path: '/company-intelligence', label: 'Company Intelligence', icon: Building2 },
  { path: '/sector-analysis', label: 'Sector Analysis', icon: PieChart },
  { path: '/risk-analytics', label: 'Risk Analytics', icon: ShieldAlert },
  { path: '/short-term', label: 'Short-Term Analysis', icon: Zap },
  { path: '/long-term', label: 'Long-Term Analysis', icon: CalendarDays },
  { path: '/ai-predictions', label: 'AI Predictions', icon: Target },
  { path: '/model-performance', label: 'Model Performance', icon: Award },
  { path: '/data-sources', label: 'Data Sources', icon: Database },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

export const MainLayout: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [marketStatus, setMarketStatus] = useState<{ status: string; reason?: string }>({ status: 'CHECKING...' });
  const navigate = useNavigate();

  useEffect(() => {
    marketService.getOverview()
      .then(data => {
        setMarketStatus({
          status: data.market_status || 'CLOSED',
          reason: data.market_status_reason
        });
      })
      .catch(() => setMarketStatus({ status: 'UNAVAILABLE' }));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/stock-analysis?symbol=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm z-20">
        {/* Brand Logo Header */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-100">
          <img src="/logo.svg" alt="MarketPulse AI Logo" className="w-8 h-8 rounded-lg shadow-sm" />
          <div>
            <div className="font-bold text-base tracking-tight text-slate-900 flex items-center gap-1.5">
              MarketPulse <span className="text-teal-600 font-extrabold text-xs px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200">AI</span>
            </div>
            <p className="text-[10px] text-slate-500 font-medium">FinBERT Terminal</p>
          </div>
        </div>

        {/* Scrollable Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 font-semibold border-l-4 border-sky-600 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0 text-slate-500" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Live Model & Status Footer */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70 text-[11px] text-slate-600 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-500">NLP Engine</span>
            <span className="font-mono text-teal-600 font-semibold">FinBERT</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-500">Model Provider</span>
            <span className="text-slate-700">ProsusAI / PyTorch</span>
          </div>
          <div className="flex items-center gap-1.5 pt-1 text-[10px] text-emerald-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            NSE / BSE Terminal Active
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10">
          {/* Quick Search */}
          <form onSubmit={handleSearchSubmit} className="relative w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search Indian stocks (e.g. RELIANCE, TCS, HDFC)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all placeholder:text-slate-400"
            />
          </form>

          {/* Right Header Badges and User Profile */}
          <div className="flex items-center gap-4">
            {/* Market Status Badge */}
            <div
              className={`hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${
                marketStatus.status === 'OPEN'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
              title={marketStatus.reason || 'NSE / BSE Trading Calendar Session'}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  marketStatus.status === 'OPEN' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              ></span>
              INDIAN MARKETS: {marketStatus.status}
            </div>

            {/* Notifications */}
            <button className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg relative transition-all" title="Market Alerts">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-500"></span>
            </button>

            {/* User Profile Info */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-sky-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                MP
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-bold text-slate-800 leading-tight">Financial Analyst</div>
                <div className="text-[10px] text-slate-500">University Project Node</div>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Route Body */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

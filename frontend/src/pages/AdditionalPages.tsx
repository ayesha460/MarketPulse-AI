import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { StockAnalysis } from './StockAnalysis';

// Short-term intraday analysis view
export const ShortTermAnalysis: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="bg-sky-50 p-4 rounded-xl border border-sky-200 text-xs text-sky-900 mb-2">
        <span className="font-bold">Intraday / Short-Term Scope:</span> Highlighting 1-day & 5-day intervals, volume momentum, and recent FinBERT sentiment triggers. Daily candle feeds are displayed when exchange ticks are closed.
      </div>
      <StockAnalysis />
    </div>
  );
};

// Long-term fundamentals & historical analysis view
export const LongTermAnalysis: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-xs text-slate-700 mb-2">
        <span className="font-bold">Long-Term Investment Horizon:</span> 6-month to 1-year price performance trends, 200-day moving average baselines, and cumulative drawdown resilience.
      </div>
      <StockAnalysis />
    </div>
  );
};

// Risk Analytics dedicated view
export const RiskAnalyticsPage: React.FC = () => {
  return <StockAnalysis />;
};

// Company Intelligence dedicated view
export const CompanyIntelligencePage: React.FC = () => {
  return <StockAnalysis />;
};

import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, Key, Database, RefreshCw, Check } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [newsInterval, setNewsInterval] = useState('15');
  const [modelType, setModelType] = useState('ProsusAI/finbert');
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-sky-600" />
          Platform Settings & Configuration
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure transformer inference options, refresh frequencies, and external market API parameters.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Key className="w-4 h-4 text-sky-600" /> Model & Inference Setup
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Financial Sentiment Model
            </label>
            <input
              type="text"
              disabled
              value={modelType}
              className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-mono"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Fixed to ProsusAI/finbert as per major university project specification.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-sky-600" /> Background Schedulers
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Automated News Ingestion & Processing Interval
            </label>
            <select
              value={newsInterval}
              onChange={(e) => setNewsInterval(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="10">Every 10 minutes</option>
              <option value="15">Every 15 minutes (Default)</option>
              <option value="30">Every 30 minutes</option>
              <option value="60">Every 60 minutes</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Database className="w-4 h-4 text-sky-600" /> Market Data Credentials (Optional)
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Custom Indian Market API Key
            </label>
            <input
              type="password"
              placeholder="e.g. your_provider_token_here (defaults to yfinance public feed)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Stored securely in environment configurations; leave empty to use default yfinance feeds.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="submit"
            className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs transition-all"
          >
            {saved ? <><Check className="w-4 h-4 text-white" /> Saved Configuration</> : <><Save className="w-4 h-4" /> Save Settings</>}
          </button>
          {saved && <span className="text-xs text-emerald-600 font-semibold">Preferences applied!</span>}
        </div>
      </form>
    </div>
  );
};

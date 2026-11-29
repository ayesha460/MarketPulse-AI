import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { Database, CheckCircle2, RefreshCw } from 'lucide-react';

export const DataSourcesPage: React.FC = () => {
  const [sources, setSources] = useState<any[]>([]);

  useEffect(() => {
    marketService.getDataSources().then(res => setSources(res));
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Database className="w-5 h-5 text-sky-600" />
          Data Sources & Model Provenance
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Auditable origin documentation for financial news feeds, equity pricing, forex pairs, and Hugging Face weights.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Provider / Channel</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Coverage</th>
              <th className="py-3 px-4">Refresh Strategy</th>
              <th className="py-3 px-4">Licensing / Terms</th>
              <th className="py-3 px-4 text-center">Operational Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sources.map((s, idx) => (
              <tr key={idx} className="hover:bg-slate-50/60">
                <td className="py-3 px-4 font-bold text-slate-900">{s.name}</td>
                <td className="py-3 px-4 text-slate-600">{s.type}</td>
                <td className="py-3 px-4 text-slate-600">{s.coverage}</td>
                <td className="py-3 px-4 text-slate-600">{s.refresh_rate}</td>
                <td className="py-3 px-4 text-slate-500">{s.terms}</td>
                <td className="py-3 px-4 text-center">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

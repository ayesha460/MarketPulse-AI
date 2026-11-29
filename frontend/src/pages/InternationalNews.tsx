import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { NewsArticle } from '../types';
import { Globe, ExternalLink, Link2, ShieldAlert, Layers, Building } from 'lucide-react';

export const InternationalNews: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketService.getNews('international')
      .then(data => {
        setNews(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load international news:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Globe className="w-5 h-5 text-sky-600" />
          International & Global Macro Intelligence
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Curated global macroeconomic developments from verified publications (BBC News, NYT, Guardian) with article-specific transmission analysis to Indian markets.
        </p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : news.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
            <ShieldAlert className="w-6 h-6 text-slate-400 mx-auto mb-2" />
            <div className="font-semibold text-slate-700">International Feed Unavailable</div>
            <p className="text-[11px] text-slate-400 mt-1">No verified international articles currently ingested. Background refresh is scheduled.</p>
          </div>
        ) : (
          news.map((item) => {
            const transmission = item.market_transmission;
            const sent = item.sentiment;

            return (
              <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-sky-300 transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sky-700">{item.publisher || item.source}</span>
                    <span>•</span>
                    <span>{new Date(item.published_at).toLocaleString()}</span>
                  </div>
                  {sent && (
                    <span className={`px-2 py-0.5 rounded font-mono font-bold uppercase text-[10px] ${
                      sent.sentiment === 'positive' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      sent.sentiment === 'negative' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                      'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}>
                      FinBERT: {sent.sentiment} ({(sent.confidence * 100).toFixed(0)}%)
                    </span>
                  )}
                </div>

                <h2 className="text-sm font-bold text-slate-900 mb-2 leading-snug">
                  <a href={item.url} target="_blank" rel="noreferrer" className="hover:text-sky-600 inline-flex items-center gap-1.5">
                    {item.title}
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                </h2>

                {item.content && <p className="text-xs text-slate-600 mb-3">{item.content}</p>}

                {/* Content-Driven Indian Market Transmission Note */}
                {transmission && (
                  <div className="p-3.5 bg-sky-50/60 rounded-xl text-xs border border-sky-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-sky-900 flex items-center gap-1.5 text-xs">
                        <Link2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        Indian Market Transmission: {transmission.category}
                      </div>
                      <span className="text-[10px] font-semibold text-sky-700 bg-sky-100/70 px-2 py-0.5 rounded">
                        {transmission.impact_type}
                      </span>
                    </div>

                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      {transmission.explanation}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-sky-100/80 text-[11px]">
                      {transmission.affected_sectors && transmission.affected_sectors.length > 0 && (
                        <div className="flex items-center gap-1 text-slate-600">
                          <Layers className="w-3 h-3 text-slate-400" />
                          <span className="font-semibold text-slate-700">Sectors:</span> {transmission.affected_sectors.join(', ')}
                        </div>
                      )}
                      {transmission.affected_symbols && transmission.affected_symbols.length > 0 && (
                        <div className="flex items-center gap-1 text-slate-600">
                          <Building className="w-3 h-3 text-slate-400" />
                          <span className="font-semibold text-slate-700">Key Equities:</span> {transmission.affected_symbols.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

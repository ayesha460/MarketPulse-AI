import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { NewsArticle } from '../types';
import { Newspaper, ExternalLink, Building2, Tag } from 'lucide-react';

export const NationalNews: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketService.getNews('national')
      .then(data => {
        setNews(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load national news:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Newspaper className="w-5 h-5 text-sky-600" />
          Indian National & Corporate News
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Dedicated coverage of RBI announcements, SEBI regulations, quarterly corporate earnings, and Indian economy indicators.
        </p>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          news.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-sky-300 transition-all">
              <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1.5">
                <span className="font-semibold text-sky-700">{item.publisher || item.source}</span>
                <span>•</span>
                <span>{new Date(item.published_at).toLocaleString()}</span>
              </div>
              <h2 className="text-sm font-bold text-slate-900 mb-2">
                <a href={item.url} target="_blank" rel="noreferrer" className="hover:text-sky-600 inline-flex items-center gap-1.5">
                  {item.title}
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              </h2>
              {item.content && <p className="text-xs text-slate-600 mb-3">{item.content}</p>}
              {item.sentiment && (
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    item.sentiment.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-800' :
                    item.sentiment.sentiment === 'negative' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {item.sentiment.sentiment} ({(item.sentiment.confidence * 100).toFixed(0)}%)
                  </span>
                  <span className="text-slate-400 text-[10px]">Impact: {item.sentiment.impact_classification}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

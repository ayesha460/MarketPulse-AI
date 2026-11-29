import React, { useEffect, useState } from 'react';
import { marketService } from '../services/api';
import { Award, CheckCircle2, Cpu, BarChart2 } from 'lucide-react';
import { ModelPerformanceData } from '../types';

export const ModelPerformancePage: React.FC = () => {
  const [perf, setPerf] = useState<ModelPerformanceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketService.getModelPerformance()
      .then(res => {
        setPerf(res);
        setLoading(false);
      })
      .catch(err => {
        console.error("Performance evaluation error:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Award className="w-5 h-5 text-sky-600" />
          FinBERT Transformer Model Performance & Evaluation
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Empirical evaluation metrics executed on the standard Financial PhraseBank benchmark test set with no data leakage.
        </p>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : perf ? (
        <>
          {/* Main Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="text-xs font-semibold text-slate-500">Test Accuracy</div>
              <div className="text-2xl font-extrabold text-sky-600 mt-1">{(perf.accuracy * 100).toFixed(1)}%</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{perf.sample_count} hold-out samples</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="text-xs font-semibold text-slate-500">Macro Precision</div>
              <div className="text-2xl font-extrabold text-emerald-600 mt-1">{(perf.precision * 100).toFixed(1)}%</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Zero-division robust</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="text-xs font-semibold text-slate-500">Macro F1-Score</div>
              <div className="text-2xl font-extrabold text-indigo-600 mt-1">{(perf.f1_score * 100).toFixed(1)}%</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Balanced harmonic mean</div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="text-xs font-semibold text-slate-500">Inference Latency</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{perf.avg_inference_latency_ms} ms</div>
              <div className="text-[10px] text-slate-400 mt-0.5">CPU PyTorch Execution</div>
            </div>
          </div>

          {/* Per-class Metrics Table & Confusion Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Per-class Performance */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <h2 className="text-sm font-bold text-slate-900 mb-4">Per-Class Precision, Recall & F1</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Sentiment Class</th>
                      <th className="py-2.5 px-3 text-right">Precision</th>
                      <th className="py-2.5 px-3 text-right">Recall</th>
                      <th className="py-2.5 px-3 text-right">F1-Score</th>
                      <th className="py-2.5 px-3 text-right">Support</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Object.entries(perf.per_class_metrics || {}).map(([cls, m]: [string, any]) => (
                      <tr key={cls} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3 font-bold uppercase text-slate-800">{cls}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{(m.precision * 100).toFixed(1)}%</td>
                        <td className="py-2.5 px-3 text-right font-mono">{(m.recall * 100).toFixed(1)}%</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-sky-700">{(m.f1_score * 100).toFixed(1)}%</td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-500">{m.support}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Confusion Matrix & Methodology */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 mb-2">Confusion Matrix (3x3 Multiclass)</h2>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 font-mono text-xs text-center space-y-2">
                  <div className="grid grid-cols-4 font-bold text-slate-600 pb-1 border-b border-slate-200">
                    <span>True \ Pred</span>
                    <span className="text-emerald-700">Positive</span>
                    <span className="text-red-700">Negative</span>
                    <span className="text-slate-700">Neutral</span>
                  </div>
                  {perf.confusion_matrix?.map((row, i) => {
                    const rowNames = ['Positive', 'Negative', 'Neutral'];
                    return (
                      <div key={i} className="grid grid-cols-4 text-slate-800 font-semibold py-1">
                        <span className="text-slate-500 font-bold">{rowNames[i]}</span>
                        <span className="text-emerald-600 bg-emerald-50 rounded py-0.5">{row[0]}</span>
                        <span className="text-red-600 bg-red-50 rounded py-0.5">{row[1]}</span>
                        <span className="text-slate-600 bg-slate-100 rounded py-0.5">{row[2]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 p-3 bg-sky-50 rounded-lg text-[11px] text-sky-900 border border-sky-200">
                <span className="font-bold">Evaluation Protocol:</span> {perf.methodology}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-xs text-slate-500">Evaluation pending.</div>
      )}
    </div>
  );
};

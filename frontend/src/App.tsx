import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { MarketExplorer } from './pages/MarketExplorer';
import { StockAnalysis } from './pages/StockAnalysis';
import { AINewsIntelligence } from './pages/AINewsIntelligence';
import { NationalNews } from './pages/NationalNews';
import { InternationalNews } from './pages/InternationalNews';
import { GoldForexPage } from './pages/GoldForexPage';
import { TechnicalAnalysisPage } from './pages/TechnicalAnalysisPage';
import { SectorAnalysisPage } from './pages/SectorAnalysisPage';
import { AIPredictionsPage } from './pages/AIPredictionsPage';
import { ModelPerformancePage } from './pages/ModelPerformancePage';
import { DataSourcesPage } from './pages/DataSourcesPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  ShortTermAnalysis,
  LongTermAnalysis,
  RiskAnalyticsPage,
  CompanyIntelligencePage
} from './pages/AdditionalPages';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<OverviewDashboard />} />
          <Route path="market-explorer" element={<MarketExplorer />} />
          <Route path="stock-analysis" element={<StockAnalysis />} />
          <Route path="ai-news" element={<AINewsIntelligence />} />
          <Route path="national-news" element={<NationalNews />} />
          <Route path="international-news" element={<InternationalNews />} />
          <Route path="gold-forex" element={<GoldForexPage />} />
          <Route path="technical-analysis" element={<TechnicalAnalysisPage />} />
          <Route path="company-intelligence" element={<CompanyIntelligencePage />} />
          <Route path="sector-analysis" element={<SectorAnalysisPage />} />
          <Route path="risk-analytics" element={<RiskAnalyticsPage />} />
          <Route path="short-term" element={<ShortTermAnalysis />} />
          <Route path="long-term" element={<LongTermAnalysis />} />
          <Route path="ai-predictions" element={<AIPredictionsPage />} />
          <Route path="model-performance" element={<ModelPerformancePage />} />
          <Route path="data-sources" element={<DataSourcesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;

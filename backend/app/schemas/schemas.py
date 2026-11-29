from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class FinBERTSentimentRequest(BaseModel):
    text: str = Field(..., description="Financial news text, headline or excerpt to classify")

class FinBERTSentimentResponse(BaseModel):
    sentiment: str # positive, negative, neutral
    positive_score: float
    negative_score: float
    neutral_score: float
    confidence: float
    model: str = "ProsusAI/finbert"
    latency_ms: Optional[float] = None

class CompanyBase(BaseModel):
    name: str
    symbol: str
    bse_code: Optional[str] = None
    sector: str
    industry: Optional[str] = None
    market_cap: Optional[float] = None
    current_price: Optional[float] = None
    change_pct: Optional[float] = None
    volume: Optional[float] = None
    day_high: Optional[float] = None
    day_low: Optional[float] = None
    pe_ratio: Optional[float] = None
    pb_ratio: Optional[float] = None
    dividend_yield: Optional[float] = None
    description: Optional[str] = None
    data_provider: str = "yfinance"
    data_status: str = "LIVE"

class CompanyOut(CompanyBase):
    id: int
    last_updated: Optional[datetime] = None

    class Config:
        from_attributes = True

class NewsArticleOut(BaseModel):
    id: int
    title: str
    clean_title: str
    content: Optional[str] = None
    source: str
    publisher: Optional[str] = None
    url: str
    category: str
    published_at: datetime
    data_status: str
    sentiment: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True

class MarketIndexOut(BaseModel):
    symbol: str
    name: str
    unit: Optional[str] = "Index Points"
    current_value: float
    change: float
    change_pct: float
    day_high: Optional[float] = None
    day_low: Optional[float] = None
    data_provider: str
    data_status: str
    market_data_timestamp: Optional[str] = None
    fetched_at: str

    class Config:
        from_attributes = True

class TechnicalIndicatorOut(BaseModel):
    symbol: str
    date: datetime
    sma_20: Optional[float] = None
    sma_50: Optional[float] = None
    sma_200: Optional[float] = None
    ema_12: Optional[float] = None
    ema_26: Optional[float] = None
    rsi_14: Optional[float] = None
    macd: Optional[float] = None
    macd_signal: Optional[float] = None
    macd_hist: Optional[float] = None
    bollinger_upper: Optional[float] = None
    bollinger_middle: Optional[float] = None
    bollinger_lower: Optional[float] = None
    detected_patterns: List[Dict[str, Any]] = []

    class Config:
        from_attributes = True

class RiskMetricOut(BaseModel):
    company_symbol: str
    company_name: str
    historical_volatility: float
    max_drawdown: float
    daily_returns_std: float
    risk_score: float
    risk_classification: str
    news_sentiment_exposure: Optional[float] = None
    methodology_notes: Optional[str] = None
    calculated_at: datetime

class ResearchSignalOut(BaseModel):
    company_symbol: str
    company_name: str
    signal: str
    confidence: float
    supporting_factors: List[str]
    negative_factors: List[str]
    technical_evidence: Dict[str, Any]
    news_evidence: Dict[str, Any]
    timestamp: datetime
    data_quality_status: str

class GoldForexOut(BaseModel):
    pair: str
    name: str
    unit: Optional[str] = None
    source_instrument: Optional[str] = None
    usd_inr_conversion_rate: Optional[float] = None
    current_value: float
    change: float
    change_pct: float
    historical_trend: List[Dict[str, Any]]
    data_provider: str
    data_status: str
    market_data_timestamp: Optional[str] = None
    fetched_at: str

    class Config:
        from_attributes = True

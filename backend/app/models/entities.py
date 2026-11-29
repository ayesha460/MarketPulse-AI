from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.session import Base

class Company(Base):
    __tablename__ = "companies"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    symbol = Column(String(50), unique=True, nullable=False, index=True) # e.g. RELIANCE.NS
    bse_code = Column(String(50), nullable=True)
    isin = Column(String(50), nullable=True)
    sector = Column(String(100), nullable=False, index=True)
    industry = Column(String(100), nullable=True)
    market_cap = Column(Float, nullable=True)
    current_price = Column(Float, nullable=True)
    change_pct = Column(Float, nullable=True)
    volume = Column(Float, nullable=True)
    day_high = Column(Float, nullable=True)
    day_low = Column(Float, nullable=True)
    pe_ratio = Column(Float, nullable=True)
    pb_ratio = Column(Float, nullable=True)
    dividend_yield = Column(Float, nullable=True)
    description = Column(Text, nullable=True)
    data_provider = Column(String(50), default="yfinance")
    data_status = Column(String(50), default="LIVE") # LIVE, DELAYED, DEMO, UNAVAILABLE
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    market_prices = relationship("MarketPrice", back_populates="company", cascade="all, delete-orphan")
    research_signals = relationship("ResearchSignal", back_populates="company", cascade="all, delete-orphan")
    risk_metrics = relationship("RiskMetric", back_populates="company", cascade="all, delete-orphan")

class NewsArticle(Base):
    __tablename__ = "news_articles"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False, index=True)
    clean_title = Column(String(500), nullable=False)
    content = Column(Text, nullable=True)
    source = Column(String(100), nullable=False)
    publisher = Column(String(100), nullable=True)
    url = Column(String(1000), unique=True, nullable=False, index=True)
    category = Column(String(50), default="national") # national, international, company, macro
    published_at = Column(DateTime, nullable=False, index=True)
    collected_at = Column(DateTime, default=datetime.utcnow)
    data_status = Column(String(50), default="LIVE")

    # Sentiment analysis relationship
    sentiment = relationship("SentimentAnalysis", back_populates="article", uselist=False, cascade="all, delete-orphan")

class SentimentAnalysis(Base):
    __tablename__ = "sentiment_analyses"

    id = Column(Integer, primary_key=True, index=True)
    article_id = Column(Integer, ForeignKey("news_articles.id"), unique=True, nullable=False)
    model = Column(String(100), default="ProsusAI/finbert")
    sentiment = Column(String(20), nullable=False) # positive, negative, neutral
    positive_score = Column(Float, nullable=False)
    negative_score = Column(Float, nullable=False)
    neutral_score = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False)
    impact_classification = Column(String(50), default="Moderate") # High, Moderate, Low
    explanation = Column(Text, nullable=True)
    affected_companies = Column(JSON, default=list) # List of symbols
    affected_sectors = Column(JSON, default=list) # List of sector names
    created_at = Column(DateTime, default=datetime.utcnow)

    article = relationship("NewsArticle", back_populates="sentiment")

class MarketIndex(Base):
    __tablename__ = "market_indices"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(50), unique=True, nullable=False, index=True) # ^NSEI, ^BSESN, ^NSEBANK
    name = Column(String(100), nullable=False)
    current_value = Column(Float, nullable=False)
    change = Column(Float, nullable=False)
    change_pct = Column(Float, nullable=False)
    day_high = Column(Float, nullable=True)
    day_low = Column(Float, nullable=True)
    data_provider = Column(String(50), default="yfinance")
    data_status = Column(String(50), default="LIVE")
    last_updated = Column(DateTime, default=datetime.utcnow)

class MarketPrice(Base):
    __tablename__ = "market_prices"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    date = Column(DateTime, nullable=False, index=True)
    open = Column(Float, nullable=False)
    high = Column(Float, nullable=False)
    low = Column(Float, nullable=False)
    close = Column(Float, nullable=False)
    volume = Column(Float, nullable=False)
    interval = Column(String(20), default="1d") # 1m, 5m, 15m, 1h, 1d

    company = relationship("Company", back_populates="market_prices")

class TechnicalIndicator(Base):
    __tablename__ = "technical_indicators"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(50), nullable=False, index=True)
    date = Column(DateTime, nullable=False)
    sma_20 = Column(Float, nullable=True)
    sma_50 = Column(Float, nullable=True)
    sma_200 = Column(Float, nullable=True)
    ema_12 = Column(Float, nullable=True)
    ema_26 = Column(Float, nullable=True)
    rsi_14 = Column(Float, nullable=True)
    macd = Column(Float, nullable=True)
    macd_signal = Column(Float, nullable=True)
    macd_hist = Column(Float, nullable=True)
    bollinger_upper = Column(Float, nullable=True)
    bollinger_middle = Column(Float, nullable=True)
    bollinger_lower = Column(Float, nullable=True)
    detected_patterns = Column(JSON, default=list) # e.g. [{"pattern": "Bullish Engulfing", "signal": "bullish"}]
    last_updated = Column(DateTime, default=datetime.utcnow)

class RiskMetric(Base):
    __tablename__ = "risk_metrics"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    historical_volatility = Column(Float, nullable=False)
    max_drawdown = Column(Float, nullable=False)
    daily_returns_std = Column(Float, nullable=False)
    risk_score = Column(Float, nullable=False) # 0 to 100
    risk_classification = Column(String(50), nullable=False) # Low, Moderate, High
    news_sentiment_exposure = Column(Float, nullable=True)
    methodology_notes = Column(Text, nullable=True)
    calculated_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="risk_metrics")

class ResearchSignal(Base):
    __tablename__ = "research_signals"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    signal = Column(String(50), nullable=False) # BUY WATCH, HOLD, SELL / AVOID
    confidence = Column(Float, nullable=False) # 0.0 - 1.0
    supporting_factors = Column(JSON, default=list)
    negative_factors = Column(JSON, default=list)
    technical_evidence = Column(JSON, default=dict)
    news_evidence = Column(JSON, default=dict)
    timestamp = Column(DateTime, default=datetime.utcnow)
    data_quality_status = Column(String(50), default="VERIFIED")

    company = relationship("Company", back_populates="research_signals")

class GoldForex(Base):
    __tablename__ = "gold_forex"

    id = Column(Integer, primary_key=True, index=True)
    pair = Column(String(50), unique=True, nullable=False, index=True) # GOLD_INR, USD_INR, EUR_INR, GBP_INR
    name = Column(String(100), nullable=False)
    current_value = Column(Float, nullable=False)
    change = Column(Float, nullable=False)
    change_pct = Column(Float, nullable=False)
    historical_trend = Column(JSON, default=list)
    data_provider = Column(String(50), default="yfinance")
    data_status = Column(String(50), default="LIVE")
    last_updated = Column(DateTime, default=datetime.utcnow)

class ModelEvaluation(Base):
    __tablename__ = "model_evaluations"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String(100), nullable=False)
    version = Column(String(50), nullable=False)
    dataset_name = Column(String(200), nullable=False)
    sample_count = Column(Integer, nullable=False)
    accuracy = Column(Float, nullable=False)
    precision = Column(Float, nullable=False)
    recall = Column(Float, nullable=False)
    f1_score = Column(Float, nullable=False)
    confusion_matrix = Column(JSON, nullable=False)
    per_class_metrics = Column(JSON, nullable=False)
    avg_inference_latency_ms = Column(Float, nullable=False)
    evaluated_at = Column(DateTime, default=datetime.utcnow)
    methodology = Column(Text, nullable=False)

class Watchlist(Base):
    __tablename__ = "watchlists"

    id = Column(Integer, primary_key=True, index=True)
    user_identifier = Column(String(100), default="default_user", index=True)
    symbol = Column(String(50), nullable=False, index=True)
    added_at = Column(DateTime, default=datetime.utcnow)

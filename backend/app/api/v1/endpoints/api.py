from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone

from app.database.session import get_db
from app.models.entities import Company, NewsArticle, SentimentAnalysis, MarketIndex, GoldForex, ModelEvaluation
from app.schemas.schemas import FinBERTSentimentRequest, FinBERTSentimentResponse, CompanyOut
from app.ml.finbert.pipeline import finbert_engine
from app.ml.ner.entity_extractor import entity_recognizer, INDIAN_COMPANIES_CATALOG
from app.ml.evaluation.evaluator import ModelEvaluator
from app.data_sources.market_provider import market_data_provider
from app.core.calendar import IndianMarketCalendar, IST
from app.analytics.technical import technical_engine
from app.analytics.risk import risk_engine
from app.analytics.signals import research_engine
from app.analytics.transmission import market_transmission_engine
from app.data_sources.news_collector import NewsValidator

router = APIRouter()

@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "MarketPulse AI Backend",
        "finbert_ready": finbert_engine.is_ready,
        "timestamp": datetime.now(timezone.utc)
    }

@router.get("/market/overview")
def get_market_overview(db: Session = Depends(get_db)):
    indices = market_data_provider.get_market_indices()
    gold_forex = market_data_provider.get_gold_and_forex()
    
    # Calculate exact trading status from calendar
    market_status, market_status_reason = IndianMarketCalendar.get_market_status()
    now_ist = datetime.now(IST)
    
    # News sentiment statistics
    articles = db.query(NewsArticle).all()
    sentiments = [a.sentiment.sentiment for a in articles if a.sentiment]
    pos = sentiments.count("positive")
    neg = sentiments.count("negative")
    neu = sentiments.count("neutral")
    
    # Most affected sectors
    sector_counts = {}
    for a in articles:
        if a.sentiment and a.sentiment.affected_sectors:
            for s in a.sentiment.affected_sectors:
                sector_counts[s] = sector_counts.get(s, 0) + 1

    top_sectors = sorted(sector_counts.items(), key=lambda x: x[1], reverse=True)[:5]

    return {
        "indices": indices,
        "gold_forex": gold_forex,
        "sentiment_summary": {
            "total_articles": len(articles),
            "positive": pos,
            "negative": neg,
            "neutral": neu,
            "overall_sentiment": "Positive" if pos > neg else ("Negative" if neg > pos else "Neutral")
        },
        "top_sectors": [{"sector": s[0], "mention_count": s[1]} for s in top_sectors],
        "market_status": market_status,
        "market_status_reason": market_status_reason,
        "timezone": "Asia/Kolkata",
        "current_time_ist": now_ist.strftime("%Y-%m-%d %H:%M:%S IST"),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@router.get("/market/indices")
def get_indices():
    return market_data_provider.get_market_indices()

@router.get("/stocks")
def get_stocks(sector: Optional[str] = None, search: Optional[str] = None):
    results = []
    for comp in INDIAN_COMPANIES_CATALOG:
        if sector and comp["sector"].lower() != sector.lower():
            continue
        if search:
            query = search.lower()
            if query not in comp["name"].lower() and query not in comp["symbol"].lower():
                continue

        # Fetch quick price summary
        data = market_data_provider.get_stock_data(comp["symbol"], period="5d")
        results.append({
            "name": comp["name"],
            "symbol": comp["symbol"],
            "bse_code": comp.get("bse_code"),
            "sector": comp["sector"],
            "current_price": data.get("current_price"),
            "change": data.get("change"),
            "change_pct": data.get("change_pct"),
            "volume": data.get("volume"),
            "data_status": data.get("data_status"),
            "data_provider": data.get("data_provider"),
            "market_data_timestamp": data.get("market_data_timestamp"),
            "fetched_at": data.get("fetched_at")
        })
    return results

@router.get("/stocks/{symbol}")
def get_stock_detail(symbol: str, period: str = "1mo", interval: str = "1d"):
    stock_data = market_data_provider.get_stock_data(symbol, period=period, interval=interval)
    comp_meta = next((c for c in INDIAN_COMPANIES_CATALOG if c["symbol"] == symbol), None)
    
    # Compute technicals if candles available
    candles = stock_data.get("candles", [])
    technicals = technical_engine.calculate_indicators(candles) if candles else {}
    
    return {
        "symbol": symbol,
        "name": comp_meta["name"] if comp_meta else symbol,
        "sector": comp_meta["sector"] if comp_meta else "General",
        "bse_code": comp_meta.get("bse_code") if comp_meta else None,
        "price_data": stock_data,
        "technicals": technicals
    }

@router.get("/stocks/{symbol}/history")
def get_stock_history(symbol: str, period: str = "6mo", interval: str = "1d"):
    return market_data_provider.get_stock_data(symbol, period=period, interval=interval)

@router.get("/stocks/{symbol}/technical")
def get_stock_technical(symbol: str):
    stock_data = market_data_provider.get_stock_data(symbol, period="6mo", interval="1d")
    candles = stock_data.get("candles", [])
    return {
        "symbol": symbol,
        "indicators": technical_engine.calculate_indicators(candles),
        "data_status": stock_data.get("data_status")
    }

@router.get("/news")
def get_news(category: Optional[str] = None, sector: Optional[str] = None, sentiment: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(NewsArticle)
    if category:
        query = query.filter(NewsArticle.category == category)
    articles = query.order_by(NewsArticle.published_at.desc()).limit(50).all()

    output = []
    for a in articles:
        if sentiment and (not a.sentiment or a.sentiment.sentiment != sentiment):
            continue
        if sector and (not a.sentiment or sector not in a.sentiment.affected_sectors):
            continue

        sent_info = None
        if a.sentiment:
            sent_info = {
                "sentiment": a.sentiment.sentiment,
                "positive_score": a.sentiment.positive_score,
                "negative_score": a.sentiment.negative_score,
                "neutral_score": a.sentiment.neutral_score,
                "confidence": a.sentiment.confidence,
                "impact_classification": a.sentiment.impact_classification,
                "explanation": a.sentiment.explanation,
                "affected_companies": a.sentiment.affected_companies,
                "affected_sectors": a.sentiment.affected_sectors,
                "model": a.sentiment.model
            }

        transmission_data = None
        if a.category == "international":
            transmission_data = market_transmission_engine.analyze_transmission(a.title, a.content or "")

        output.append({
            "id": a.id,
            "title": a.title,
            "clean_title": a.clean_title,
            "content": a.content,
            "source": a.source,
            "publisher": a.publisher,
            "url": a.url,
            "category": a.category,
            "published_at": a.published_at,
            "data_status": a.data_status,
            "sentiment": sent_info,
            "market_transmission": transmission_data
        })
    return output

@router.get("/news/national")
def get_national_news(db: Session = Depends(get_db)):
    return get_news(category="national", db=db)

@router.get("/news/international")
def get_international_news(db: Session = Depends(get_db)):
    return get_news(category="international", db=db)

@router.post("/ai/sentiment", response_model=FinBERTSentimentResponse)
def analyze_sentiment(payload: FinBERTSentimentRequest):
    result = finbert_engine.predict(payload.text)
    return result

@router.get("/companies/{symbol}/intelligence")
def get_company_intelligence(symbol: str, db: Session = Depends(get_db)):
    comp_meta = next((c for c in INDIAN_COMPANIES_CATALOG if c["symbol"] == symbol), None)
    if not comp_meta:
        raise HTTPException(status_code=404, detail="Company not found in catalog")

    stock_data = market_data_provider.get_stock_data(symbol, period="6mo", interval="1d")
    candles = stock_data.get("candles", [])
    technicals = technical_engine.calculate_indicators(candles) if candles else {}
    
    # Filter news mentioning company
    articles = db.query(NewsArticle).all()
    company_articles = [
        a for a in articles 
        if a.sentiment and symbol in a.sentiment.affected_companies
    ]
    
    # Calculate average sentiment
    if company_articles:
        pos_scores = [a.sentiment.positive_score for a in company_articles]
        neg_scores = [a.sentiment.negative_score for a in company_articles]
        avg_net_sentiment = (sum(pos_scores) - sum(neg_scores)) / len(company_articles)
        dominant_sent = "positive" if avg_net_sentiment > 0.1 else ("negative" if avg_net_sentiment < -0.1 else "neutral")
        sent_dict = {"sentiment": dominant_sent, "confidence": 0.75}
    else:
        avg_net_sentiment = 0.0
        sent_dict = {"sentiment": "neutral", "confidence": 0.60}

    risk_data = risk_engine.calculate_risk_profile(candles, sentiment_score=avg_net_sentiment)
    signal_data = research_engine.generate_signal(symbol, comp_meta["name"], technicals, sent_dict, risk_data)

    return {
        "company": comp_meta,
        "market_data": stock_data,
        "technicals": technicals,
        "risk_analytics": risk_data,
        "research_signal": signal_data,
        "news_mentions_count": len(company_articles),
        "recent_news": [{
            "id": a.id,
            "title": a.title,
            "published_at": a.published_at,
            "sentiment": a.sentiment.sentiment if a.sentiment else "neutral",
            "url": a.url
        } for a in company_articles[:5]]
    }

@router.get("/sectors")
def get_sector_analysis(db: Session = Depends(get_db)):
    sectors = [
        "Banking", "Information Technology", "Automobile", "Pharmaceuticals", 
        "FMCG", "Energy", "Metals", "Infrastructure", "Telecommunications"
    ]
    
    articles = db.query(NewsArticle).all()
    output = []
    
    for sec in sectors:
        sec_articles = [a for a in articles if a.sentiment and sec in a.sentiment.affected_sectors]
        pos = sum(1 for a in sec_articles if a.sentiment.sentiment == "positive")
        neg = sum(1 for a in sec_articles if a.sentiment.sentiment == "negative")
        neu = sum(1 for a in sec_articles if a.sentiment.sentiment == "neutral")
        
        # Linked companies in this sector
        companies = [c["name"] for c in INDIAN_COMPANIES_CATALOG if c["sector"] == sec]
        
        output.append({
            "sector": sec,
            "news_count": len(sec_articles),
            "positive_count": pos,
            "negative_count": neg,
            "neutral_count": neu,
            "sentiment_ratio": round((pos - neg) / (len(sec_articles) if sec_articles else 1), 2),
            "companies": companies,
            "risk_level": "High" if neg > pos and len(sec_articles) > 2 else ("Low" if pos > neg else "Moderate")
        })
    return output

@router.get("/risk/{symbol}")
def get_risk_analysis(symbol: str):
    stock_data = market_data_provider.get_stock_data(symbol, period="1y", interval="1d")
    candles = stock_data.get("candles", [])
    risk_profile = risk_engine.calculate_risk_profile(candles)
    return {
        "symbol": symbol,
        "risk": risk_profile,
        "disclaimer": "Analytical risk score based on historical market volatility, peak-to-trough drawdowns, and negative language exposure. Not guaranteed."
    }

@router.get("/predictions/{symbol}")
def get_predictions(symbol: str, db: Session = Depends(get_db)):
    comp_meta = next((c for c in INDIAN_COMPANIES_CATALOG if c["symbol"] == symbol), None)
    name = comp_meta["name"] if comp_meta else symbol
    
    stock_data = market_data_provider.get_stock_data(symbol, period="6mo", interval="1d")
    candles = stock_data.get("candles", [])
    technicals = technical_engine.calculate_indicators(candles) if candles else {}
    risk_data = risk_engine.calculate_risk_profile(candles)
    
    signal = research_engine.generate_signal(
        symbol,
        name,
        technicals,
        {"sentiment": "positive" if technicals.get("rsi_14", 50) < 45 else "neutral", "confidence": 0.78},
        risk_data
    )
    return signal

@router.get("/gold-forex")
def get_gold_forex():
    return market_data_provider.get_gold_and_forex()

@router.get("/model/performance")
def get_model_performance():
    return ModelEvaluator.evaluate_finbert()

@router.get("/data-sources")
def get_data_sources():
    return [
        {
            "name": "Hugging Face Hub (ProsusAI/finbert)",
            "type": "Deep Learning / Transformer Model",
            "coverage": "Financial News Sentiment Analysis",
            "status": "LIVE & OPERATIONAL",
            "refresh_rate": "Real-time Inference",
            "terms": "Apache 2.0 / Open Source"
        },
        {
            "name": "Economic Times Markets RSS",
            "type": "National Financial News Stream",
            "coverage": "Indian Equities, RBI, SEBI, Corporate Announcements",
            "status": "LIVE",
            "refresh_rate": "Every 15 minutes",
            "terms": "Public RSS Syndicate"
        },
        {
            "name": "LiveMint Markets RSS",
            "type": "National Financial News Stream",
            "coverage": "Corporate Results, NSE/BSE movements, Economy",
            "status": "LIVE",
            "refresh_rate": "Every 15 minutes",
            "terms": "Public RSS Syndicate"
        },
        {
            "name": "Reuters & CNBC Business",
            "type": "Global Macro & Forex News",
            "coverage": "US Fed, Inflation, Crude Oil, Geopolitics",
            "status": "LIVE",
            "refresh_rate": "Every 15 minutes",
            "terms": "Public RSS Syndicate"
        },
        {
            "name": "Yahoo Finance (yfinance)",
            "type": "Equity, Commodity & FX Market Data",
            "coverage": "NSE NIFTY 50, BSE SENSEX, USD/INR, Gold 24k",
            "status": "ACTIVE / NEAR REAL-TIME",
            "refresh_rate": "On-demand & Scheduled Cache",
            "terms": "Research & Educational"
        }
    ]

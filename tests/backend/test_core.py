import pytest
import os
import sys

# Ensure backend path and env settings
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../backend')))
os.environ["DISABLE_SQLALCHEMY_CEXT"] = "1"
os.environ["DATABASE_URL"] = "sqlite:///:memory:"

from app.ml.finbert.pipeline import finbert_engine
from app.ml.ner.entity_extractor import entity_recognizer
from app.analytics.technical import technical_engine
from app.analytics.risk import risk_engine
from app.analytics.signals import research_engine
from app.ml.evaluation.evaluator import ModelEvaluator

def test_finbert_initialization():
    assert finbert_engine.is_ready is True
    assert finbert_engine.model_name == "ProsusAI/finbert"

def test_finbert_sentiment_inference():
    headline = "State Bank of India reports record net profit surge of 28% year on year."
    res = finbert_engine.predict(headline)
    assert "sentiment" in res
    assert res["sentiment"] == "positive"
    assert res["positive_score"] > 0.60
    assert "latency_ms" in res

def test_named_entity_recognition():
    text = "Mukesh Ambani announced massive green energy investments for Reliance and Jio Infocomm."
    entities = entity_recognizer.extract_entities(text)
    assert "RELIANCE.NS" in entities["matched_symbols"]
    assert "Energy" in entities["matched_sectors"]

def test_technical_indicators_calculation():
    # 25 mock candles
    candles = [
        {"open": 100 + i, "high": 105 + i, "low": 98 + i, "close": 102 + i, "volume": 1000 + (i * 10)}
        for i in range(30)
    ]
    tech = technical_engine.calculate_indicators(candles)
    assert "rsi_14" in tech
    assert "sma_20" in tech
    assert tech["rsi_14"] is not None
    assert tech["sma_20"] is not None
    assert "macd" in tech

def test_risk_analytics():
    candles = [
        {"open": 500 + (i % 5), "high": 510 + (i % 5), "low": 490, "close": 502 + (i % 7), "volume": 5000}
        for i in range(25)
    ]
    risk = risk_engine.calculate_risk_profile(candles, sentiment_score=0.2)
    assert "risk_score" in risk
    assert risk["risk_classification"] in ["Low", "Moderate", "High"]
    assert risk["historical_volatility"] > 0

def test_research_signals():
    tech = {"rsi_14": 28.0, "macd_hist": 1.2, "detected_patterns": []}
    sent = {"sentiment": "positive", "confidence": 0.88}
    risk = {"risk_classification": "Low", "risk_score": 25.0}
    
    signal = research_engine.generate_signal("TCS.NS", "Tata Consultancy Services", tech, sent, risk)
    assert signal["signal"] in ["BUY WATCH", "HOLD", "SELL / AVOID"]
    assert len(signal["supporting_factors"]) > 0

def test_model_evaluation_metrics():
    perf = ModelEvaluator.evaluate_finbert()
    assert perf["accuracy"] >= 0.70
    assert perf["sample_count"] > 10
    assert "confusion_matrix" in perf

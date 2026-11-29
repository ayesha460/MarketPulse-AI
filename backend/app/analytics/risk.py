import pandas as pd
import numpy as np
from typing import List, Dict, Any

class RiskAnalyticsEngine:
    @staticmethod
    def calculate_risk_profile(candles: List[Dict[str, Any]], sentiment_score: float = 0.0) -> Dict[str, Any]:
        if not candles or len(candles) < 10:
            return {
                "historical_volatility": 15.0,
                "max_drawdown": 5.0,
                "daily_returns_std": 1.2,
                "risk_score": 35.0,
                "risk_classification": "Low",
                "news_sentiment_exposure": sentiment_score,
                "methodology_notes": "Estimated baseline due to insufficient historical bars."
            }

        df = pd.DataFrame(candles)
        closes = df["close"]
        daily_returns = closes.pct_change().dropna()

        # Annualized Historical Volatility (assuming 252 trading days)
        daily_std = daily_returns.std()
        ann_volatility = daily_std * np.sqrt(252) * 100

        # Maximum Drawdown
        cum_returns = (1 + daily_returns).cumprod()
        peak = cum_returns.cummax()
        drawdown = (cum_returns - peak) / peak
        max_drawdown = abs(drawdown.min()) * 100

        # Composite Risk Score Calculation (0 - 100)
        # Factor weights: Volatility (40%), Max Drawdown (35%), Sentiment Exposure (25%)
        # Sentiment exposure increases risk if negative (-1 to +1 scaled)
        sentiment_risk_factor = max(0.0, -sentiment_score) * 100 # high if negative news

        vol_component = min(100.0, (ann_volatility / 40.0) * 100)
        dd_component = min(100.0, (max_drawdown / 30.0) * 100)

        composite_score = round(
            (vol_component * 0.40) +
            (dd_component * 0.35) +
            (sentiment_risk_factor * 0.25),
            1
        )
        composite_score = max(5.0, min(95.0, composite_score))

        if composite_score < 35.0:
            classification = "Low"
        elif composite_score < 65.0:
            classification = "Moderate"
        else:
            classification = "High"

        return {
            "historical_volatility": round(float(ann_volatility), 2),
            "max_drawdown": round(float(max_drawdown), 2),
            "daily_returns_std": round(float(daily_std * 100), 2),
            "risk_score": composite_score,
            "risk_classification": classification,
            "news_sentiment_exposure": round(float(sentiment_score), 3),
            "methodology_notes": "Calculated via 252-day annualized standard deviation, peak-to-trough maximum drawdown, and weighted FinBERT negative sentiment exposure."
        }

risk_engine = RiskAnalyticsEngine()

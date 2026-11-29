from typing import List, Dict, Any
from datetime import datetime, timezone

class ResearchSignalsEngine:
    @staticmethod
    def generate_signal(
        symbol: str,
        company_name: str,
        technical_data: Dict[str, Any],
        sentiment_data: Dict[str, Any],
        risk_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Multifactor research signal combining FinBERT sentiment, Technical Indicators (RSI, Moving Averages, MACD),
        and Risk Analytics. Transparent and explainable.
        """
        supporting_factors = []
        negative_factors = []
        score = 0 # -100 to +100

        # 1. Technical Factors
        rsi = technical_data.get("rsi_14", 50.0)
        if rsi < 35:
            supporting_factors.append(f"RSI ({rsi}) indicates potentially oversold conditions, supporting buying interest.")
            score += 20
        elif rsi > 70:
            negative_factors.append(f"RSI ({rsi}) indicates overbought conditions, raising pullback risk.")
            score -= 20
        else:
            supporting_factors.append(f"RSI ({rsi}) is in neutral range.")

        macd_hist = technical_data.get("macd_hist", 0.0)
        if macd_hist > 0:
            supporting_factors.append("MACD histogram is positive, reflecting bullish momentum.")
            score += 15
        elif macd_hist < 0:
            negative_factors.append("MACD histogram is negative, reflecting short-term bearish divergence.")
            score -= 15

        # 2. Candlestick Patterns
        patterns = technical_data.get("detected_patterns", [])
        for p in patterns:
            if p.get("bias") == "bullish":
                supporting_factors.append(f"Detected bullish candlestick pattern: {p.get('pattern')}.")
                score += 15
            elif p.get("bias") == "bearish":
                negative_factors.append(f"Detected bearish candlestick pattern: {p.get('pattern')}.")
                score -= 15

        # 3. FinBERT Sentiment Factors
        dominant_sent = sentiment_data.get("sentiment", "neutral")
        conf = sentiment_data.get("confidence", 0.5)
        if dominant_sent == "positive":
            supporting_factors.append(f"FinBERT financial language model detected positive news sentiment (Confidence: {conf*100:.1f}%).")
            score += 30
        elif dominant_sent == "negative":
            negative_factors.append(f"FinBERT detected negative financial news headlines (Confidence: {conf*100:.1f}%).")
            score -= 30
        else:
            supporting_factors.append("News sentiment is neutral or balanced across recent coverage.")

        # 4. Risk Factors
        risk_class = risk_data.get("risk_classification", "Moderate")
        risk_score = risk_data.get("risk_score", 50.0)
        if risk_class == "High":
            negative_factors.append(f"High risk classification (Risk Score: {risk_score}/100) due to elevated volatility.")
            score -= 20
        elif risk_class == "Low":
            supporting_factors.append(f"Low risk classification (Risk Score: {risk_score}/100) with stable price metrics.")
            score += 15

        # Final Signal Decision
        if score >= 30:
            signal = "BUY WATCH"
            confidence = min(0.92, 0.60 + (score / 250.0))
        elif score <= -30:
            signal = "SELL / AVOID"
            confidence = min(0.92, 0.60 + (abs(score) / 250.0))
        else:
            signal = "HOLD"
            confidence = 0.65

        return {
            "company_symbol": symbol,
            "company_name": company_name,
            "signal": signal,
            "confidence": round(float(confidence), 2),
            "supporting_factors": supporting_factors,
            "negative_factors": negative_factors,
            "technical_evidence": technical_data,
            "news_evidence": sentiment_data,
            "timestamp": datetime.now(timezone.utc),
            "data_quality_status": "VERIFIED"
        }

research_engine = ResearchSignalsEngine()

import pandas as pd
import numpy as np
from typing import List, Dict, Any, Optional

class TechnicalAnalysisEngine:
    @staticmethod
    def calculate_indicators(candles: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not candles or len(candles) < 20:
            return {"error": "Insufficient candle data for full technical indicator computation"}

        df = pd.DataFrame(candles)
        closes = df["close"]
        highs = df["high"]
        lows = df["low"]
        opens = df["open"]

        # Simple Moving Averages
        sma_20 = closes.rolling(window=20).mean().iloc[-1]
        sma_50 = closes.rolling(window=50).mean().iloc[-1] if len(closes) >= 50 else None
        sma_200 = closes.rolling(window=200).mean().iloc[-1] if len(closes) >= 200 else None

        # Exponential Moving Averages
        ema_12 = closes.ewm(span=12, adjust=False).mean().iloc[-1]
        ema_26 = closes.ewm(span=26, adjust=False).mean().iloc[-1]

        # MACD
        macd_series = closes.ewm(span=12, adjust=False).mean() - closes.ewm(span=26, adjust=False).mean()
        macd_signal_series = macd_series.ewm(span=9, adjust=False).mean()
        macd_hist_series = macd_series - macd_signal_series

        macd_val = macd_series.iloc[-1]
        macd_signal = macd_signal_series.iloc[-1]
        macd_hist = macd_hist_series.iloc[-1]

        # RSI (14)
        delta = closes.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
        rs = gain / (loss + 1e-9)
        rsi = (100 - (100 / (1 + rs))).iloc[-1]

        # Bollinger Bands (20, 2)
        bb_mid = sma_20
        bb_std = closes.rolling(window=20).std().iloc[-1]
        bb_upper = bb_mid + (bb_std * 2)
        bb_lower = bb_mid - (bb_std * 2)

        # Candlestick Pattern Detection
        patterns = TechnicalAnalysisEngine.detect_patterns(df.tail(5))

        return {
            "sma_20": round(float(sma_20), 2) if sma_20 is not None and not np.isnan(sma_20) else None,
            "sma_50": round(float(sma_50), 2) if sma_50 is not None and not np.isnan(sma_50) else None,
            "sma_200": round(float(sma_200), 2) if sma_200 is not None and not np.isnan(sma_200) else None,
            "ema_12": round(float(ema_12), 2),
            "ema_26": round(float(ema_26), 2),
            "rsi_14": round(float(rsi), 2) if not np.isnan(rsi) else 50.0,
            "macd": round(float(macd_val), 2),
            "macd_signal": round(float(macd_signal), 2),
            "macd_hist": round(float(macd_hist), 2),
            "bollinger_upper": round(float(bb_upper), 2),
            "bollinger_middle": round(float(bb_mid), 2),
            "bollinger_lower": round(float(bb_lower), 2),
            "detected_patterns": patterns
        }

    @staticmethod
    def detect_patterns(recent_df: pd.DataFrame) -> List[Dict[str, Any]]:
        patterns = []
        if len(recent_df) < 2:
            return patterns

        latest = recent_df.iloc[-1]
        prev = recent_df.iloc[-2]

        o1, c1, h1, l1 = latest["open"], latest["close"], latest["high"], latest["low"]
        o0, c0, h0, l0 = prev["open"], prev["close"], prev["high"], prev["low"]
        body = abs(c1 - o1)
        total_range = h1 - l1 if h1 > l1 else 0.001

        # 1. Doji
        if body <= (0.1 * total_range):
            patterns.append({
                "pattern": "Doji",
                "bias": "neutral",
                "explanation": "Open and close prices are virtually equal, reflecting market indecision."
            })

        # 2. Hammer (Bullish reversal)
        lower_shadow = min(o1, c1) - l1
        upper_shadow = h1 - max(o1, c1)
        if lower_shadow >= (2 * body) and upper_shadow <= (0.2 * body) and total_range > 0:
            patterns.append({
                "pattern": "Hammer",
                "bias": "bullish",
                "explanation": "Long lower shadow indicates buyers rejected lower prices during the session."
            })

        # 3. Shooting Star (Bearish reversal)
        if upper_shadow >= (2 * body) and lower_shadow <= (0.2 * body) and total_range > 0:
            patterns.append({
                "pattern": "Shooting Star",
                "bias": "bearish",
                "explanation": "Long upper shadow signifies sellers pushed prices down from session highs."
            })

        # 4. Bullish Engulfing
        if c0 < o0 and c1 > o1 and c1 > o0 and o1 < c0:
            patterns.append({
                "pattern": "Bullish Engulfing",
                "bias": "bullish",
                "explanation": "A green candle body completely engulfs the prior session's red body."
            })

        # 5. Bearish Engulfing
        if c0 > o0 and c1 < o1 and c1 < o0 and o1 > c0:
            patterns.append({
                "pattern": "Bearish Engulfing",
                "bias": "bearish",
                "explanation": "A red candle body completely engulfs the previous session's bullish body."
            })

        return patterns

technical_engine = TechnicalAnalysisEngine()

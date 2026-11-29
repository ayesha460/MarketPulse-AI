import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List, Optional, Tuple
import logging
import zoneinfo

from app.core.calendar import IndianMarketCalendar, IST

logger = logging.getLogger(__name__)

INDIAN_INDICES = [
    {"symbol": "^NSEI", "name": "NIFTY 50", "unit": "Index Points"},
    {"symbol": "^BSESN", "name": "SENSEX", "unit": "Index Points"},
    {"symbol": "^NSEBANK", "name": "BANK NIFTY", "unit": "Index Points"},
    {"symbol": "^CNXIT", "name": "NIFTY IT", "unit": "Index Points"},
    {"symbol": "^CNXAUTO", "name": "NIFTY AUTO", "unit": "Index Points"}
]

# Troy ounce in grams: 1 ozt = 31.1034768 grams
TROY_OUNCE_IN_GRAMS = 31.1034768

def determine_data_status(market_data_dt: Optional[datetime], is_market_open: bool, is_historical: bool = False) -> str:
    """
    Assigns honest data status based on exchange state and timestamp freshness.
    Options:
    - LIVE: Session open and data received within recent interval
    - DELAYED: Data delayed by provider during an open session
    - LAST CLOSE: Market is closed, showing verified closing prices of the most recent session
    - HISTORICAL: Historical archive / older session data
    - DEMO: Explicit synthetic/mock data
    - UNAVAILABLE: Provider offline / failed fetch
    """
    if market_data_dt is None:
        return "UNAVAILABLE"

    if not is_market_open:
        return "LAST CLOSE"

    # Market is open: check timestamp age
    now_utc = datetime.now(timezone.utc)
    if market_data_dt.tzinfo is None:
        market_data_utc = market_data_dt.replace(tzinfo=timezone.utc)
    else:
        market_data_utc = market_data_dt.astimezone(timezone.utc)

    age_minutes = (now_utc - market_data_utc).total_seconds() / 60.0
    if age_minutes <= 15:
        return "LIVE"
    else:
        return "DELAYED"


class MarketDataProvider:
    @staticmethod
    def get_market_indices() -> List[Dict[str, Any]]:
        results = []
        is_open = IndianMarketCalendar.is_market_open()
        fetched_at = datetime.now(timezone.utc)

        for idx in INDIAN_INDICES:
            sym = idx["symbol"]
            name = idx["name"]
            unit = idx["unit"]
            try:
                ticker = yf.Ticker(sym)
                hist = ticker.history(period="5d", interval="1d")
                if not hist.empty and len(hist) >= 1:
                    latest = hist.iloc[-1]
                    prev_close = hist.iloc[-2]["Close"] if len(hist) >= 2 else latest["Open"]
                    curr_val = round(float(latest["Close"]), 2)
                    change = round(curr_val - float(prev_close), 2)
                    change_pct = round((change / float(prev_close)) * 100, 2)

                    # Extract bar timestamp from DataFrame index
                    bar_idx = hist.index[-1]
                    if hasattr(bar_idx, "to_pydatetime"):
                        market_data_ts = bar_idx.to_pydatetime()
                    else:
                        market_data_ts = bar_idx

                    # Ensure timezone awareness
                    if market_data_ts.tzinfo is None:
                        market_data_ts = market_data_ts.replace(tzinfo=IST)

                    data_status = determine_data_status(market_data_ts, is_open)

                    results.append({
                        "symbol": sym,
                        "name": name,
                        "unit": unit,
                        "current_value": curr_val,
                        "change": change,
                        "change_pct": change_pct,
                        "day_high": round(float(latest["High"]), 2),
                        "day_low": round(float(latest["Low"]), 2),
                        "data_provider": "yfinance",
                        "data_status": data_status,
                        "market_data_timestamp": market_data_ts.isoformat(),
                        "fetched_at": fetched_at.isoformat()
                    })
                else:
                    results.append(MarketDataProvider._unavailable_index(sym, name, unit, fetched_at))
            except Exception as e:
                logger.warning(f"Error fetching index {sym}: {e}")
                results.append(MarketDataProvider._unavailable_index(sym, name, unit, fetched_at))
        return results

    @staticmethod
    def _unavailable_index(sym: str, name: str, unit: str, fetched_at: datetime) -> Dict[str, Any]:
        return {
            "symbol": sym,
            "name": name,
            "unit": unit,
            "current_value": 0.0,
            "change": 0.0,
            "change_pct": 0.0,
            "day_high": None,
            "day_low": None,
            "data_provider": "yfinance",
            "data_status": "UNAVAILABLE",
            "market_data_timestamp": None,
            "fetched_at": fetched_at.isoformat()
        }

    @staticmethod
    def get_stock_data(symbol: str, period: str = "1mo", interval: str = "1d") -> Dict[str, Any]:
        fetched_at = datetime.now(timezone.utc)
        is_open = IndianMarketCalendar.is_market_open()

        try:
            ticker = yf.Ticker(symbol)
            hist = ticker.history(period=period, interval=interval)

            candles = []
            market_data_ts = None

            if not hist.empty:
                for idx, row in hist.iterrows():
                    candles.append({
                        "time": idx.strftime("%Y-%m-%d %H:%M:%S") if interval in ["1m", "5m", "15m", "1h"] else idx.strftime("%Y-%m-%d"),
                        "open": round(float(row["Open"]), 2),
                        "high": round(float(row["High"]), 2),
                        "low": round(float(row["Low"]), 2),
                        "close": round(float(row["Close"]), 2),
                        "volume": int(row["Volume"])
                    })

                bar_idx = hist.index[-1]
                market_data_ts = bar_idx.to_pydatetime() if hasattr(bar_idx, "to_pydatetime") else bar_idx
                if market_data_ts.tzinfo is None:
                    market_data_ts = market_data_ts.replace(tzinfo=IST)

                curr_price = candles[-1]["close"]
                prev_price = candles[-2]["close"] if len(candles) >= 2 else candles[-1]["open"]
                change = round(curr_price - prev_price, 2)
                change_pct = round((change / prev_price) * 100, 2)
                data_status = determine_data_status(market_data_ts, is_open)
            else:
                curr_price = 0.0
                change = 0.0
                change_pct = 0.0
                data_status = "UNAVAILABLE"

            return {
                "symbol": symbol,
                "current_price": curr_price,
                "change": change,
                "change_pct": change_pct,
                "volume": candles[-1]["volume"] if candles else 0,
                "candles": candles,
                "data_status": data_status,
                "data_provider": "yfinance",
                "market_data_timestamp": market_data_ts.isoformat() if market_data_ts else None,
                "fetched_at": fetched_at.isoformat()
            }
        except Exception as e:
            logger.error(f"Error fetching stock data for {symbol}: {e}")
            return {
                "symbol": symbol,
                "current_price": 0.0,
                "change": 0.0,
                "change_pct": 0.0,
                "volume": 0,
                "candles": [],
                "data_status": "UNAVAILABLE",
                "data_provider": "yfinance",
                "market_data_timestamp": None,
                "fetched_at": fetched_at.isoformat()
            }

    @staticmethod
    def get_usd_inr_rate() -> Tuple[float, Optional[datetime]]:
        """
        Retrieves the latest USD/INR exchange rate (INR=X).
        Returns: (rate, timestamp)
        """
        try:
            ticker = yf.Ticker("INR=X")
            h = ticker.history(period="5d", interval="1d")
            if not h.empty:
                val = float(h.iloc[-1]["Close"])
                idx = h.index[-1]
                ts = idx.to_pydatetime() if hasattr(idx, "to_pydatetime") else idx
                if ts.tzinfo is None:
                    ts = ts.replace(tzinfo=timezone.utc)
                return val, ts
        except Exception as e:
            logger.warning(f"Error fetching USD/INR rate: {e}")
        return 86.0, None # Conservative baseline if unavailable

    @classmethod
    def get_gold_and_forex(cls) -> List[Dict[str, Any]]:
        """
        Retrieves verified Gold and Forex pairs:
        - Gold: COMEX GC=F quote is in USD per troy ounce.
          Converted explicitly to INR per 10 grams via:
          Gold (INR / 10g) = (Gold_USD_per_oz * USD_INR_Rate / 31.1034768) * 10
        - USD/INR, EUR/INR, GBP/INR in exact INR per currency unit.
        """
        results = []
        fetched_at = datetime.now(timezone.utc)
        is_open = IndianMarketCalendar.is_market_open()

        # Step 1: Get USD/INR for gold conversion
        usd_inr_rate, usd_inr_ts = cls.get_usd_inr_rate()

        # Process Gold
        try:
            t = yf.Ticker("GC=F")
            h = t.history(period="1mo", interval="1d")
            if not h.empty:
                latest = h.iloc[-1]
                prev = h.iloc[-2]["Close"] if len(h) >= 2 else latest["Open"]
                gold_usd_oz = float(latest["Close"])
                prev_usd_oz = float(prev)

                # Verified unit conversion: USD/oz -> INR/10g
                # 1 troy oz = 31.1034768 grams => per gram = gold_usd_oz * usd_inr / 31.1034768
                # 10 grams = per gram * 10
                gold_inr_10g = round((gold_usd_oz * usd_inr_rate / TROY_OUNCE_IN_GRAMS) * 10, 2)
                prev_inr_10g = round((prev_usd_oz * usd_inr_rate / TROY_OUNCE_IN_GRAMS) * 10, 2)
                chg = round(gold_inr_10g - prev_inr_10g, 2)
                chg_pct = round((chg / prev_inr_10g) * 100, 2)

                ts = h.index[-1].to_pydatetime() if hasattr(h.index[-1], "to_pydatetime") else h.index[-1]
                if ts.tzinfo is None:
                    ts = ts.replace(tzinfo=timezone.utc)

                data_status = determine_data_status(ts, is_open)

                trend = []
                for dt, row in h.tail(15).iterrows():
                    val_usd = float(row["Close"])
                    trend.append({
                        "date": dt.strftime("%b %d"),
                        "value": round((val_usd * usd_inr_rate / TROY_OUNCE_IN_GRAMS) * 10, 2)
                    })

                results.append({
                    "pair": "GOLD_INR",
                    "name": "Gold 24k (INR / 10g)",
                    "unit": "INR per 10 grams (converted from COMEX GC=F USD/oz)",
                    "source_instrument": "COMEX: GC=F (USD/oz)",
                    "usd_inr_conversion_rate": round(usd_inr_rate, 4),
                    "current_value": gold_inr_10g,
                    "change": chg,
                    "change_pct": chg_pct,
                    "historical_trend": trend,
                    "data_provider": "yfinance (COMEX GC=F & FX)",
                    "data_status": data_status,
                    "market_data_timestamp": ts.isoformat(),
                    "fetched_at": fetched_at.isoformat()
                })
            else:
                results.append(cls._unavailable_forex("GOLD_INR", "Gold 24k (INR / 10g)", "INR per 10 grams", fetched_at))
        except Exception as e:
            logger.warning(f"Error calculating Gold INR: {e}")
            results.append(cls._unavailable_forex("GOLD_INR", "Gold 24k (INR / 10g)", "INR per 10 grams", fetched_at))

        # Process Forex Pairs: USD/INR, EUR/INR, GBP/INR
        forex_specs = [
            {"pair": "USD_INR", "name": "USD / INR", "y_symbol": "INR=X", "unit": "INR per 1 USD"},
            {"pair": "EUR_INR", "name": "EUR / INR", "y_symbol": "EURINR=X", "unit": "INR per 1 EUR"},
            {"pair": "GBP_INR", "name": "GBP / INR", "y_symbol": "GBPINR=X", "unit": "INR per 1 GBP"}
        ]

        for fx in forex_specs:
            try:
                t = yf.Ticker(fx["y_symbol"])
                h = t.history(period="1mo", interval="1d")
                if not h.empty:
                    latest = h.iloc[-1]
                    prev = h.iloc[-2]["Close"] if len(h) >= 2 else latest["Open"]
                    val = round(float(latest["Close"]), 4)
                    prev_val = round(float(prev), 4)
                    chg = round(val - prev_val, 4)
                    chg_pct = round((chg / prev_val) * 100, 2)

                    ts = h.index[-1].to_pydatetime() if hasattr(h.index[-1], "to_pydatetime") else h.index[-1]
                    if ts.tzinfo is None:
                        ts = ts.replace(tzinfo=timezone.utc)

                    data_status = determine_data_status(ts, is_open)

                    trend = []
                    for dt, row in h.tail(15).iterrows():
                        trend.append({
                            "date": dt.strftime("%b %d"),
                            "value": round(float(row["Close"]), 4)
                        })

                    results.append({
                        "pair": fx["pair"],
                        "name": fx["name"],
                        "unit": fx["unit"],
                        "source_instrument": fx["y_symbol"],
                        "current_value": val,
                        "change": chg,
                        "change_pct": chg_pct,
                        "historical_trend": trend,
                        "data_provider": "yfinance",
                        "data_status": data_status,
                        "market_data_timestamp": ts.isoformat(),
                        "fetched_at": fetched_at.isoformat()
                    })
                else:
                    results.append(cls._unavailable_forex(fx["pair"], fx["name"], fx["unit"], fetched_at))
            except Exception as e:
                logger.warning(f"Error fetching {fx['pair']}: {e}")
                results.append(cls._unavailable_forex(fx["pair"], fx["name"], fx["unit"], fetched_at))

        return results

    @staticmethod
    def _unavailable_forex(pair: str, name: str, unit: str, fetched_at: datetime) -> Dict[str, Any]:
        return {
            "pair": pair,
            "name": name,
            "unit": unit,
            "current_value": 0.0,
            "change": 0.0,
            "change_pct": 0.0,
            "historical_trend": [],
            "data_provider": "yfinance",
            "data_status": "UNAVAILABLE",
            "market_data_timestamp": None,
            "fetched_at": fetched_at.isoformat()
        }

market_data_provider = MarketDataProvider()

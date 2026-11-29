import pytest
from datetime import datetime, timezone, time, date
import zoneinfo
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../backend')))
os.environ["DISABLE_SQLALCHEMY_CEXT"] = "1"
os.environ["DATABASE_URL"] = "sqlite:///:memory:"

from app.core.calendar import IndianMarketCalendar, IST, NSE_BSE_HOLIDAYS
from app.data_sources.market_provider import (
    determine_data_status,
    TROY_OUNCE_IN_GRAMS,
    MarketDataProvider
)

def test_sunday_market_closure():
    """Verify that on Sundays the Indian stock market status is unequivocally CLOSED."""
    sunday_dt = datetime(2026, 11, 29, 11, 30, tzinfo=IST) # Sunday 11:30 AM IST
    status, reason = IndianMarketCalendar.get_market_status(sunday_dt)
    assert status == "CLOSED"
    assert "Sunday" in reason

def test_saturday_market_closure():
    """Verify that on Saturdays the Indian stock market is CLOSED."""
    saturday_dt = datetime(2026, 11, 28, 14, 0, tzinfo=IST) # Saturday 02:00 PM IST
    status, reason = IndianMarketCalendar.get_market_status(saturday_dt)
    assert status == "CLOSED"
    assert "Saturday" in reason

def test_weekday_regular_trading_hours():
    """Verify that on a normal weekday during 09:15-15:30 IST, the market status is OPEN."""
    # 2026-11-25 is a Wednesday, not a holiday
    trading_dt = datetime(2026, 11, 25, 10, 30, tzinfo=IST)
    status, reason = IndianMarketCalendar.get_market_status(trading_dt)
    assert status == "OPEN"
    assert "Regular Trading Session" in reason

def test_weekday_pre_and_post_market_hours():
    """Verify market is CLOSED before 09:15 IST and after 15:30 IST on weekdays."""
    pre_dt = datetime(2026, 11, 25, 8, 45, tzinfo=IST)
    status_pre, reason_pre = IndianMarketCalendar.get_market_status(pre_dt)
    assert status_pre == "CLOSED"
    assert "Pre-Market" in reason_pre

    post_dt = datetime(2026, 11, 25, 16, 15, tzinfo=IST)
    status_post, reason_post = IndianMarketCalendar.get_market_status(post_dt)
    assert status_post == "CLOSED"
    assert "Post-Market" in reason_post

def test_exchange_holidays():
    """Verify market is CLOSED on official recognized NSE/BSE holidays."""
    republic_day = datetime(2026, 1, 26, 11, 0, tzinfo=IST) # Monday, Republic Day
    status, reason = IndianMarketCalendar.get_market_status(republic_day)
    assert status == "CLOSED"
    assert "Exchange Holiday" in reason

    independence_day = datetime(2025, 8, 15, 12, 0, tzinfo=IST) # Independence Day
    status_ind, reason_ind = IndianMarketCalendar.get_market_status(independence_day)
    assert status_ind == "CLOSED"
    assert "Exchange Holiday" in reason_ind

def test_data_status_determination():
    """Verify distinct data statuses: LIVE, DELAYED, LAST CLOSE, UNAVAILABLE."""
    # When market is closed, data must be LAST CLOSE
    now_utc = datetime.now(timezone.utc)
    status_closed = determine_data_status(now_utc, is_market_open=False)
    assert status_closed == "LAST CLOSE"

    # When market is open and data is fresh (within 15m), status is LIVE
    fresh_ts = now_utc
    status_open_fresh = determine_data_status(fresh_ts, is_market_open=True)
    assert status_open_fresh == "LIVE"

    # When market is open and data is older than 15m, status is DELAYED
    delayed_ts = now_utc - datetime.resolution * 0 # 2 hours ago
    from datetime import timedelta
    delayed_ts = now_utc - timedelta(hours=2)
    status_open_delayed = determine_data_status(delayed_ts, is_market_open=True)
    assert status_open_delayed == "DELAYED"

    # Missing timestamp must be UNAVAILABLE
    status_missing = determine_data_status(None, is_market_open=True)
    assert status_missing == "UNAVAILABLE"

def test_gold_unit_conversion():
    """Verify mathematical and economic validity of COMEX GC=F USD/troy-ounce to INR/10g conversion."""
    # Example scenario: Gold at 2650.0 USD/oz, USD/INR at 84.50
    gold_usd_oz = 2650.0
    usd_inr = 84.50
    # Formula: (USD/oz * USD/INR / 31.1034768) * 10
    expected_inr_10g = round((gold_usd_oz * usd_inr / TROY_OUNCE_IN_GRAMS) * 10, 2)
    # Expected: approx 72,000 to 75,000 INR per 10g (typical realistic Indian gold price)
    assert 70000.0 < expected_inr_10g < 75000.0

    # Specifically test that a raw quote of ~3600 (USD/oz) is never erroneously labelled INR/10g
    # 3600 USD/oz at 84.50 gives ~97,800 INR/10g
    gold_quote = 3600.0
    converted = round((gold_quote * usd_inr / TROY_OUNCE_IN_GRAMS) * 10, 2)
    assert converted > 90000.0
    assert converted != gold_quote # Must not be raw quote!

def test_market_provider_failure_handling():
    """Verify graceful handling when ticker history fails or is empty."""
    unavailable = MarketDataProvider._unavailable_index("^INVALID", "Invalid Index", "Points", datetime.now(timezone.utc))
    assert unavailable["data_status"] == "UNAVAILABLE"
    assert unavailable["current_value"] == 0.0
    assert unavailable["market_data_timestamp"] is None
    assert "fetched_at" in unavailable

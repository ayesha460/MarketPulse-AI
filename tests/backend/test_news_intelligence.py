import pytest
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../backend')))
os.environ["DISABLE_SQLALCHEMY_CEXT"] = "1"
os.environ["DATABASE_URL"] = "sqlite:///:memory:"

from app.data_sources.news_collector import NewsValidator, NewsCollector
from app.analytics.transmission import MarketTransmissionEngine

def test_reject_junk_boilerplate_headlines():
    """Verify that boilerplate website/domain notices are strictly rejected."""
    junk_cases = [
        "Own this website 2026-11-29 05:00",
        "Buy this domain now at auction",
        "Domain for sale - inquire here",
        "Cookie Policy and Privacy Choices",
        "Click here to read more about our updates",
        "Advertisement",
        "Sponsored Content by Partner",
        "404 Not Found",
        "Subscribe to newsletter",
        "Short",  # Too short
        "Lorem ipsum dolor sit amet",
        "FlipSo network updates"
    ]
    for headline in junk_cases:
        assert NewsValidator.is_valid_headline(headline) is False, f"Failed to reject junk headline: {headline}"

def test_accept_genuine_financial_headlines():
    """Verify that genuine financial and economic headlines pass validation."""
    valid_cases = [
        "Fed signals measured approach on rate adjustments amid persistent inflation data",
        "Brent crude drops below $74 as OPEC+ deliberations delay planned output increases",
        "Tata Consultancy Services secures multi-year cloud transformation contract in Europe",
        "RBI Monetary Policy Committee maintains repo rate at 6.5% to balance growth",
        "Asian markets trade mixed following Wall Street holiday tech retreat"
    ]
    for headline in valid_cases:
        assert NewsValidator.is_valid_headline(headline) is True, f"Erroneously rejected valid headline: {headline}"

def test_validate_urls_and_reject_spam_domains():
    """Verify URL validation rejects flipso, parked domains, or unverified schemes."""
    # Invalid URLs
    assert NewsValidator.is_valid_url("https://flipso.com/p/7d4892aadd8052bab57a93e08afa057d") is False
    assert NewsValidator.is_valid_url("ftp://reuters.com/news/123") is False
    assert NewsValidator.is_valid_url("javascript:void(0)") is False
    assert NewsValidator.is_valid_url("not-a-valid-url") is False

    # Domain mismatch
    allowed = ["bbc.co.uk", "www.bbc.co.uk"]
    assert NewsValidator.is_valid_url("https://malicious-site.com/article", allowed) is False
    assert NewsValidator.is_valid_url("https://www.bbc.co.uk/news/articles/c6r7g4e3yep1o", allowed) is True

def test_market_transmission_crude_oil():
    """Verify crude oil article maps to energy/OMCs and current account deficit explanation."""
    title = "Brent crude declines sharply as global demand concerns outweigh Middle East risks"
    res = MarketTransmissionEngine.analyze_transmission(title)
    assert res["category"] == "Crude Oil & Energy"
    assert "Energy" in res["affected_sectors"]
    assert "RELIANCE.NS" in res["affected_symbols"]
    assert "CAD" in res["explanation"] or "import" in res["explanation"].lower()

def test_market_transmission_us_fed():
    """Verify US Fed rate news maps to FII capital flows and IT/Banking transmission."""
    title = "Federal Reserve signals steady interest rate stance as jobs growth moderates"
    res = MarketTransmissionEngine.analyze_transmission(title)
    assert res["category"] == "US Federal Reserve & Interest Rates"
    assert "Banking" in res["affected_sectors"]
    assert "HDFCBANK.NS" in res["affected_symbols"]

def test_market_transmission_tariffs():
    """Verify global trade tariff news maps to export competitiveness and metals/pharma."""
    title = "New import tariffs and border duties proposed on international trade"
    res = MarketTransmissionEngine.analyze_transmission(title)
    assert res["category"] == "Global Trade, Tariffs & Protectionism"
    assert "Metals" in res["affected_sectors"]

def test_never_label_publisher_without_verification():
    """Verify news collector attributes only genuine publisher names."""
    articles = NewsCollector.fetch_feed_news()
    for a in articles:
        assert "flipso.com" not in a["url"]
        assert "Own this website" not in a["title"]
        if a["publisher"] == "BBC News":
            assert "bbc." in a["url"]
        elif a["publisher"] == "New York Times":
            assert "nytimes.com" in a["url"]
        elif a["publisher"] == "The Guardian":
            assert "theguardian.com" in a["url"]

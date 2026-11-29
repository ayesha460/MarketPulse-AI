import feedparser
from bs4 import BeautifulSoup
from datetime import datetime, timezone
import logging
from typing import List, Dict, Any, Optional
from urllib.parse import urlparse
import re

logger = logging.getLogger(__name__)

# Verified, active RSS feeds covering Indian business & verified international publications
NEWS_SOURCES = [
    {
        "category": "national",
        "source": "Economic Times - Markets",
        "publisher": "Economic Times",
        "url": "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms",
        "allowed_domains": ["economictimes.indiatimes.com", "indiatimes.com"]
    },
    {
        "category": "national",
        "source": "LiveMint - Market News",
        "publisher": "LiveMint",
        "url": "https://www.livemint.com/rss/markets",
        "allowed_domains": ["livemint.com", "www.livemint.com"]
    },
    {
        "category": "national",
        "source": "The Hindu Business - Markets",
        "publisher": "The Hindu",
        "url": "https://www.thehindu.com/business/markets/feeder/default.rss",
        "allowed_domains": ["thehindu.com", "www.thehindu.com"]
    },
    {
        "category": "international",
        "source": "BBC News - Global Business",
        "publisher": "BBC News",
        "url": "https://feeds.bbci.co.uk/news/business/rss.xml",
        "allowed_domains": ["bbc.co.uk", "www.bbc.co.uk", "bbc.com", "www.bbc.com"]
    },
    {
        "category": "international",
        "source": "New York Times - Global Economy",
        "publisher": "New York Times",
        "url": "https://rss.nytimes.com/services/xml/rss/nyt/Economy.xml",
        "allowed_domains": ["nytimes.com", "www.nytimes.com"]
    },
    {
        "category": "international",
        "source": "The Guardian - Global Economics",
        "publisher": "The Guardian",
        "url": "https://www.theguardian.com/business/economics/rss",
        "allowed_domains": ["theguardian.com", "www.theguardian.com"]
    }
]

# Patterns for rejected boilerplate, parked domains, ads, and junk headlines
JUNK_HEADLINE_PATTERNS = [
    r"^own this website",
    r"buy this domain",
    r"domain for sale",
    r"click here to",
    r"cookie (policy|notice|preferences|consent)",
    r"privacy policy",
    r"terms (of service|and conditions|of use)",
    r"^advertisement",
    r"^sponsored content",
    r"^subscribe to",
    r"^login / sign up",
    r"^navigation",
    r"^404 (not found|error)",
    r"^untitled",
    r"lorem ipsum",
    r"^feedburner",
    r"^flipso"
]

class NewsValidator:
    """
    Validates news articles to ensure zero boilerplate, valid URLs, and legitimate publisher domains.
    """

    @classmethod
    def is_valid_headline(cls, headline: str) -> bool:
        if not headline or not isinstance(headline, str):
            return False

        clean = headline.strip().lower()

        # Length checks: Genuine news headlines are usually 10-300 chars
        if len(clean) < 10 or len(clean) > 350:
            return False

        # Reject headlines with fewer than 3 words
        if len(clean.split()) < 3:
            return False

        # Reject boilerplate/junk matches
        for pattern in JUNK_HEADLINE_PATTERNS:
            if re.search(pattern, clean):
                return False

        return True

    @classmethod
    def is_valid_url(cls, url: str, allowed_domains: Optional[List[str]] = None) -> bool:
        if not url or not isinstance(url, str):
            return False

        parsed = urlparse(url.strip())
        if not parsed.scheme or parsed.scheme not in ["http", "https"]:
            return False

        domain = parsed.netloc.lower()
        if not domain:
            return False

        # Never permit spam/parked redirect domains like flipso.com
        blocked_domains = ["flipso.com", "feedproxy.google.com", "parked.com", "sedoparking.com"]
        for blocked in blocked_domains:
            if blocked in domain:
                return False

        if allowed_domains:
            domain_matched = False
            for allowed in allowed_domains:
                if domain == allowed or domain.endswith("." + allowed):
                    domain_matched = True
                    break
            if not domain_matched:
                return False

        return True

    @classmethod
    def clean_text(cls, raw_html: str) -> str:
        if not raw_html:
            return ""
        soup = BeautifulSoup(raw_html, "html.parser")
        text = soup.get_text(separator=" ").strip()
        # Clean extra whitespace
        return re.sub(r'\s+', ' ', text).strip()


class NewsCollector:
    @classmethod
    def fetch_feed_news(cls) -> List[Dict[str, Any]]:
        articles = []
        seen_urls = set()

        for src in NEWS_SOURCES:
            src_url = src["url"]
            allowed_domains = src.get("allowed_domains", [])
            publisher = src["publisher"]
            category = src["category"]

            try:
                feed = feedparser.parse(src_url)
                if getattr(feed, "bozo", 0) and not feed.entries:
                    logger.warning(f"Feed error or bozo for {src_url}")
                    continue

                for entry in feed.entries[:10]:
                    link = entry.get("link", "").strip()
                    title = NewsValidator.clean_text(entry.get("title", ""))

                    # 1. Headline Quality & Boilerplate Validation
                    if not NewsValidator.is_valid_headline(title):
                        logger.info(f"Rejected invalid or boilerplate headline: '{title}' from {src['source']}")
                        continue

                    # 2. URL & Domain Validation
                    if not NewsValidator.is_valid_url(link, allowed_domains):
                        logger.info(f"Rejected invalid URL or unverified domain: '{link}' for {src['source']}")
                        continue

                    # 3. Duplicate check across session
                    if link in seen_urls:
                        continue
                    seen_urls.add(link)

                    # Extract & clean summary
                    summary = NewsValidator.clean_text(entry.get("summary", entry.get("description", "")))

                    # Parse published date or default to now
                    pub_parsed = entry.get("published_parsed")
                    if pub_parsed:
                        pub_dt = datetime(*pub_parsed[:6], tzinfo=timezone.utc)
                    else:
                        pub_dt = datetime.now(timezone.utc)

                    articles.append({
                        "title": title,
                        "clean_title": title,
                        "content": summary,
                        "source": src["source"],
                        "publisher": publisher,
                        "url": link,
                        "category": category,
                        "published_at": pub_dt,
                        "data_status": "LIVE"
                    })
            except Exception as e:
                logger.warning(f"Could not fetch feed {src_url}: {e}")

        return articles

news_collector = NewsCollector()

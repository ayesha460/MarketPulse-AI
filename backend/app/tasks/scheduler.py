from apscheduler.schedulers.background import BackgroundScheduler
import logging
from app.database.session import SessionLocal
from app.data_sources.news_collector import news_collector
from app.models.entities import NewsArticle, SentimentAnalysis
from app.ml.finbert.pipeline import finbert_engine
from app.ml.ner.entity_extractor import entity_recognizer
from app.analytics.transmission import market_transmission_engine

logger = logging.getLogger(__name__)
scheduler = BackgroundScheduler()

def ingest_and_process_news():
    logger.info("Executing scheduled news collection & FinBERT processing...")
    db = SessionLocal()
    try:
        articles = news_collector.fetch_feed_news()
        new_count = 0
        for item in articles:
            # Check duplicate by URL
            exists = db.query(NewsArticle).filter(NewsArticle.url == item["url"]).first()
            if exists:
                continue

            # 1. Save NewsArticle
            article = NewsArticle(
                title=item["title"],
                clean_title=item["clean_title"],
                content=item["content"],
                source=item["source"],
                publisher=item["publisher"],
                url=item["url"],
                category=item["category"],
                published_at=item["published_at"],
                data_status="LIVE"
            )
            db.add(article)
            db.flush() # Flush to get article.id

            # 2. NER entity extraction (companies & sectors)
            full_text = f"{item['title']}. {item['content']}"
            entities = entity_recognizer.extract_entities(full_text)

            # If international news, augment affected sectors/companies via transmission engine
            if item["category"] == "international":
                transmission = market_transmission_engine.analyze_transmission(item["title"], item.get("content", ""))
                combined_symbols = list(set(entities["matched_symbols"] + transmission["affected_symbols"]))
                combined_sectors = list(set(entities["matched_sectors"] + transmission["affected_sectors"]))
            else:
                combined_symbols = entities["matched_symbols"]
                combined_sectors = entities["matched_sectors"]

            # 3. FinBERT Sentiment Inference
            sentiment_res = finbert_engine.predict(item["title"])

            # 4. Save SentimentAnalysis
            analysis = SentimentAnalysis(
                article_id=article.id,
                model="ProsusAI/finbert",
                sentiment=sentiment_res["sentiment"],
                positive_score=sentiment_res["positive_score"],
                negative_score=sentiment_res["negative_score"],
                neutral_score=sentiment_res["neutral_score"],
                confidence=sentiment_res["confidence"],
                impact_classification="High" if sentiment_res["confidence"] > 0.85 else "Moderate",
                explanation=f"FinBERT classified as {sentiment_res['sentiment']} with confidence {sentiment_res['confidence']*100:.1f}%.",
                affected_companies=combined_symbols,
                affected_sectors=combined_sectors
            )
            db.add(analysis)
            new_count += 1

        db.commit()
        logger.info(f"Ingested and analyzed {new_count} new articles.")
    except Exception as e:
        db.rollback()
        logger.error(f"Error in news ingestion job: {e}")
    finally:
        db.close()

def start_background_tasks():
    scheduler.add_job(ingest_and_process_news, 'interval', minutes=15, id='news_refresh_job', replace_existing=True)
    scheduler.start()
    logger.info("APScheduler background tasks started.")

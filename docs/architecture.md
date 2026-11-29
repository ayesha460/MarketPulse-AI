# MarketPulse AI — Architecture Documentation

```mermaid
flowchart TD
    subgraph Data Feeds & External APIs
        RSS[National & International Financial RSS]
        YF[Yahoo Finance / Indian Stock Market Feeds]
        FX[Forex & Commodity Gold 24k Feeds]
    end

    subgraph Background Processing
        AP[APScheduler Ingestion Worker]
        NER[Named Entity Recognizer & Company Mapper]
    end

    subgraph Deep Learning NLP Engine
        FB[ProsusAI/finbert Transformer PyTorch]
        TKN[Hugging Face AutoTokenizer 512-dim]
    end

    subgraph Backend REST & WebSocket
        FAST[FastAPI Server :8000]
        SQL[SQLite / PostgreSQL Engine]
        TECH[Technical Indicators & Pattern Scanner]
        RISK[Multifactor Risk & Signal Synthesis]
    end

    subgraph Modern UI Terminal
        REACT[React 18 + Vite + TypeScript]
        TAIL[Tailwind CSS Financial Theme]
        CHARTS[Recharts & TradingView Charts]
    end

    RSS --> AP
    YF --> FAST
    FX --> FAST
    AP --> NER
    NER --> TKN
    TKN --> FB
    FB --> SQL
    FAST --> SQL
    FAST --> TECH
    FAST --> RISK
    FAST <-->|REST & WebSocket| REACT
    REACT --> TAIL
    REACT --> CHARTS
```

## System Architecture Highlights
1. **Model**: Pure PyTorch CPU/GPU inference via `transformers` library on `ProsusAI/finbert`.
2. **NER**: Contextual entity matching with word boundary validation for 16+ major Indian blue-chip equities.
3. **Analytics**: Real-time algorithmic SMA, EMA, MACD, RSI, and candlestick reversal pattern scanner (Doji, Hammer, Engulfing).
4. **Explainable Research Signals**: Non-blackbox synthesis combining FinBERT news sentiment score with volatility and moving averages.

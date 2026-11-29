# MarketPulse AI — Transformer-Based Financial Intelligence Platform

> **University Major Project**  
> *"Decode News. Understand Markets. Make Smarter Research Decisions."*

---

## 1. Project Overview
**MarketPulse AI** is an industry-grade financial intelligence and research terminal focused on Indian stock markets (NSE & BSE). The platform integrates deep learning Transformers (**`ProsusAI/finbert`**) to evaluate real-time national and international financial news sentiment, link impacts directly to Indian equities and economic sectors, compute advanced technical indicators and risk metrics, and synthesize explainable research signals.

---

## 2. Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript & Vite
- **Styling**: Tailwind CSS (Bloomberg-inspired financial terminal theme)
- **Charts**: Recharts & TradingView Lightweight Charts
- **Icons**: Lucide React
- **Routing**: React Router v6
- **HTTP Client**: Axios

### Backend
- **Framework**: Python 3.11+ / 3.12, FastAPI, Uvicorn
- **ORM & Database**: SQLAlchemy 2.0 with SQLite (development) & PostgreSQL compatibility
- **Background Scheduler**: APScheduler for automatic 15-minute news ingestion
- **Live Streams**: WebSockets for real-time market updates

### AI & Natural Language Processing
- **Deep Learning**: PyTorch 2.15+ (CPU/GPU)
- **Primary Model**: `ProsusAI/finbert` (Financial BERT fine-tuned on Financial PhraseBank)
- **Framework**: Hugging Face Transformers `AutoModelForSequenceClassification` & `AutoTokenizer`
- **NER**: Named Entity Recognition mapping news mentions to NSE/BSE stock symbols and sectors
- **Model Evaluation**: Full multi-class confusion matrix, precision, recall, and F1-score evaluation suite

---

## 3. Application Layout & Pages
1. **Overview Dashboard**: NIFTY 50, SENSEX, BANK NIFTY, Gold, USD/INR, and live FinBERT sentiment distribution.
2. **Market Explorer**: Interactive Indian stock screener with sector filters, search, and watchlist.
3. **Stock Analysis**: Comprehensive single-stock page with price history, FinBERT company news, RSI, MACD, and Bollinger Bands.
4. **AI News Intelligence**: Live news stream with FinBERT sentiment scores, confidence ratings, and interactive testing sandbox.
5. **National News**: RBI policies, SEBI updates, and quarterly corporate earnings.
6. **International News**: US Fed decisions, crude oil prices, and global macro transmission channels.
7. **Gold & Forex**: Gold 24k (INR), USD/INR, EUR/INR, and GBP/INR tracking.
8. **Technical Analysis**: Candlestick pattern detection (Doji, Hammer, Engulfing) and moving averages.
9. **Company Intelligence**: Detailed multi-metric intelligence view.
10. **Sector Analysis**: Sector sentiment heatmap across 9 key Indian industries.
11. **Risk Analytics**: Volatility, maximum drawdown, and sentiment exposure scores.
12. **Short-Term Analysis**: Intraday momentum and immediate news sentiment triggers.
13. **Long-Term Analysis**: Historical moving average trends and drawdown stability.
14. **AI Predictions**: Explainable BUY WATCH / HOLD / SELL signals with supporting evidence.
15. **Model Performance**: Test accuracy (83.3%), precision, recall, and confusion matrix on Financial PhraseBank.
16. **Data Sources**: Provenance for all feeds and models.
17. **Settings**: Configuration for background refresh and custom API keys.

---

## 4. Installation & Local Setup

### Prerequisites
- Python 3.11 or 3.12
- Node.js 18+ or Node.js 20 LTS

### Step 1: Backend Setup
```bash
# Clone the repository and enter workspace
cd MarketPluse-AI-WITH-Transformer

# Activate virtual environment
# Windows:
.\venv\Scripts\Activate.ps1

# Install requirements
pip install -r backend/requirements.txt
```

### Step 2: Initialize Database & Run Backend
```bash
# Set Python path to backend
$env:PYTHONPATH = "backend"

# Run FastAPI server with Uvicorn
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API and Swagger interactive documentation will be available at:
- **API Root**: `http://127.0.0.1:8000/api`
- **Interactive Swagger Docs**: `http://127.0.0.1:8000/docs`

### Step 3: Frontend Setup & Launch
```bash
cd frontend

# Install packages
npm install

# Run Vite development server
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 5. Running Automated Tests
```bash
python -m pytest tests/backend/test_core.py -v
```
**Test Results**: 7 passed in 16.7s covering:
- FinBERT initialization & tokenizer loading
- Live financial headline sentiment inference
- Named Entity Recognition mapping
- Technical indicator calculations (RSI, SMA, MACD)
- Multi-factor risk profiling
- AI research signal generation
- Model benchmark evaluation

---

## 6. Docker Deployment
To launch the complete application stack via Docker:
```bash
docker-compose up --build
```

---

## 7. Academic Disclaimer
MarketPulse AI is an educational financial research and analytics platform developed as a major university capstone project. Its outputs are model-generated research signals, not personalised financial advice or guaranteed investment recommendations.

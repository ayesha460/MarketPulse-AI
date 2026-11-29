import re
from typing import Dict, Any, List

class MarketTransmissionEngine:
    """
    Analyzes international news headlines and content to generate specific,
    explainable transmission mechanisms to the Indian economy, sectors, and equities.
    """

    TRANSMISSION_RULES = [
        {
            "category": "Crude Oil & Energy",
            "keywords": ["crude", "oil", "brent", "opec", "petroleum", "gasoline", "diesel", "lng", "refinery"],
            "impact_type": "Import Bill & Inflation Transmission",
            "explanation": "India imports >85% of its crude oil requirements. Higher crude oil prices elevate CAD (Current Account Deficit), put downward pressure on INR, and squeeze margins for Oil Marketing Companies (BPCL, IOC, HPCL), paint manufacturers, and airlines. Lower prices conversely ease inflation.",
            "affected_sectors": ["Energy", "Automobile", "FMCG"],
            "affected_symbols": ["RELIANCE.NS", "TATAMOTORS.NS"]
        },
        {
            "category": "US Federal Reserve & Interest Rates",
            "keywords": ["fed", "federal reserve", "powell", "rate hike", "rate cut", "treasury yield", "basis points", "fomc", "quantitative easing", "tightening"],
            "impact_type": "FII Capital Flows & Currency Transmission",
            "explanation": "Shifts in US Fed policy and 10-year Treasury yields drive Foreign Institutional Investor (FII) equity allocation. US rate hikes historically accelerate capital outflows from Indian equities into dollar assets, weakening the Rupee and tightening domestic liquidity.",
            "affected_sectors": ["Banking", "Information Technology"],
            "affected_symbols": ["HDFCBANK.NS", "ICICIBANK.NS", "TCS.NS", "INFY.NS"]
        },
        {
            "category": "US Tech & Enterprise Demand",
            "keywords": ["tech", "software", "cloud", "artificial intelligence", "semiconductor", "chip", "nasdaq", "silicon", "saas", "cybersecurity"],
            "impact_type": "IT Export Earnings Transmission",
            "explanation": "Indian Tier-1 IT majors (TCS, Infosys, Wipro, HCLTech) derive over 50% of their revenues from North American enterprise tech budgets. International tech spending revisions directly affect discretionary IT deal pipeline and quarterly margin guidance.",
            "affected_sectors": ["Information Technology"],
            "affected_symbols": ["TCS.NS", "INFY.NS", "WIPRO.NS"]
        },
        {
            "category": "Global Trade, Tariffs & Protectionism",
            "keywords": ["tariff", "tariffs", "trade war", "customs duty", "protectionism", "wto", "sanction", "export ban", "import duty"],
            "impact_type": "Trade Balance & Export Competitiveness",
            "explanation": "Global tariff escalation affects Indian merchandise exports in textiles, chemicals, steel, and pharma. Shifts in supply chain diversification ('China+1') can provide medium-term manufacturing tailwinds to Indian industrial and engineering firms.",
            "affected_sectors": ["Metals", "Pharmaceuticals", "Infrastructure"],
            "affected_symbols": ["TATASTEEL.NS", "LT.NS"]
        },
        {
            "category": "Global Inflation & Commodities",
            "keywords": ["inflation", "cpi", "pce", "living costs", "commodity", "food prices", "grain", "wheat", "fertilizer"],
            "impact_type": "Macro Cost-Push Transmission",
            "explanation": "Global commodity inflation spills over into domestic wholesale prices (WPI), influencing RBI Monetary Policy Committee (MPC) repo rate trajectory and borrowing costs across consumer lending and corporate CAPEX.",
            "affected_sectors": ["FMCG", "Banking"],
            "affected_symbols": ["HINDUNILVR.NS", "ITC.NS", "SBIN.NS"]
        },
        {
            "category": "China Economic Activity & Metals",
            "keywords": ["china", "beijing", "pboc", "chinese property", "evergrande", "asian markets", "shanghai"],
            "impact_type": "Metal Dumping & Regional Demand Transmission",
            "explanation": "China accounts for over 50% of global steel and base metals consumption. Slowing Chinese demand often triggers steel export dumping into Asian markets, exerting severe pricing pressure on Indian steel producers (Tata Steel, JSW Steel).",
            "affected_sectors": ["Metals", "Infrastructure"],
            "affected_symbols": ["TATASTEEL.NS"]
        },
        {
            "category": "Geopolitical Conflicts & Supply Chains",
            "keywords": ["war", "conflict", "red sea", "strait", "shipping", "freight", "suez", "missile", "geopolitical", "iran", "israel", "russia", "ukraine"],
            "impact_type": "Freight Rates & Supply Chain Disruption",
            "explanation": "Geopolitical disruption in key maritime corridors (e.g., Red Sea / Suez) increases container freight rates, insurance war-risk premiums, and transit times for Indian exporters and importers, elevating working capital cycles.",
            "affected_sectors": ["Energy", "Metals"],
            "affected_symbols": ["RELIANCE.NS", "TATASTEEL.NS"]
        }
    ]

    @classmethod
    def analyze_transmission(cls, title: str, content: str = "") -> Dict[str, Any]:
        text = f"{title} {content}".lower()

        # Match against specific rules
        for rule in cls.TRANSMISSION_RULES:
            for kw in rule["keywords"]:
                # Check for word boundary
                pattern = r'\b' + re.escape(kw) + r'\b'
                if re.search(pattern, text):
                    return {
                        "category": rule["category"],
                        "impact_type": rule["impact_type"],
                        "explanation": rule["explanation"],
                        "affected_sectors": rule["affected_sectors"],
                        "affected_symbols": rule["affected_symbols"]
                    }

        # Contextual fallback for general global macro articles
        return {
            "category": "Global Macro & Sentiment",
            "impact_type": "Regional Equity & Emerging Market Risk Appetite",
            "explanation": f"Global economic conditions and international investor sentiment directly influence Foreign Portfolio Investor (FPI) equity flows to Indian emerging market benchmarks (NIFTY & SENSEX).",
            "affected_sectors": ["Banking", "Information Technology"],
            "affected_symbols": ["HDFCBANK.NS", "TCS.NS"]
        }

market_transmission_engine = MarketTransmissionEngine()

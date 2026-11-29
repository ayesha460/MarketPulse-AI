import re
from typing import List, Dict, Any

# Indian stock market entity mappings (Name variations, NSE symbol, Sector)
INDIAN_COMPANIES_CATALOG = [
    {
        "symbol": "RELIANCE.NS",
        "name": "Reliance Industries Limited",
        "short_name": "Reliance",
        "aliases": ["reliance", "ril", "mukesh ambani", "jio", "reliance retail"],
        "sector": "Energy",
        "bse_code": "500325"
    },
    {
        "symbol": "TCS.NS",
        "name": "Tata Consultancy Services",
        "short_name": "TCS",
        "aliases": ["tcs", "tata consultancy services", "tata consultancy"],
        "sector": "Information Technology",
        "bse_code": "532540"
    },
    {
        "symbol": "HDFCBANK.NS",
        "name": "HDFC Bank Limited",
        "short_name": "HDFC Bank",
        "aliases": ["hdfc bank", "hdfc", "housing development finance"],
        "sector": "Banking",
        "bse_code": "500180"
    },
    {
        "symbol": "ICICIBANK.NS",
        "name": "ICICI Bank Limited",
        "short_name": "ICICI Bank",
        "aliases": ["icici bank", "icici"],
        "sector": "Banking",
        "bse_code": "532174"
    },
    {
        "symbol": "INFY.NS",
        "name": "Infosys Limited",
        "short_name": "Infosys",
        "aliases": ["infosys", "infy", "salil parekh"],
        "sector": "Information Technology",
        "bse_code": "500209"
    },
    {
        "symbol": "SBIN.NS",
        "name": "State Bank of India",
        "short_name": "SBI",
        "aliases": ["state bank of india", "sbi", "state bank"],
        "sector": "Banking",
        "bse_code": "500112"
    },
    {
        "symbol": "BHARTIARTL.NS",
        "name": "Bharti Airtel Limited",
        "short_name": "Bharti Airtel",
        "aliases": ["bharti airtel", "airtel", "sunil mittal"],
        "sector": "Telecommunications",
        "bse_code": "532454"
    },
    {
        "symbol": "ITC.NS",
        "name": "ITC Limited",
        "short_name": "ITC",
        "aliases": ["itc", "itc limited"],
        "sector": "FMCG",
        "bse_code": "500875"
    },
    {
        "symbol": "HINDUNILVR.NS",
        "name": "Hindustan Unilever Limited",
        "short_name": "Hindustan Unilever",
        "aliases": ["hindustan unilever", "hul", "unilever"],
        "sector": "FMCG",
        "bse_code": "500696"
    },
    {
        "symbol": "LT.NS",
        "name": "Larsen & Toubro Limited",
        "short_name": "L&T",
        "aliases": ["larsen & toubro", "l&t", "larsen and toubro"],
        "sector": "Infrastructure",
        "bse_code": "500510"
    },
    {
        "symbol": "TATAMOTORS.NS",
        "name": "Tata Motors Limited",
        "short_name": "Tata Motors",
        "aliases": ["tata motors", "jlr", "jaguar land rover"],
        "sector": "Automobile",
        "bse_code": "500570"
    },
    {
        "symbol": "M&M.NS",
        "name": "Mahindra & Mahindra Limited",
        "short_name": "M&M",
        "aliases": ["mahindra & mahindra", "m&m", "mahindra"],
        "sector": "Automobile",
        "bse_code": "500520"
    },
    {
        "symbol": "SUNPHARMA.NS",
        "name": "Sun Pharmaceutical Industries",
        "short_name": "Sun Pharma",
        "aliases": ["sun pharma", "sun pharmaceutical"],
        "sector": "Pharmaceuticals",
        "bse_code": "524715"
    },
    {
        "symbol": "TATASTEEL.NS",
        "name": "Tata Steel Limited",
        "short_name": "Tata Steel",
        "aliases": ["tata steel"],
        "sector": "Metals",
        "bse_code": "500470"
    },
    {
        "symbol": "ADANIENT.NS",
        "name": "Adani Enterprises Limited",
        "short_name": "Adani Enterprises",
        "aliases": ["adani enterprises", "gautam adani", "adani group", "adani"],
        "sector": "Energy",
        "bse_code": "512599"
    },
    {
        "symbol": "WIPRO.NS",
        "name": "Wipro Limited",
        "short_name": "Wipro",
        "aliases": ["wipro"],
        "sector": "Information Technology",
        "bse_code": "507685"
    }
]

SECTOR_KEYWORDS = {
    "Banking": ["bank", "rbi", "repo rate", "npa", "lending", "credit", "deposits", "monetary policy"],
    "Information Technology": ["it", "tech", "software", "cloud", "ai", "digital", "saas", "cyber"],
    "Automobile": ["auto", "vehicle", "ev", "electric vehicle", "car", "suv", "two-wheeler"],
    "Energy": ["crude", "oil", "petroleum", "gas", "refinery", "solar", "wind", "renewable"],
    "Pharmaceuticals": ["pharma", "drug", "fda", "usfda", "medicine", "vaccine", "clinical"],
    "FMCG": ["fmcg", "consumer goods", "retail", "consumption", "packaged goods"],
    "Metals": ["steel", "iron", "aluminum", "copper", "mining", "metal"],
    "Infrastructure": ["infrastructure", "highway", "railway", "construction", "port", "airport"],
    "Telecommunications": ["telecom", "5g", "spectrum", "tariff", "broadband", "arpu"]
}

class FinancialEntityRecognizer:
    def __init__(self):
        self.catalog = INDIAN_COMPANIES_CATALOG

    def extract_entities(self, text: str) -> Dict[str, Any]:
        text_lower = text.lower()
        matched_companies = []
        matched_symbols = []
        matched_sectors = set()

        # Company matching using aliases with word boundary checks
        for comp in self.catalog:
            for alias in comp["aliases"]:
                pattern = r'\b' + re.escape(alias) + r'\b'
                if re.search(pattern, text_lower):
                    matched_companies.append({
                        "symbol": comp["symbol"],
                        "name": comp["name"],
                        "short_name": comp["short_name"],
                        "sector": comp["sector"],
                        "matched_alias": alias
                    })
                    matched_symbols.append(comp["symbol"])
                    matched_sectors.add(comp["sector"])
                    break

        # Sector matching based on sector keywords
        for sector, keywords in SECTOR_KEYWORDS.items():
            for kw in keywords:
                pattern = r'\b' + re.escape(kw) + r'\b'
                if re.search(pattern, text_lower):
                    matched_sectors.add(sector)
                    break

        return {
            "matched_companies": matched_companies,
            "matched_symbols": matched_symbols,
            "matched_sectors": list(matched_sectors)
        }

entity_recognizer = FinancialEntityRecognizer()

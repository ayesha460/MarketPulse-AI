import time
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from typing import Dict, Any, List
import re
import logging

logger = logging.getLogger(__name__)

class FinBERTInferenceEngine:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(FinBERTInferenceEngine, cls).__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        self.model_name = "ProsusAI/finbert"
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.labels = ["positive", "negative", "neutral"]
        logger.info(f"Loading FinBERT model '{self.model_name}' on device '{self.device}'...")
        
        try:
            self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
            self.model = AutoModelForSequenceClassification.from_pretrained(self.model_name)
            self.model.to(self.device)
            self.model.eval()
            self.is_ready = True
            logger.info("FinBERT initialized successfully.")
        except Exception as e:
            logger.error(f"Error initializing FinBERT: {e}")
            self.is_ready = False
            self.error_msg = str(e)

    def clean_text(self, text: str) -> str:
        if not text:
            return ""
        # Remove HTML tags
        cleaned = re.sub(r'<[^>]+>', ' ', text)
        # Remove URLs
        cleaned = re.sub(r'http\S+|www\.\S+', ' ', cleaned)
        # Normalize whitespace
        cleaned = re.sub(r'\s+', ' ', cleaned).strip()
        return cleaned

    def predict(self, text: str) -> Dict[str, Any]:
        if not self.is_ready:
            raise RuntimeError(f"FinBERT engine is not initialized: {getattr(self, 'error_msg', 'Unknown')}")

        clean = self.clean_text(text)
        if not clean:
            return {
                "sentiment": "neutral",
                "positive_score": 0.333,
                "negative_score": 0.333,
                "neutral_score": 0.334,
                "confidence": 0.334,
                "model": self.model_name,
                "latency_ms": 0.0
            }

        start_time = time.perf_counter()
        
        # Tokenize with max_length 512 for BERT
        inputs = self.tokenizer(
            clean,
            return_tensors="pt",
            truncation=True,
            padding=True,
            max_length=512
        ).to(self.device)

        with torch.no_grad():
            outputs = self.model(**inputs)
            # Softmax across logits
            probs = torch.nn.functional.softmax(outputs.logits, dim=-1).squeeze().tolist()

        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

        # Mapping for ProsusAI/finbert is typically [positive, negative, neutral]
        # Verify from model.config.id2label if available
        id2label = getattr(self.model.config, "id2label", None)
        if id2label and isinstance(id2label, dict):
            # Sort scores by label name
            scores_by_label = {id2label[i].lower(): float(probs[i]) for i in range(len(probs))}
            pos_score = round(scores_by_label.get("positive", 0.0), 4)
            neg_score = round(scores_by_label.get("negative", 0.0), 4)
            neu_score = round(scores_by_label.get("neutral", 0.0), 4)
        else:
            pos_score = round(float(probs[0]), 4)
            neg_score = round(float(probs[1]), 4)
            neu_score = round(float(probs[2]), 4)

        scores_dict = {"positive": pos_score, "negative": neg_score, "neutral": neu_score}
        dominant_sentiment = max(scores_dict, key=scores_dict.get)
        confidence = scores_dict[dominant_sentiment]

        return {
            "sentiment": dominant_sentiment,
            "positive_score": pos_score,
            "negative_score": neg_score,
            "neutral_score": neu_score,
            "confidence": confidence,
            "model": self.model_name,
            "latency_ms": latency_ms
        }

    def batch_predict(self, texts: List[str]) -> List[Dict[str, Any]]:
        return [self.predict(t) for t in texts]

finbert_engine = FinBERTInferenceEngine()


import time
import threading
import re
import logging
from typing import Dict, Any, List

logger = logging.getLogger(__name__)


class FinBERTInferenceEngine:
    _instance = None
    _instance_lock = threading.Lock()

    def __new__(cls):
        if cls._instance is None:
            with cls._instance_lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._initialize_state()
        return cls._instance

    def _initialize_state(self):
        self.model_name = "ProsusAI/finbert"
        self.labels = ["positive", "negative", "neutral"]
        self.model = None
        self.tokenizer = None
        self.device = None
        self.is_ready = False
        self.error_msg = None
        self._load_lock = threading.Lock()

    def _load_model(self):
        if self.is_ready:
            return

        with self._load_lock:
            if self.is_ready:
                return

            import torch
            from transformers import (
                AutoTokenizer,
                AutoModelForSequenceClassification
            )

            self.device = torch.device(
                "cuda" if torch.cuda.is_available() else "cpu"
            )

            logger.info("Loading FinBERT model: %s", self.model_name)

            try:
                self.tokenizer = AutoTokenizer.from_pretrained(
                    self.model_name
                )
                self.model = AutoModelForSequenceClassification.from_pretrained(
                    self.model_name
                )
                self.model.to(self.device)
                self.model.eval()
                self.is_ready = True
                self.error_msg = None

                logger.info("FinBERT initialized successfully.")

            except Exception as exc:
                self.error_msg = str(exc)
                logger.exception("FinBERT initialization failed.")
                raise RuntimeError(
                    f"FinBERT could not initialize: {exc}"
                ) from exc

    def clean_text(self, text: str) -> str:
        if not text:
            return ""

        cleaned = re.sub(r"<[^>]+>", " ", text)
        cleaned = re.sub(r"http\S+|www\.\S+", " ", cleaned)
        return re.sub(r"\s+", " ", cleaned).strip()

    def predict(self, text: str) -> Dict[str, Any]:
        self._load_model()

        import torch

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

        inputs = self.tokenizer(
            clean,
            return_tensors="pt",
            truncation=True,
            padding=True,
            max_length=512
        ).to(self.device)

        with torch.no_grad():
            outputs = self.model(**inputs)
            probs = torch.nn.functional.softmax(
                outputs.logits, dim=-1
            ).squeeze().tolist()

        latency_ms = round(
            (time.perf_counter() - start_time) * 1000, 2
        )

        id2label = getattr(self.model.config, "id2label", None)

        if id2label:
            scores = {
                str(id2label[i]).lower(): float(probs[i])
                for i in range(len(probs))
            }
            pos_score = round(scores.get("positive", 0.0), 4)
            neg_score = round(scores.get("negative", 0.0), 4)
            neu_score = round(scores.get("neutral", 0.0), 4)
        else:
            pos_score = round(float(probs[0]), 4)
            neg_score = round(float(probs[1]), 4)
            neu_score = round(float(probs[2]), 4)

        scores_dict = {
            "positive": pos_score,
            "negative": neg_score,
            "neutral": neu_score
        }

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
        return [self.predict(text) for text in texts]


finbert_engine = FinBERTInferenceEngine()

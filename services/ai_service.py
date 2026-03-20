"""
AI Service — Transcription + Summarization pipeline
faster-whisper (replaces openai-whisper) + HuggingFace BART + spaCy
"""
from faster_whisper import WhisperModel
from transformers import pipeline
from typing import Optional
import os

# ── Load models once at startup ──────────────────────────────────────────────
_whisper_model = None
_summarizer = None

def get_whisper():
    global _whisper_model
    if _whisper_model is None:
        model_size = os.getenv("WHISPER_MODEL", "base")
        # cpu works on all Macs; change to "cuda" if you have a GPU
        _whisper_model = WhisperModel(model_size, device="cpu", compute_type="int8")
    return _whisper_model

def get_summarizer():
    global _summarizer
    if _summarizer is None:
        _summarizer = pipeline(
            "summarization",
            model="facebook/bart-large-cnn",
            device=-1   # -1 = CPU
        )
    return _summarizer

# ── Transcription ─────────────────────────────────────────────────────────────
def transcribe_audio(file_path: str, language: Optional[str] = None) -> dict:
    """Returns {full_text, segments:[{start, end, text}]}"""
    model = get_whisper()
    options = {}
    if language and language != "auto":
        options["language"] = language

    segments_iter, info = model.transcribe(file_path, **options)

    segments = []
    full_text_parts = []
    for seg in segments_iter:
        segments.append({
            "start": round(seg.start, 2),
            "end": round(seg.end, 2),
            "text": seg.text.strip()
        })
        full_text_parts.append(seg.text.strip())

    return {
        "full_text": " ".join(full_text_parts),
        "segments": segments,
        "language": info.language,
    }

# ── Summarization ─────────────────────────────────────────────────────────────
def summarize_text(text: str, max_length: int = 250) -> str:
    """Short paragraph summary via BART"""
    if not text or len(text.strip()) < 50:
        return "Transcript too short to summarize."

    summarizer = get_summarizer()
    chunk_size = 3000
    if len(text) > chunk_size:
        chunks = [text[i:i+chunk_size] for i in range(0, min(len(text), 12000), chunk_size)]
        summaries = [
            summarizer(chunk, max_length=130, min_length=30, do_sample=False)[0]["summary_text"]
            for chunk in chunks
        ]
        combined = " ".join(summaries)
        return summarizer(combined, max_length=max_length, min_length=50, do_sample=False)[0]["summary_text"]

    return summarizer(text, max_length=max_length, min_length=50, do_sample=False)[0]["summary_text"]

# ── Keyword extraction (spaCy) ────────────────────────────────────────────────
def extract_keywords(text: str) -> list:
    try:
        import spacy
        nlp = spacy.load("en_core_web_sm")
        doc = nlp(text[:10000])
        keywords = list({
            chunk.text.lower() for chunk in doc.noun_chunks
            if len(chunk.text) > 3 and chunk.root.pos_ in {"NOUN", "PROPN"}
        })
        return keywords[:20]
    except Exception as e:
        print(f"Keyword extraction skipped: {e}")
        return []

# ── Action item detection ─────────────────────────────────────────────────────
def extract_action_items(text: str) -> list:
    action_verbs = {
        "follow up", "schedule", "send", "review", "prepare", "update",
        "create", "assign", "complete", "check", "confirm", "share", "fix",
        "make sure", "reach out", "set up", "look into"
    }
    sentences = [s.strip() for s in text.replace("\n", ". ").split(".") if s.strip()]
    actions = []
    for s in sentences:
        s_lower = s.lower()
        if any(verb in s_lower for verb in action_verbs) and len(s) > 20:
            actions.append(s)
    return actions[:10]

# ── Sentiment analysis ────────────────────────────────────────────────────────
def analyze_sentiment(text: str) -> str:
    try:
        sentiment_pipe = pipeline(
            "sentiment-analysis",
            model="distilbert-base-uncased-finetuned-sst-2-english",
            device=-1
        )
        result = sentiment_pipe(text[:512])[0]
        label = result["label"].lower()
        return "positive" if label == "positive" else "negative" if label == "negative" else "neutral"
    except Exception as e:
        print(f"Sentiment analysis skipped: {e}")
        return "neutral"

# ── Master pipeline ───────────────────────────────────────────────────────────
def process_meeting(file_path: str, language: Optional[str] = None) -> dict:
    """End-to-end: transcribe → summarize → extract insights"""

    # 1. Transcribe
    print(f"Transcribing: {file_path}")
    transcript_data = transcribe_audio(file_path, language)
    full_text = transcript_data["full_text"]
    print(f"Transcription done. Length: {len(full_text)} chars")

    # 2. Summarize
    print("Summarizing...")
    short_summary = summarize_text(full_text)

    # 3. Extract insights
    print("Extracting keywords and action items...")
    keywords = extract_keywords(full_text)
    action_items = extract_action_items(full_text)
    sentiment = analyze_sentiment(full_text)

    return {
        "transcript": transcript_data,
        "summary": {
            "short_summary": short_summary,
            "key_points": [],
            "action_items": action_items,
            "decisions": [],
            "keywords": keywords,
            "sentiment": sentiment,
        }
    }
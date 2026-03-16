"""
Legacy feature extractor - delegates to the unified feature extraction module.

This file is kept for backward compatibility with existing imports in analyze.py.
The actual feature extraction logic lives in app.ml.features.feature_extractor.
"""

import numpy as np
import os
import tempfile
from app.utils.audio_utils import convert_to_wav
from app.ml.features.feature_extractor import (
    preprocess_audio,
    extract_features_dict,
    TARGET_SR,
)
from app.ml.audio_preprocessing import AudioValidationError

import librosa


def extract_features(audio_data: bytes, filename: str) -> dict:
    """
    Extract features from raw audio bytes.
    
    Returns a dict with human-readable features for JSON storage.
    The analyze.py endpoint will separately call predict_from_audio()
    for ML inference.
    
    Raises:
        AudioValidationError: If audio fails quality checks
    """
    _, ext = os.path.splitext(filename)
    if not ext:
        ext = ".webm"

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as temp_audio:
        temp_audio.write(audio_data)
        temp_path = temp_audio.name

    wav_path = None
    try:
        if ext.lower() not in [".wav"]:
            wav_path = convert_to_wav(temp_path)
            load_path = wav_path
        else:
            load_path = temp_path

        y, sr = librosa.load(load_path, sr=None, mono=True)
        y, quality_metrics = preprocess_audio(y, sr)
        
        features_dict = extract_features_dict(y)
        
        # Store preprocessed audio samples for ML inference
        features_dict["_audio_samples"] = y.tolist()
        # Store quality metrics for the API response
        features_dict["_quality_metrics"] = quality_metrics

        return features_dict
    finally:
        os.unlink(temp_path)
        if wav_path and os.path.exists(wav_path):
            os.unlink(wav_path)


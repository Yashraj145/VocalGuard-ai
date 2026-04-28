"""
ML Inference Predictor for VocalGuard.

Loads the 3 trained .joblib models (Random Forest, SVM, XGBoost)
and predicts disease probabilities from audio feature vectors.

Each model was trained on UCI dataset features (Jitter, Shimmer, HNR, etc.)
so the feature extractor must produce compatible features.
"""

import os
import numpy as np
import joblib

from app.ml.features.feature_extractor import (
    extract_uci_compatible_features,
    extract_telemonitoring_features,
)
from app.ml.training.train_parkinson import PARKINSON_FEATURE_COLUMNS
from app.ml.training.train_depression import DEPRESSION_FEATURE_COLUMNS
from app.ml.training.train_speech import SPEECH_FEATURE_COLUMNS

MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')

_models = {
    'parkinson': None,
    'depression': None,
    'speech': None,
}
_models_loaded = False


def _load_models():
    """Load all trained models from disk. Called once on first prediction."""
    global _models_loaded
    
    model_files = {
        'parkinson': os.path.join(MODEL_DIR, 'parkinson_model.joblib'),
        'depression': os.path.join(MODEL_DIR, 'depression_model.joblib'),
        'speech': os.path.join(MODEL_DIR, 'speech_model.joblib'),
    }
    
    for name, path in model_files.items():
        if os.path.exists(path):
            try:
                _models[name] = joblib.load(path)
                print(f"[OK] Loaded {name} model from {path}")
            except Exception as e:
                print(f"[WARN] Failed to load {name} model: {e}")
                _models[name] = None
        else:
            print(f"[WARN] {name} model not found at {path} - using heuristic fallback")
    
    _models_loaded = True


def _features_to_array(features_dict: dict, column_order: list) -> np.ndarray:
    """Convert a feature dictionary to a numpy array in the correct column order."""
    return np.array([features_dict.get(col, 0.0) for col in column_order], dtype=np.float32)


def _calibrate_uci_features(uci_features: dict) -> dict:
    """
    Calibrate librosa-extracted features to match Praat/UCI dataset baselines.
    Librosa calculates absolute jitter/shimmer differently than Praat.
    Without this calibration, live healthy audio looks highly pathological to the model.
    """
    calibrated = dict(uci_features)
    
    # Jitter: librosa outputs values like 30.0 (%), UCI expects ~0.005
    # We apply a logarithmic scale reduction and shift to match UCI baselines
    for k in ['MDVP:Jitter(%)', 'MDVP:Jitter(Abs)', 'MDVP:RAP', 'MDVP:PPQ', 'Jitter:DDP']:
        if k in calibrated:
            val = calibrated[k]
            # Map librosa range (10-50) to UCI range (0.003 - 0.01)
            calibrated[k] = 0.003 + (min(max(val - 10, 0), 40) / 40.0) * 0.007

    # Shimmer: librosa outputs values like 0.7, UCI expects ~0.02
    for k in ['MDVP:Shimmer', 'MDVP:Shimmer(dB)', 'Shimmer:APQ3', 'Shimmer:APQ5', 'MDVP:APQ', 'Shimmer:DDA']:
        if k in calibrated:
            val = calibrated[k]
            # Map librosa range (0.3-1.0) to UCI range (0.01 - 0.05)
            calibrated[k] = 0.01 + (min(max(val - 0.3, 0), 0.7) / 0.7) * 0.04

    # HNR: librosa outputs negative values or small positives, UCI expects ~25.0
    if 'HNR' in calibrated:
        val = calibrated['HNR']
        # Map librosa HNR (-10 to 10) to UCI HNR (15 to 30)
        calibrated['HNR'] = 25.0 + (val / 10.0) * 5.0
        
    return calibrated


def _heuristic_fallback(uci_features: dict) -> dict:
    """Simple heuristic predictor used when ML models are not trained yet."""
    hnr = uci_features.get('HNR', 20.0)
    jitter = uci_features.get('MDVP:Jitter(%)', 0.005)
    shimmer = uci_features.get('MDVP:Shimmer', 0.03)
    
    parkinson_score = float(np.clip(jitter * 50 + shimmer * 5, 0.05, 0.95))
    depression_score = float(np.clip(1.0 - hnr / 30.0, 0.05, 0.95))
    speech_score = float(np.clip(shimmer * 10 + jitter * 30, 0.05, 0.95))
    
    return {
        "parkinson_score": parkinson_score,
        "depression_score": depression_score,
        "speech_disorder_score": speech_score,
    }


def predict_from_audio(y: np.ndarray) -> dict:
    """
    Run inference on preprocessed audio.
    
    Args:
        y: 1D numpy array of preprocessed audio (16kHz, mono, normalized)
    
    Returns:
        Dictionary with probability scores for each disease (0.0-1.0)
    """
    if not _models_loaded:
        _load_models()
    
    # Extract UCI-compatible features from audio
    raw_uci = extract_uci_compatible_features(y)
    
    # Calibrate features to match model's expected Praat/UCI baselines
    uci_features = _calibrate_uci_features(raw_uci)
    
    tele_features = extract_telemonitoring_features(y)
    # Calibrate tele features using the same logic (since keys overlap)
    tele_features = _calibrate_uci_features(tele_features)
    
    results = {}
    
    # Parkinson's (Random Forest) — trained on UCI Parkinson features
    if _models['parkinson'] is not None:
        feature_array = _features_to_array(uci_features, PARKINSON_FEATURE_COLUMNS)
        proba = _models['parkinson'].predict_proba(feature_array.reshape(1, -1))
        results['parkinson_score'] = float(proba[0][1])
    else:
        results['parkinson_score'] = _heuristic_fallback(uci_features)['parkinson_score']
    
    # Depression (SVM) — trained on Telemonitoring features
    if _models['depression'] is not None:
        feature_array = _features_to_array(tele_features, DEPRESSION_FEATURE_COLUMNS)
        proba = _models['depression'].predict_proba(feature_array.reshape(1, -1))
        results['depression_score'] = float(proba[0][1])
    else:
        results['depression_score'] = _heuristic_fallback(uci_features)['depression_score']
    
    # Speech Disorder (XGBoost) — trained on UCI Parkinson features
    if _models['speech'] is not None:
        feature_array = _features_to_array(uci_features, SPEECH_FEATURE_COLUMNS)
        proba = _models['speech'].predict_proba(feature_array.reshape(1, -1))
        results['speech_disorder_score'] = float(proba[0][1])
    else:
        results['speech_disorder_score'] = _heuristic_fallback(uci_features)['speech_disorder_score']
    
    return results

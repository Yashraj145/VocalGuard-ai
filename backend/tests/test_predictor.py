import pytest
import numpy as np
from app.ml.inference.predictor import predict_from_audio, _heuristic_fallback

def test_heuristic_fallback():
    # Test fallback logic directly
    uci_features = {
        'HNR': 15.0,
        'MDVP:Jitter(%)': 0.01,
        'MDVP:Shimmer': 0.05
    }
    
    scores = _heuristic_fallback(uci_features)
    assert 'parkinson_score' in scores
    assert 'depression_score' in scores
    assert 'speech_disorder_score' in scores
    
    # Should all be valid probabilities
    for score in scores.values():
        assert 0.0 <= score <= 1.0

def test_predict_from_audio_dummy_data():
    # Create fake 1 second audio at 16kHz
    dummy_audio = np.random.randn(16000).astype(np.float32)
    
    scores = predict_from_audio(dummy_audio)
    
    assert 'parkinson_score' in scores
    assert 'depression_score' in scores
    assert 'speech_disorder_score' in scores
    
    for score in scores.values():
        assert 0.0 <= score <= 1.0

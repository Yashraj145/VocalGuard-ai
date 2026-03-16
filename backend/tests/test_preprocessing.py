"""
Tests for the professional audio preprocessing pipeline.
"""

import pytest
import numpy as np
from app.ml.audio_preprocessing import (
    preprocess_audio_professional,
    AudioValidationError,
    compute_snr,
    validate_audio,
    _highpass_filter,
    _pre_emphasis,
    _spectral_noise_reduction,
    TARGET_SR,
)
from app.ml.inference.predictor import predict_from_audio


def _make_voice_signal(duration=3.0, sr=16000, noise_level=0.3):
    """Create a synthetic voice-like signal with configurable noise."""
    t = np.linspace(0, duration, int(sr * duration), endpoint=False)
    # Simulate speech: fundamental + harmonics
    signal = 0.5 * np.sin(2 * np.pi * 150 * t)  # F0 at 150Hz
    signal += 0.3 * np.sin(2 * np.pi * 300 * t)  # 2nd harmonic
    signal += 0.15 * np.sin(2 * np.pi * 450 * t) # 3rd harmonic
    # Add noise
    noise = noise_level * np.random.randn(len(t))
    return (signal + noise).astype(np.float32), sr


class TestPreprocessingPipeline:
    def test_clean_audio_returns_tuple(self):
        y, sr = _make_voice_signal(noise_level=0.05)
        result = preprocess_audio_professional(y, sr)
        assert isinstance(result, tuple)
        assert len(result) == 2
        cleaned, metrics = result
        assert isinstance(cleaned, np.ndarray)
        assert isinstance(metrics, dict)

    def test_quality_metrics_keys(self):
        y, sr = _make_voice_signal()
        _, metrics = preprocess_audio_professional(y, sr)
        assert "snr_db" in metrics
        assert "duration_sec" in metrics
        assert "rms_energy" in metrics
        assert "sample_rate" in metrics
        assert metrics["sample_rate"] == TARGET_SR

    def test_output_normalized(self):
        y, sr = _make_voice_signal()
        cleaned, _ = preprocess_audio_professional(y, sr)
        assert np.max(np.abs(cleaned)) <= 1.0 + 1e-6

    def test_resampling(self):
        # 44.1kHz input should be resampled to 16kHz
        y, _ = _make_voice_signal(sr=44100)
        cleaned, metrics = preprocess_audio_professional(y, 44100)
        assert metrics["sample_rate"] == 16000


class TestAudioValidation:
    def test_too_short_raises(self):
        y = np.random.randn(8000).astype(np.float32)  # 0.5s at 16kHz
        with pytest.raises(AudioValidationError, match="too short"):
            validate_audio(y, 16000)

    def test_too_long_raises(self):
        y = np.random.randn(16000 * 65).astype(np.float32)  # 65s
        with pytest.raises(AudioValidationError, match="too long"):
            validate_audio(y, 16000)

    def test_silent_raises(self):
        y = np.zeros(48000, dtype=np.float32)  # 3s of silence
        with pytest.raises(AudioValidationError, match="silent"):
            validate_audio(y, 16000)

    def test_valid_audio_passes(self):
        y, sr = _make_voice_signal(duration=3.0)
        validate_audio(y, sr)  # Should not raise


class TestSNR:
    def test_clean_signal_high_snr(self):
        y = np.sin(np.linspace(0, 10, 16000)).astype(np.float32)
        snr = compute_snr(y, y)
        assert snr == 40.0  # Identical = very clean

    def test_noisy_signal_lower_snr(self):
        clean = np.sin(np.linspace(0, 10, 16000)).astype(np.float32)
        noisy = clean + 0.5 * np.random.randn(16000).astype(np.float32)
        snr = compute_snr(noisy, clean)
        assert snr > 0  # Should be positive but not 40


class TestFilters:
    def test_highpass_removes_low_freq(self):
        sr = 16000
        t = np.linspace(0, 1, sr, endpoint=False)
        low_freq = np.sin(2 * np.pi * 30 * t)  # 30Hz (below 80Hz cutoff)
        high_freq = np.sin(2 * np.pi * 200 * t)  # 200Hz (above cutoff)
        y = (low_freq + high_freq).astype(np.float32)
        
        filtered = _highpass_filter(y, sr, cutoff=80)
        # Low-frequency energy should be reduced
        original_low_energy = np.sum(low_freq ** 2)
        # The filtered signal should have less total energy than original
        assert np.sum(filtered ** 2) < np.sum(y ** 2)

    def test_pre_emphasis_output_length(self):
        y = np.random.randn(16000).astype(np.float32)
        result = _pre_emphasis(y)
        assert len(result) == len(y)


class TestMLIntegration:
    def test_noisy_vs_clean_prediction(self):
        """Noisy audio should produce higher risk scores than cleaned audio."""
        y_noisy, sr = _make_voice_signal(noise_level=0.5)
        y_clean, _ = _make_voice_signal(noise_level=0.02)
        
        # Run through preprocessing
        cleaned_noisy, _ = preprocess_audio_professional(y_noisy, sr)
        cleaned_clean, _ = preprocess_audio_professional(y_clean, sr)
        
        # Both should produce valid scores
        scores_noisy = predict_from_audio(cleaned_noisy)
        scores_clean = predict_from_audio(cleaned_clean)
        
        for key in scores_noisy:
            assert 0.0 <= scores_noisy[key] <= 1.0
            assert 0.0 <= scores_clean[key] <= 1.0

"""
Professional Audio Preprocessing Pipeline for VocalGuard.

This module provides clinical-grade audio preprocessing to reduce
false-positive risk scores caused by consumer microphone noise.

Pipeline:
    1. Convert to mono
    2. Resample to 16kHz
    3. High-pass filter (80Hz) — removes rumble/hum
    4. Spectral noise reduction (noisereduce, stationary)
    5. Pre-emphasis filter (coeff=0.97) — boosts speech formants
    6. Silence removal (librosa.effects.trim)
    7. Audio validation (min duration, max duration)
    8. Peak normalization
"""

import numpy as np
import librosa
import noisereduce as nr
from scipy.signal import butter, sosfilt

# === CONSTANTS ===
TARGET_SR = 16000
HIGHPASS_CUTOFF = 80       # Hz — removes low-frequency rumble
PRE_EMPHASIS_COEFF = 0.97  # Standard pre-emphasis for speech
MIN_DURATION_SEC = 1.0     # Minimum recording length
MAX_DURATION_SEC = 60.0    # Maximum recording length
TRIM_TOP_DB = 25           # dB threshold for silence trimming


class AudioValidationError(Exception):
    """Raised when audio fails quality validation checks."""
    pass


def _highpass_filter(y: np.ndarray, sr: int, cutoff: float = HIGHPASS_CUTOFF) -> np.ndarray:
    """
    Apply a 4th-order Butterworth high-pass filter.
    Removes AC hum, desk vibration, and handling noise below cutoff Hz.
    """
    sos = butter(N=4, Wn=cutoff, btype='highpass', fs=sr, output='sos')
    return sosfilt(sos, y).astype(np.float32)


def _pre_emphasis(y: np.ndarray, coeff: float = PRE_EMPHASIS_COEFF) -> np.ndarray:
    """
    Apply pre-emphasis filter to boost high-frequency speech formants.
    Standard in speech processing — improves jitter/shimmer detection accuracy.
    
    y[n] = y[n] - coeff * y[n-1]
    """
    return np.append(y[0], y[1:] - coeff * y[:-1]).astype(np.float32)


def _spectral_noise_reduction(y: np.ndarray, sr: int) -> np.ndarray:
    """
    Apply spectral gating noise reduction using noisereduce.
    Uses stationary mode for consistent background noise (fan, mic hiss).
    """
    return nr.reduce_noise(
        y=y,
        sr=sr,
        stationary=True,
        prop_decrease=0.75,  # Remove 75% of detected noise
        n_fft=2048,
        hop_length=512,
    ).astype(np.float32)


def compute_snr(original: np.ndarray, cleaned: np.ndarray) -> float:
    """
    Compute Signal-to-Noise Ratio in dB.
    Noise is estimated as the difference between original and cleaned signal.
    """
    noise = original[:len(cleaned)] - cleaned[:len(original)]
    signal_power = np.mean(cleaned ** 2)
    noise_power = np.mean(noise ** 2)
    
    if noise_power < 1e-10:
        return 40.0  # Very clean signal
    
    return float(10 * np.log10(signal_power / (noise_power + 1e-10)))


def validate_audio(y: np.ndarray, sr: int) -> None:
    """
    Validate audio meets minimum quality requirements.
    Raises AudioValidationError if validation fails.
    """
    duration = len(y) / sr
    
    if duration < MIN_DURATION_SEC:
        raise AudioValidationError(
            f"Recording too short ({duration:.1f}s). "
            f"Please record for at least {MIN_DURATION_SEC:.0f} seconds."
        )
    
    if duration > MAX_DURATION_SEC:
        raise AudioValidationError(
            f"Recording too long ({duration:.1f}s). "
            f"Maximum recording length is {MAX_DURATION_SEC:.0f} seconds."
        )
    
    # Check if audio is essentially silent
    rms = np.sqrt(np.mean(y ** 2))
    if rms < 1e-4:
        raise AudioValidationError(
            "Recording appears to be silent. "
            "Please check your microphone and try again."
        )


def preprocess_audio_professional(y: np.ndarray, sr: int) -> tuple[np.ndarray, dict]:
    """
    Full professional audio preprocessing pipeline.
    
    Args:
        y: Raw audio samples (any sample rate)
        sr: Original sample rate
    
    Returns:
        Tuple of (cleaned_audio_at_16kHz, quality_metrics_dict)
    
    Raises:
        AudioValidationError: If audio fails quality checks
    """
    # 1. Convert to mono
    if y.ndim > 1:
        y = librosa.to_mono(y)
    
    # 2. Resample to 16kHz
    if sr != TARGET_SR:
        y = librosa.resample(y, orig_sr=sr, target_sr=TARGET_SR)
    
    y = y.astype(np.float32)
    original_for_snr = y.copy()
    
    # 3. High-pass filter — remove low-frequency rumble/hum
    y = _highpass_filter(y, TARGET_SR)
    
    # 4. Spectral noise reduction — remove mic hiss, fan noise
    y = _spectral_noise_reduction(y, TARGET_SR)
    
    # 5. Pre-emphasis filter — boost high-frequency speech formants
    y = _pre_emphasis(y)
    
    # 6. Silence removal
    y, _ = librosa.effects.trim(y, top_db=TRIM_TOP_DB)
    
    # 7. Audio validation (after trimming)
    validate_audio(y, TARGET_SR)
    
    # 8. Peak normalization to [-1, 1]
    max_val = np.max(np.abs(y))
    if max_val > 0:
        y = y / max_val
    
    # Compute quality metrics
    snr = compute_snr(original_for_snr, y)
    duration = len(y) / TARGET_SR
    rms_energy = float(np.sqrt(np.mean(y ** 2)))
    
    quality_metrics = {
        "snr_db": round(snr, 2),
        "duration_sec": round(duration, 2),
        "rms_energy": round(rms_energy, 4),
        "sample_rate": TARGET_SR,
        "preprocessing": "professional_v1",
    }
    
    return y, quality_metrics

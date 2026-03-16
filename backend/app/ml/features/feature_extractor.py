"""
Unified Feature Extractor for VocalGuard ML Pipeline.

This module is the SINGLE SOURCE OF TRUTH for audio feature extraction.
It MUST be imported by:
  1. The FastAPI inference endpoint (via predictor.py)
  2. The inference module (to map raw audio → features matching trained models)

The trained models use UCI Dataset features (Jitter, Shimmer, HNR, etc.),
so this extractor computes EQUIVALENT features from raw audio using Librosa.
"""

import numpy as np
import librosa

from app.ml.audio_preprocessing import (
    preprocess_audio_professional,
    AudioValidationError,
)

# === CONSTANTS ===
TARGET_SR = 16000       # Resample all audio to 16kHz
FMIN = 50               # Minimum pitch frequency (Hz)
FMAX = 300              # Maximum pitch frequency (Hz)


def preprocess_audio(y: np.ndarray, sr: int) -> tuple[np.ndarray, dict]:
    """
    Professional audio preprocessing pipeline (wrapper).
    
    Returns:
        Tuple of (cleaned_audio, quality_metrics)
    
    Raises:
        AudioValidationError: If audio fails quality checks
    """
    return preprocess_audio_professional(y, sr)


def _compute_jitter(f0: np.ndarray) -> dict:
    """Compute jitter measures from F0 contour (matching UCI dataset features)."""
    f0_valid = f0[f0 > 0]
    if len(f0_valid) < 2:
        return {'jitter_pct': 0.0, 'jitter_abs': 0.0, 'jitter_rap': 0.0, 
                'jitter_ppq': 0.0, 'jitter_ddp': 0.0}
    
    periods = 1.0 / f0_valid
    
    # Jitter (Absolute) - mean absolute difference between consecutive periods
    diffs = np.abs(np.diff(periods))
    jitter_abs = float(np.mean(diffs))
    
    # Jitter (%) - relative to mean period
    mean_period = np.mean(periods)
    jitter_pct = float(jitter_abs / mean_period * 100) if mean_period > 0 else 0.0
    
    # RAP - Relative Average Perturbation (3-point average)
    if len(periods) >= 3:
        rap_diffs = []
        for i in range(1, len(periods) - 1):
            avg = (periods[i-1] + periods[i] + periods[i+1]) / 3
            rap_diffs.append(abs(periods[i] - avg))
        jitter_rap = float(np.mean(rap_diffs) / mean_period) if mean_period > 0 else 0.0
    else:
        jitter_rap = jitter_pct / 100
    
    # PPQ - Period Perturbation Quotient (5-point average)
    if len(periods) >= 5:
        ppq_diffs = []
        for i in range(2, len(periods) - 2):
            avg = np.mean(periods[i-2:i+3])
            ppq_diffs.append(abs(periods[i] - avg))
        jitter_ppq = float(np.mean(ppq_diffs) / mean_period) if mean_period > 0 else 0.0
    else:
        jitter_ppq = jitter_rap
    
    # DDP = 3 * RAP
    jitter_ddp = jitter_rap * 3
    
    return {
        'jitter_pct': jitter_pct,
        'jitter_abs': jitter_abs,
        'jitter_rap': jitter_rap,
        'jitter_ppq': jitter_ppq,
        'jitter_ddp': jitter_ddp,
    }


def _compute_shimmer(y: np.ndarray, f0: np.ndarray) -> dict:
    """Compute shimmer measures from amplitude contour (matching UCI dataset features)."""
    f0_valid = f0[f0 > 0]
    if len(f0_valid) < 2:
        return {'shimmer': 0.0, 'shimmer_db': 0.0, 'shimmer_apq3': 0.0,
                'shimmer_apq5': 0.0, 'shimmer_apq': 0.0, 'shimmer_dda': 0.0}
    
    # Compute amplitude per period
    sr = TARGET_SR
    amplitudes = []
    for freq in f0_valid[:100]:  # limit to first 100 for speed
        period_samples = int(sr / freq)
        if period_samples > 0 and period_samples < len(y):
            start = max(0, len(y) // 2 - period_samples * 50 + len(amplitudes) * period_samples)
            end = min(len(y), start + period_samples)
            if end > start:
                amplitudes.append(np.max(np.abs(y[start:end])))
    
    if len(amplitudes) < 2:
        return {'shimmer': 0.0, 'shimmer_db': 0.0, 'shimmer_apq3': 0.0,
                'shimmer_apq5': 0.0, 'shimmer_apq': 0.0, 'shimmer_dda': 0.0}
    
    amplitudes = np.array(amplitudes)
    mean_amp = np.mean(amplitudes)
    
    # Shimmer - relative amplitude variation
    amp_diffs = np.abs(np.diff(amplitudes))
    shimmer = float(np.mean(amp_diffs) / mean_amp) if mean_amp > 0 else 0.0
    
    # Shimmer (dB)
    shimmer_db = 0.0
    if len(amplitudes) >= 2:
        db_diffs = []
        for i in range(len(amplitudes) - 1):
            if amplitudes[i] > 0 and amplitudes[i+1] > 0:
                db_diffs.append(abs(20 * np.log10(amplitudes[i+1] / amplitudes[i])))
        shimmer_db = float(np.mean(db_diffs)) if db_diffs else 0.0
    
    # APQ3 - 3-point Amplitude Perturbation Quotient
    if len(amplitudes) >= 3:
        apq3_diffs = []
        for i in range(1, len(amplitudes) - 1):
            avg = (amplitudes[i-1] + amplitudes[i] + amplitudes[i+1]) / 3
            apq3_diffs.append(abs(amplitudes[i] - avg))
        shimmer_apq3 = float(np.mean(apq3_diffs) / mean_amp) if mean_amp > 0 else 0.0
    else:
        shimmer_apq3 = shimmer
    
    # APQ5
    if len(amplitudes) >= 5:
        apq5_diffs = []
        for i in range(2, len(amplitudes) - 2):
            avg = np.mean(amplitudes[i-2:i+3])
            apq5_diffs.append(abs(amplitudes[i] - avg))
        shimmer_apq5 = float(np.mean(apq5_diffs) / mean_amp) if mean_amp > 0 else 0.0
    else:
        shimmer_apq5 = shimmer_apq3
    
    # APQ (11-point) approximation
    shimmer_apq = shimmer_apq5 * 1.1
    
    # DDA = 3 * APQ3
    shimmer_dda = shimmer_apq3 * 3
    
    return {
        'shimmer': shimmer,
        'shimmer_db': shimmer_db,
        'shimmer_apq3': shimmer_apq3,
        'shimmer_apq5': shimmer_apq5,
        'shimmer_apq': shimmer_apq,
        'shimmer_dda': shimmer_dda,
    }


def _compute_nhr_hnr(y: np.ndarray) -> dict:
    """Compute Noise-to-Harmonics Ratio and Harmonics-to-Noise Ratio."""
    # Use librosa's harmonic-percussive separation
    y_harmonic, y_percussive = librosa.effects.hpss(y)
    
    harmonic_energy = np.sum(y_harmonic ** 2)
    noise_energy = np.sum(y_percussive ** 2)
    
    if harmonic_energy > 0:
        nhr = float(noise_energy / harmonic_energy)
    else:
        nhr = 0.0
    
    if noise_energy > 0:
        hnr = float(10 * np.log10(harmonic_energy / noise_energy)) if harmonic_energy > 0 else 0.0
    else:
        hnr = 30.0  # Very clean signal
    
    return {'nhr': nhr, 'hnr': hnr}


def _compute_nonlinear_features(y: np.ndarray) -> dict:
    """Compute nonlinear dynamics features (RPDE, DFA, spread, D2, PPE approximations)."""
    # RPDE - Recurrence Period Density Entropy (approximation using spectral entropy)
    spec = np.abs(np.fft.rfft(y[:min(len(y), TARGET_SR * 2)]))
    spec_norm = spec / (np.sum(spec) + 1e-10)
    rpde = float(-np.sum(spec_norm * np.log2(spec_norm + 1e-10)) / np.log2(len(spec_norm) + 1))
    rpde = np.clip(rpde, 0, 1)
    
    # DFA - Detrended Fluctuation Analysis (approximation)
    # Use Hurst exponent approximation
    n = min(len(y), TARGET_SR * 2)
    y_seg = y[:n]
    cumsum = np.cumsum(y_seg - np.mean(y_seg))
    max_val = np.max(cumsum) - np.min(cumsum)
    std_val = np.std(y_seg)
    dfa = float(max_val / (std_val + 1e-10)) / np.sqrt(n)
    dfa = np.clip(dfa, 0.4, 1.0)
    
    # Spread1 and spread2 (fundamental frequency variation measures)
    f0 = librosa.yin(y, fmin=FMIN, fmax=FMAX)
    f0_valid = f0[f0 > 0]
    if len(f0_valid) > 1:
        log_f0 = np.log(f0_valid + 1e-10)
        spread1 = float(np.min(log_f0) - np.mean(log_f0))
        spread2 = float(np.std(log_f0))
    else:
        spread1 = -5.0
        spread2 = 0.2
    
    # D2 - Correlation dimension (approximation)
    d2 = float(2.0 + rpde * 1.5)
    
    # PPE - Pitch Period Entropy
    if len(f0_valid) > 1:
        f0_diffs = np.diff(f0_valid)
        hist, _ = np.histogram(f0_diffs, bins=20, density=True)
        hist = hist / (np.sum(hist) + 1e-10)
        ppe = float(-np.sum(hist * np.log2(hist + 1e-10)) / np.log2(20))
        ppe = np.clip(ppe, 0, 1)
    else:
        ppe = 0.2
    
    return {
        'rpde': rpde,
        'dfa': dfa,
        'spread1': spread1,
        'spread2': spread2,
        'd2': d2,
        'ppe': ppe,
    }


def extract_uci_compatible_features(y: np.ndarray) -> dict:
    """
    Extract features from preprocessed audio that are COMPATIBLE with the
    UCI Parkinson Dataset columns. This is what the trained models expect.
    
    Returns a dict mapping UCI column names → computed values.
    """
    sr = TARGET_SR
    
    # Fundamental frequency
    f0 = librosa.yin(y, fmin=FMIN, fmax=FMAX)
    f0 = np.nan_to_num(f0, nan=0.0)
    f0_valid = f0[f0 > 0]
    
    fo_hz = float(np.mean(f0_valid)) if len(f0_valid) > 0 else 150.0
    fhi_hz = float(np.max(f0_valid)) if len(f0_valid) > 0 else 200.0
    flo_hz = float(np.min(f0_valid)) if len(f0_valid) > 0 else 100.0
    
    # Jitter features
    jitter = _compute_jitter(f0)
    
    # Shimmer features
    shimmer = _compute_shimmer(y, f0)
    
    # NHR/HNR
    noise = _compute_nhr_hnr(y)
    
    # Nonlinear dynamics
    nonlinear = _compute_nonlinear_features(y)
    
    # Map to UCI Parkinson dataset column names
    return {
        'MDVP:Fo(Hz)': fo_hz,
        'MDVP:Fhi(Hz)': fhi_hz,
        'MDVP:Flo(Hz)': flo_hz,
        'MDVP:Jitter(%)': jitter['jitter_pct'],
        'MDVP:Jitter(Abs)': jitter['jitter_abs'],
        'MDVP:RAP': jitter['jitter_rap'],
        'MDVP:PPQ': jitter['jitter_ppq'],
        'Jitter:DDP': jitter['jitter_ddp'],
        'MDVP:Shimmer': shimmer['shimmer'],
        'MDVP:Shimmer(dB)': shimmer['shimmer_db'],
        'Shimmer:APQ3': shimmer['shimmer_apq3'],
        'Shimmer:APQ5': shimmer['shimmer_apq5'],
        'MDVP:APQ': shimmer['shimmer_apq'],
        'Shimmer:DDA': shimmer['shimmer_dda'],
        'NHR': noise['nhr'],
        'HNR': noise['hnr'],
        'RPDE': nonlinear['rpde'],
        'DFA': nonlinear['dfa'],
        'spread1': nonlinear['spread1'],
        'spread2': nonlinear['spread2'],
        'D2': nonlinear['d2'],
        'PPE': nonlinear['ppe'],
    }


def extract_telemonitoring_features(y: np.ndarray) -> dict:
    """
    Extract features compatible with the UCI Telemonitoring dataset columns.
    Used by the depression model.
    """
    uci_feats = extract_uci_compatible_features(y)
    
    # Telemonitoring uses slightly different column names
    return {
        'Jitter(%)': uci_feats['MDVP:Jitter(%)'],
        'Jitter(Abs)': uci_feats['MDVP:Jitter(Abs)'],
        'Jitter:RAP': uci_feats['MDVP:RAP'],
        'Jitter:PPQ5': uci_feats['MDVP:PPQ'],
        'Jitter:DDP': uci_feats['Jitter:DDP'],
        'Shimmer': uci_feats['MDVP:Shimmer'],
        'Shimmer(dB)': uci_feats['MDVP:Shimmer(dB)'],
        'Shimmer:APQ3': uci_feats['Shimmer:APQ3'],
        'Shimmer:APQ5': uci_feats['Shimmer:APQ5'],
        'Shimmer:APQ11': uci_feats['MDVP:APQ'],
        'Shimmer:DDA': uci_feats['Shimmer:DDA'],
        'NHR': uci_feats['NHR'],
        'HNR': uci_feats['HNR'],
        'RPDE': uci_feats['RPDE'],
        'DFA': uci_feats['DFA'],
        'PPE': uci_feats['PPE'],
    }


def extract_features_dict(y: np.ndarray) -> dict:
    """
    Extract all features and return as a JSON-serializable dictionary.
    Used by the FastAPI endpoint to store in the database.
    """
    uci = extract_uci_compatible_features(y)
    
    # Also add basic spectral info for display
    sr = TARGET_SR
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
    spectral_centroid = librosa.feature.spectral_centroid(y=y, sr=sr)
    zcr = librosa.feature.zero_crossing_rate(y)
    rms = librosa.feature.rms(y=y)
    
    display_features = {
        'pitch_mean': uci['MDVP:Fo(Hz)'],
        'pitch_max': uci['MDVP:Fhi(Hz)'],
        'pitch_min': uci['MDVP:Flo(Hz)'],
        'jitter': uci['MDVP:Jitter(%)'],
        'shimmer': uci['MDVP:Shimmer'],
        'hnr': uci['HNR'],
        'energy': float(np.mean(rms)),
        'spectral_centroid': float(np.mean(spectral_centroid)),
        'zcr': float(np.mean(zcr)),
        'mfcc_mean': np.mean(mfcc, axis=1).tolist(),
    }
    
    return display_features

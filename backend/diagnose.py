"""
Diagnostic: Compare features extracted from user's voice vs UCI training data distributions.
This helps us understand WHY the model predicts high scores.
"""
import sqlite3
import json
import numpy as np
import pandas as pd
import os

# Load the UCI Parkinson training data
DATA_DIR = os.path.join('app', 'ml', 'training', 'data')
csv_path = os.path.join(DATA_DIR, 'parkinsons.csv')

if os.path.exists(csv_path):
    df = pd.read_csv(csv_path)
    healthy = df[df['status'] == 0]
    parkinson = df[df['status'] == 1]
    
    print("=== UCI Dataset Feature Ranges ===")
    print(f"Samples: {len(df)} total, {len(healthy)} healthy, {len(parkinson)} parkinson")
    print()
    
    key_features = [
        'MDVP:Jitter(%)', 'MDVP:Shimmer', 'HNR', 'NHR',
        'RPDE', 'DFA', 'spread1', 'spread2', 'PPE',
        'MDVP:Fo(Hz)', 'MDVP:Fhi(Hz)', 'MDVP:Flo(Hz)'
    ]
    
    for feat in key_features:
        if feat in df.columns:
            h_mean = healthy[feat].mean()
            p_mean = parkinson[feat].mean()
            print(f"{feat:25s} | Healthy: {h_mean:8.4f} | Parkinson: {p_mean:8.4f}")
else:
    print("No UCI dataset found")

# Now get the user's latest recording features
print("\n=== User's Latest Features (from preprocessed audio) ===")
conn = sqlite3.connect('vocalguard.db')
c = conn.cursor()
c.execute("SELECT features_json FROM analyses ORDER BY id DESC LIMIT 1")
row = c.fetchone()
if row:
    features = json.loads(row[0])
    for k, v in features.items():
        if k not in ('_audio_samples', '_quality_metrics', 'quality', 'mfcc_mean'):
            print(f"  {k}: {v}")
    if 'quality' in features:
        print(f"\n  Quality metrics: {features['quality']}")
conn.close()

# Now extract UCI-compatible features from the user's preprocessed audio
print("\n=== What the MODEL actually sees (UCI-mapped features) ===")
# We need to load a recent analysis and extract its UCI features
conn = sqlite3.connect('vocalguard.db')
c = conn.cursor()
c.execute("SELECT features_json FROM analyses ORDER BY id DESC LIMIT 1")
row = c.fetchone()
conn.close()
if row:
    features = json.loads(row[0])
    # Map the display features back to UCI names for comparison
    mapping = {
        'pitch_mean': 'MDVP:Fo(Hz)',
        'pitch_max': 'MDVP:Fhi(Hz)',
        'pitch_min': 'MDVP:Flo(Hz)',
        'jitter': 'MDVP:Jitter(%)',
        'shimmer': 'MDVP:Shimmer',
        'hnr': 'HNR',
    }
    for display_key, uci_key in mapping.items():
        if display_key in features:
            user_val = features[display_key]
            if os.path.exists(csv_path):
                h_mean = healthy[uci_key].mean()
                p_mean = parkinson[uci_key].mean()
                # Determine which class the user value is closer to
                h_dist = abs(user_val - h_mean)
                p_dist = abs(user_val - p_mean)
                closer = "HEALTHY" if h_dist < p_dist else "PARKINSON"
                print(f"  {uci_key:25s} | User: {user_val:8.4f} | Healthy avg: {h_mean:8.4f} | Park avg: {p_mean:8.4f} | Closer to: {closer}")

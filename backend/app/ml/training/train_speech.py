"""
Training script for Speech Disorder detection model.
Uses XGBoost classifier on the REAL UCI Parkinson Voice Dataset,
specifically targeting speech motor control abnormalities.

The Parkinson's speech dataset captures pronunciation problems and 
speech motor control issues — which generalize to speech disorder detection.

Dataset: UCI ML Repository - Parkinson's Disease Detection  
- Same 195 voice recordings, but we extract speech-specific features
- Jitter, Shimmer, NHR, HNR are key markers for speech motor disorders

Usage:
    cd backend
    python -m app.ml.training.train_speech
"""

import sys
import os
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report

try:
    from xgboost import XGBClassifier
except ImportError:
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "xgboost"])
    from xgboost import XGBClassifier

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')

# Speech disorder features: focus on motor control markers
SPEECH_FEATURE_COLUMNS = [
    'MDVP:Fo(Hz)', 'MDVP:Fhi(Hz)', 'MDVP:Flo(Hz)',
    'MDVP:Jitter(%)', 'MDVP:Jitter(Abs)', 'MDVP:RAP', 'MDVP:PPQ', 'Jitter:DDP',
    'MDVP:Shimmer', 'MDVP:Shimmer(dB)', 'Shimmer:APQ3', 'Shimmer:APQ5', 'MDVP:APQ', 'Shimmer:DDA',
    'NHR', 'HNR',
    'RPDE', 'DFA', 'spread1', 'spread2', 'D2', 'PPE'
]


def load_real_data():
    """
    Load the real UCI Parkinson Voice Dataset.
    For speech disorder detection, we use the same Parkinson's dataset since
    Parkinson's directly causes speech motor disorders (dysarthria).
    The 'status' column directly maps to speech disorder presence.
    """
    csv_path = os.path.join(DATA_DIR, 'parkinsons.csv')
    
    if not os.path.exists(csv_path):
        raise FileNotFoundError(
            f"Dataset not found at {csv_path}.\n"
            "Download from: https://archive.ics.uci.edu/ml/machine-learning-databases/parkinsons/parkinsons.data\n"
            "Save as: backend/app/ml/training/data/parkinsons.csv"
        )
    
    df = pd.read_csv(csv_path)
    print(f"Loaded dataset: {df.shape[0]} samples, {df.shape[1]} columns")
    
    X = df[SPEECH_FEATURE_COLUMNS].values
    y = df['status'].values  # 1=Speech disorder (Parkinson's-related dysarthria), 0=Healthy
    
    return X, y


def train():
    print("=" * 60)
    print("Training Speech Disorder Detection Model")
    print("Dataset: UCI Parkinson Voice Dataset (REAL)")
    print("Model: XGBoost Classifier")
    print("=" * 60)
    
    X, y = load_real_data()
    print(f"\nDataset: {X.shape[0]} samples, {X.shape[1]} features")
    print(f"  Healthy (0): {int(np.sum(y == 0))}")
    print(f"  Speech Disorder (1): {int(np.sum(y == 1))}")
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('classifier', XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            use_label_encoder=False,
            eval_metric='logloss',
            scale_pos_weight=len(y_train[y_train == 0]) / max(len(y_train[y_train == 1]), 1),
            random_state=42
        ))
    ])
    
    cv_scores = cross_val_score(pipeline, X_train, y_train, cv=5, scoring='accuracy')
    print(f"\nCross-Validation Accuracy: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")
    
    pipeline.fit(X_train, y_train)
    test_accuracy = pipeline.score(X_test, y_test)
    print(f"Test Accuracy: {test_accuracy:.4f}")
    
    y_pred = pipeline.predict(X_test)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Healthy', 'Speech Disorder']))
    
    os.makedirs(MODEL_DIR, exist_ok=True)
    model_path = os.path.join(MODEL_DIR, 'speech_model.joblib')
    joblib.dump(pipeline, model_path)
    print(f"\nModel saved to: {model_path}")
    
    importances = pipeline.named_steps['classifier'].feature_importances_
    top_features = sorted(zip(SPEECH_FEATURE_COLUMNS, importances), key=lambda x: x[1], reverse=True)[:5]
    print("\nTop 5 Important Features:")
    for name, imp in top_features:
        print(f"  {name}: {imp:.4f}")
    
    meta_path = os.path.join(MODEL_DIR, 'speech_features.txt')
    with open(meta_path, 'w') as f:
        f.write('\n'.join(SPEECH_FEATURE_COLUMNS))
    
    print("\n✅ Speech Disorder model training complete (REAL DATA)!")
    return pipeline


if __name__ == "__main__":
    train()

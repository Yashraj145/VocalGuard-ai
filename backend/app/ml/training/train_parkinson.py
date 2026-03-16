"""
Training script for Parkinson's Disease detection model.
Uses Random Forest classifier on the REAL UCI Parkinson Voice Dataset.

Dataset: UCI ML Repository - Parkinson's Disease Detection
- 195 voice recordings from 31 individuals
- 23 Parkinson patients, 8 healthy controls
- 22 acoustic features (Jitter, Shimmer, HNR, RPDE, DFA, PPE, etc.)
- Target: 'status' column (1=Parkinson's, 0=Healthy)

Usage:
    cd backend
    python -m app.ml.training.train_parkinson
"""

import os
import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
MODEL_DIR = os.path.join(os.path.dirname(__file__), '..', 'models')

# These are the features from the UCI dataset that the model trains on
PARKINSON_FEATURE_COLUMNS = [
    'MDVP:Fo(Hz)', 'MDVP:Fhi(Hz)', 'MDVP:Flo(Hz)',
    'MDVP:Jitter(%)', 'MDVP:Jitter(Abs)', 'MDVP:RAP', 'MDVP:PPQ', 'Jitter:DDP',
    'MDVP:Shimmer', 'MDVP:Shimmer(dB)', 'Shimmer:APQ3', 'Shimmer:APQ5', 'MDVP:APQ', 'Shimmer:DDA',
    'NHR', 'HNR',
    'RPDE', 'DFA', 'spread1', 'spread2', 'D2', 'PPE'
]


def load_real_data():
    """Load the real UCI Parkinson Voice Dataset from CSV."""
    csv_path = os.path.join(DATA_DIR, 'parkinsons.csv')
    
    if not os.path.exists(csv_path):
        raise FileNotFoundError(
            f"Dataset not found at {csv_path}.\n"
            "Download from: https://archive.ics.uci.edu/ml/machine-learning-databases/parkinsons/parkinsons.data\n"
            "Save as: backend/app/ml/training/data/parkinsons.csv"
        )
    
    df = pd.read_csv(csv_path)
    print(f"Loaded dataset: {df.shape[0]} samples, {df.shape[1]} columns")
    print(f"Columns: {list(df.columns)}")
    
    X = df[PARKINSON_FEATURE_COLUMNS].values
    y = df['status'].values  # 1=Parkinson's, 0=Healthy
    
    return X, y


def train():
    print("=" * 60)
    print("Training Parkinson's Disease Detection Model")
    print("Dataset: UCI Parkinson Voice Dataset (REAL)")
    print("Model: Random Forest Classifier")
    print("=" * 60)
    
    X, y = load_real_data()
    print(f"\nDataset: {X.shape[0]} samples, {X.shape[1]} features")
    print(f"  Healthy (0): {int(np.sum(y == 0))}")
    print(f"  Parkinson's (1): {int(np.sum(y == 1))}")
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    # Pipeline: StandardScaler + RandomForest
    pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('classifier', RandomForestClassifier(
            n_estimators=200,
            max_depth=10,
            min_samples_split=5,
            random_state=42,
            class_weight='balanced'
        ))
    ])
    
    # Cross-validation
    cv_scores = cross_val_score(pipeline, X_train, y_train, cv=5, scoring='accuracy')
    print(f"\nCross-Validation Accuracy: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")
    
    # Train final model
    pipeline.fit(X_train, y_train)
    test_accuracy = pipeline.score(X_test, y_test)
    print(f"Test Accuracy: {test_accuracy:.4f}")
    
    # Classification report
    y_pred = pipeline.predict(X_test)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Healthy', "Parkinson's"]))
    
    # Save model
    os.makedirs(MODEL_DIR, exist_ok=True)
    model_path = os.path.join(MODEL_DIR, 'parkinson_model.joblib')
    joblib.dump(pipeline, model_path)
    print(f"Model saved to: {model_path}")
    
    # Feature importance
    importances = pipeline.named_steps['classifier'].feature_importances_
    top_features = sorted(zip(PARKINSON_FEATURE_COLUMNS, importances), key=lambda x: x[1], reverse=True)[:5]
    print("\nTop 5 Important Features:")
    for name, imp in top_features:
        print(f"  {name}: {imp:.4f}")
    
    # Save feature list for inference mapping
    meta_path = os.path.join(MODEL_DIR, 'parkinson_features.txt')
    with open(meta_path, 'w') as f:
        f.write('\n'.join(PARKINSON_FEATURE_COLUMNS))
    
    print("\n✅ Parkinson's model training complete (REAL DATA)!")
    return pipeline


if __name__ == "__main__":
    train()

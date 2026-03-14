"""
Crisis Grid - ML Model Training
Trains anomaly detection, fault classification, and failure prediction models
"""
import pandas as pd
import numpy as np
import boto3
import joblib
import os
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from xgboost import XGBClassifier

S3_BUCKET = "crisis-grid-data"
FEATURES = ["voltage_v", "current_a", "frequency_hz", "power_kw", "transformer_temp_c", "load_percent", "power_factor"]

def load_data():
    df = pd.read_csv("../data/raw/power_grid_data.csv")
    return df

def train_anomaly_detector(df):
    """Isolation Forest - detects unusual readings without needing labels"""
    print("Training anomaly detector...")
    X = df[FEATURES]
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    model = IsolationForest(contamination=0.1, random_state=42, n_estimators=100)
    model.fit(X_scaled)
    
    joblib.dump({"model": model, "scaler": scaler}, "../data/anomaly_detector.pkl")
    print("Anomaly detector trained.")
    return model, scaler

def train_fault_classifier(df):
    """XGBoost - classifies the type of fault"""
    print("Training fault classifier...")
    fault_df = df.copy()
    
    le = LabelEncoder()
    fault_df["fault_label"] = le.fit_transform(fault_df["fault_type"])
    
    X = fault_df[FEATURES]
    y = fault_df["fault_label"]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = XGBClassifier(n_estimators=100, max_depth=4, random_state=42, eval_metric="mlogloss")
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    print(classification_report(y_test, y_pred, target_names=le.classes_))
    
    joblib.dump({"model": model, "label_encoder": le}, "../data/fault_classifier.pkl")
    print("Fault classifier trained.")
    return model, le

def train_failure_predictor(df):
    """Random Forest - predicts probability of failure"""
    print("Training failure predictor...")
    X = df[FEATURES]
    y = df["is_fault"]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = RandomForestClassifier(n_estimators=100, random_state=42, class_weight="balanced")
    model.fit(X_train, y_train)
    
    print(f"Failure predictor accuracy: {model.score(X_test, y_test):.2%}")
    
    joblib.dump(model, "../data/failure_predictor.pkl")
    print("Failure predictor trained.")
    return model

def upload_models_to_s3():
    s3 = boto3.client("s3", region_name="us-east-1")
    models = ["anomaly_detector.pkl", "fault_classifier.pkl", "failure_predictor.pkl"]
    
    for model_file in models:
        path = f"../data/{model_file}"
        if os.path.exists(path):
            s3.upload_file(path, S3_BUCKET, f"models/{model_file}")
            print(f"Uploaded {model_file} to S3")

if __name__ == "__main__":
    df = load_data()
    print(f"Loaded {len(df)} records")
    
    train_anomaly_detector(df)
    train_fault_classifier(df)
    train_failure_predictor(df)
    upload_models_to_s3()
    
    print("\nAll models trained and uploaded to S3.")

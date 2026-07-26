"""Train and register the question-subject classifier from the project CSV."""

import argparse
import sys
from pathlib import Path

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.ml.model_registry import ModelRegistry


def train(csv_path: Path) -> None:
    df = pd.read_csv(csv_path)
    required = {"question_text", "subject", "difficulty"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"Dataset is missing required columns: {', '.join(sorted(missing))}")

    x_train, x_test, y_train, y_test = train_test_split(
        df["question_text"], df["subject"], test_size=0.2,
        random_state=42, stratify=df["subject"],
    )
    vectorizer = TfidfVectorizer(
        max_features=5000, ngram_range=(1, 2), stop_words="english"
    )
    classifier = LogisticRegression(max_iter=1000, class_weight="balanced")
    classifier.fit(vectorizer.fit_transform(x_train), y_train)
    predictions = classifier.predict(vectorizer.transform(x_test))
    accuracy = accuracy_score(y_test, predictions)

    ModelRegistry().save_model(
        "question_subject_classifier",
        {"vectorizer": vectorizer, "classifier": classifier},
        metadata={
            "accuracy": float(accuracy),
            "n_train": len(x_train),
            "n_test": len(x_test),
            "classes": list(classifier.classes_),
            "dataset": str(csv_path),
        },
    )
    print(f"Trained on {len(x_train)} questions; held-out accuracy: {accuracy:.3f}")
    print(classification_report(y_test, predictions))
    print("Saved question_subject_classifier in backend/models.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--csv",
        default=str(Path(__file__).resolve().parents[3] / "questions-classified.csv"),
    )
    args = parser.parse_args()
    train(Path(args.csv))

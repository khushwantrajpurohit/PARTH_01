import numpy as np
from sklearn.linear_model import LogisticRegression


class DropoutPredictor:
    def __init__(self):
        self.model = LogisticRegression(C=1.0, class_weight="balanced", random_state=42)
        self._trained = False

    def train(self, X, y):
        X = np.asarray(X)
        y = np.asarray(y)
        self.model.fit(X, y)
        self._trained = True

    def predict_risk(self, features: list) -> dict:
        if not self._trained:
            return {
                "risk_score": 0.5,
                "risk_level": "medium",
                "recommendation": "Model not trained yet.",
            }
        x = np.asarray(features).reshape(1, -1)
        prob = float(self.model.predict_proba(x)[0, 1])

        if prob < 0.3:
            risk_level = "low"
            recommendation = "Student is on track. Continue monitoring."
        elif prob <= 0.6:
            risk_level = "medium"
            recommendation = "Moderate risk. Consider additional support or check-in."
        else:
            risk_level = "high"
            recommendation = "High risk of dropout. Immediate intervention recommended."

        return {
            "risk_score": round(prob, 4),
            "risk_level": risk_level,
            "recommendation": recommendation,
        }

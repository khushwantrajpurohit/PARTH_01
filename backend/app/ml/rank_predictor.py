import numpy as np

try:
    import xgboost as xgb

    _XGBOOST_AVAILABLE = True
except ImportError:
    _XGBOOST_AVAILABLE = False

    from sklearn.ensemble import GradientBoostingRegressor


class RankPredictor:
    def __init__(self):
        self.model = None
        self.quantile_models = {}
        self._quantiles = [0.1, 0.5, 0.9]
        self._fallback = False

    def train(self, X, y):
        X = np.asarray(X)
        y = np.asarray(y)
        if _XGBOOST_AVAILABLE:
            self.model = xgb.XGBRegressor(
                n_estimators=200,
                max_depth=6,
                learning_rate=0.1,
                objective="reg:squarederror",
                random_state=42,
            )
            self.model.fit(X, y)
            for q in self._quantiles:
                q_model = xgb.XGBRegressor(
                    n_estimators=200,
                    max_depth=6,
                    learning_rate=0.1,
                    objective="reg:quantileerror",
                    quantile_alpha=q,
                    random_state=42,
                )
                q_model.fit(X, y)
                self.quantile_models[q] = q_model
        else:
            self._fallback = True
            self.model = GradientBoostingRegressor(
                n_estimators=200, max_depth=6, learning_rate=0.1, random_state=42
            )
            self.model.fit(X, y)
            for q in self._quantiles:
                q_model = GradientBoostingRegressor(
                    n_estimators=200,
                    max_depth=6,
                    learning_rate=0.1,
                    loss="quantile",
                    alpha=q,
                    random_state=42,
                )
                q_model.fit(X, y)
                self.quantile_models[q] = q_model

    def predict(self, X) -> dict:
        X = np.asarray(X)
        if X.ndim == 1:
            X = X.reshape(1, -1)

        pred = float(self.model.predict(X)[0])
        low = float(self.quantile_models[0.1].predict(X)[0])
        mid = float(self.quantile_models[0.5].predict(X)[0])
        high = float(self.quantile_models[0.9].predict(X)[0])

        iqr = high - low
        if iqr <= pred * 0.05:
            confidence = "high"
        elif iqr <= pred * 0.15:
            confidence = "medium"
        else:
            confidence = "low"

        return {
            "predicted_rank": pred,
            "interval_low": low,
            "interval_high": high,
            "confidence": confidence,
        }

    def save(self, path: str):
        import pickle

        with open(path, "wb") as f:
            pickle.dump(
                {
                    "model": self.model,
                    "quantile_models": self.quantile_models,
                    "fallback": self._fallback,
                },
                f,
            )

    def load(self, path: str):
        import pickle

        with open(path, "rb") as f:
            data = pickle.load(f)
        self.model = data["model"]
        self.quantile_models = data["quantile_models"]
        self._fallback = data.get("fallback", False)

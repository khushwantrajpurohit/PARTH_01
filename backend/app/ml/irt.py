import numpy as np
from scipy.optimize import minimize_scalar


class IRT:
    @staticmethod
    def _p(theta, a, b):
        return 1.0 / (1.0 + np.exp(-a * (theta - b)))

    def ability_estimate(self, responses: list) -> float:
        if not responses:
            return 0.0
        thetas = np.array([r.get("theta", 0.0) for r in responses])
        correct = np.array([r.get("correct", 0) for r in responses], dtype=float)
        a_params = np.array([r.get("a", 1.0) for r in responses])
        b_params = np.array([r.get("b", 0.0) for r in responses])

        def neg_log_likelihood(theta):
            p = self._p(theta, a_params, b_params)
            p = np.clip(p, 1e-15, 1 - 1e-15)
            return -np.sum(correct * np.log(p) + (1 - correct) * np.log(1 - p))

        res = minimize_scalar(neg_log_likelihood, bounds=(-6, 6), method="bounded")
        if res.success:
            return float(np.clip(res.x, -6, 6))
        return 0.0

    @staticmethod
    def item_information(theta: float, a: float, b: float) -> float:
        p = 1.0 / (1.0 + np.exp(-a * (theta - b)))
        return float(a ** 2 * p * (1 - p))

    def next_item_difficulty(self, theta: float, items_pool: list) -> float:
        best_item = None
        best_info = -np.inf
        for item in items_pool:
            a = item.get("a", 1.0)
            b = item.get("b", 0.0)
            info = self.item_information(theta, a, b)
            if info > best_info:
                best_info = info
                best_item = item
        return best_item.get("b", 0.0) if best_item else 0.0

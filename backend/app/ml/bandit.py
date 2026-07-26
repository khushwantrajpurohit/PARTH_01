import numpy as np


class ContextualBandit:
    def __init__(self, alpha=1.0):
        self.alpha = alpha
        self._topics = {}
        self._A = {}
        self._b = {}

    def add_topic(self, topic_id: str, features: list):
        d = len(features)
        self._topics[topic_id] = np.asarray(features, dtype=float)
        self._A[topic_id] = np.identity(d)
        self._b[topic_id] = np.zeros(d)

    def select_topic(self, user_features: list) -> str:
        x = np.asarray(user_features, dtype=float).reshape(-1, 1)
        best_topic = None
        best_ucb = -np.inf

        for topic_id in self._topics:
            A_inv = np.linalg.inv(self._A[topic_id])
            theta = A_inv @ self._b[topic_id]
            x_a = self._topics[topic_id].reshape(-1, 1)
            exploitation = float(theta.T @ x_a)
            exploration = float(self.alpha * np.sqrt(x_a.T @ A_inv @ x_a))
            ucb = exploitation + exploration
            if ucb > best_ucb:
                best_ucb = ucb
                best_topic = topic_id

        return best_topic

    def update_reward(self, topic_id: str, reward: float):
        if topic_id not in self._topics:
            return
        x = self._topics[topic_id].reshape(-1, 1)
        self._A[topic_id] += x @ x.T
        self._b[topic_id] += reward * x.flatten()

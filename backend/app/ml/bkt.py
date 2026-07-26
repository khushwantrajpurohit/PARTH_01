import numpy as np


class BKT:
    def __init__(self, n_topics=10):
        self.n_topics = n_topics
        self.p_learn = 0.15
        self.p_guess = 0.10
        self.p_slip = 0.10
        self.p_init = 0.20
        self._mastery = {}
        self._transit = {}

    def _init_topic(self, topic_id: str):
        if topic_id not in self._mastery:
            self._mastery[topic_id] = self.p_init
            self._transit[topic_id] = self.p_learn

    def update(self, topic_id: str, is_correct: bool) -> float:
        self._init_topic(topic_id)
        p_m = self._mastery[topic_id]
        p_transit = self._transit[topic_id]
        p_slip = self.p_slip
        p_guess = self.p_guess

        p_correct = p_m * (1 - p_slip) + (1 - p_m) * p_guess
        if is_correct:
            p_m_post = p_m * (1 - p_slip) / p_correct
        else:
            p_m_post = p_m * p_slip / (p_m * p_slip + (1 - p_m) * (1 - p_guess))

        p_m_transitioned = p_m_post + (1 - p_m_post) * p_transit
        self._mastery[topic_id] = p_m_transitioned
        return p_m_transitioned

    def get_mastery(self, topic_id: str) -> float:
        return self._mastery.get(topic_id, self.p_init)

    def get_all_mastery(self) -> dict:
        return dict(self._mastery)

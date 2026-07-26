import pytest
from app.ml.bkt import BKT
from app.ml.sm2 import sm2_calculate
from app.ml.dropout import DropoutPredictor


class TestBKT:
    def test_bkt_update(self):
        model = BKT(n_topics=5)
        topic = "python_basics"
        before = model.get_mastery(topic)
        after = model.update(topic, is_correct=True)
        assert after > before
        assert 0.0 <= after <= 1.0

    def test_bkt_update_wrong(self):
        model = BKT()
        topic = "algebra"
        mastery = model.update(topic, is_correct=False)
        assert 0.0 <= mastery <= 1.0


class TestSM2:
    def test_sm2_calculate(self):
        interval, reps, ef = sm2_calculate(5, 0, 0, 2.5)
        assert interval >= 1
        assert reps == 1
        assert ef >= 1.3

    def test_sm2_interval_grows(self):
        interval1, reps1, ef1 = sm2_calculate(4, 0, 0, 2.5)
        interval2, reps2, ef2 = sm2_calculate(4, reps1, interval1, ef1)
        assert interval2 >= interval1

    def test_sm2_quality_below_3_resets(self):
        interval, reps, ef = sm2_calculate(1, 5, 100, 2.5)
        assert reps == 0
        assert interval == 1


class TestDropoutPredictor:
    def test_dropout_prediction_before_training(self):
        predictor = DropoutPredictor()
        result = predictor.predict_risk([1, 2, 3])
        assert "risk_level" in result
        assert result["risk_level"] == "medium"

    def test_dropout_prediction_returns_risk_levels(self):
        predictor = DropoutPredictor()
        import numpy as np
        X = np.array([[1, 2], [2, 3], [3, 4], [4, 5], [5, 6]])
        y = np.array([0, 0, 0, 1, 1])
        predictor.train(X, y)
        result = predictor.predict_risk([3, 4])
        assert result["risk_level"] in ("low", "medium", "high")
        assert 0.0 <= result["risk_score"] <= 1.0

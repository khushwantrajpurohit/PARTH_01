def sm2_calculate(
    quality: int,
    repetitions: int,
    previous_interval: int,
    previous_ease_factor: float,
) -> tuple:
    if quality < 3:
        new_repetitions = 0
        new_interval = 1
    else:
        if repetitions == 0:
            new_interval = 1
        elif repetitions == 1:
            new_interval = 6
        else:
            new_interval = round(previous_interval * previous_ease_factor)
        new_repetitions = repetitions + 1

    new_ease_factor = previous_ease_factor + (
        0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
    )
    if new_ease_factor < 1.3:
        new_ease_factor = 1.3

    return new_interval, new_repetitions, new_ease_factor

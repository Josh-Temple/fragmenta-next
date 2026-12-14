"""Reference skeleton in metres, -Y forward, L on +X."""

REST = {}


def chain(names, *points):
    for name, a, b in zip(names.split(), points, points[1:]):
        REST[name] = (a, b, 0)


chain(
    "pelvis spine chest neck head",
    (0, 0, 0.93),
    (0, 0, 1.04),
    (0, 0, 1.23),
    (0, 0, 1.47),
    (0, -0.02, 1.55),
    (0, -0.02, 1.77),
)
for s, k in [("L", 1), ("R", -1)]:
    chain(
        f"clav.{s} arm.{s} fore.{s} hand.{s}",
        (0, 0, 1.47),
        (0.19 * k, 0, 1.435),
        (0.265 * k, 0.015, 1.145),
        (0.29 * k, -0.045, 0.895),
        (0.30 * k, -0.085, 0.725),
    )
    chain(
        f"thigh.{s} shin.{s} foot.{s}",
        (0.091 * k, 0, 0.93),
        (0.096 * k, -0.026, 0.505),
        (0.096 * k, 0, 0.09),
        (0.096 * k, -0.182, 0.034),
    )

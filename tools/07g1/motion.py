"""World-space joint trajectories at 24 Hz. Lengths come from the bind pose."""

from math import sin, cos, radians, pi, tau, sqrt
import numpy as np
from rest import REST


def rot(x=0, y=0, z=0):
    a, b, c = map(radians, (x, y, z))
    return (
        np.array([[cos(c), -sin(c), 0], [sin(c), cos(c), 0], [0, 0, 1]])
        @ np.array([[cos(b), 0, sin(b)], [0, 1, 0], [-sin(b), 0, cos(b)]])
        @ np.array([[1, 0, 0], [0, cos(a), -sin(a)], [0, sin(a), cos(a)]])
    )


def length(name):
    a, b, _ = REST[name]
    return np.linalg.norm(np.subtract(b, a))


def pose(
    h=0.928,
    x=0,
    y=0,
    lean=0,
    tilt=0,
    bank=0,
    hip=0,
    twist=0,
    gaze=0,
    nod=0,
    arms=((-4, 16, 12), (-6, 16, 12)),
    feet=((0.12, 0, 0, 0), (0.12, 0, 0, 0)),
):
    f = {}

    def bone(n, p, d, r=0):
        q = p + d
        f[n] = (tuple(p), tuple(q), radians(r))
        return q

    root = np.array([x, y, h])
    pelvis = rot(0, bank, hip)
    p = bone("pelvis", root, pelvis @ [0, 0, 0.11], hip)
    p = bone(
        "spine", p, rot(lean, tilt, (hip + twist) / 2) @ [0, 0, 0.19], (hip + twist) / 2
    )
    chest = rot(lean, tilt, twist)
    shoulders = bone("chest", p, chest @ [0, 0, 0.24], twist)
    p = bone(
        "neck",
        shoulders,
        rot((lean + nod) / 2, tilt, (twist + gaze) / 2) @ [0, -0.02, 0.08],
        (twist + gaze) / 2,
    )
    bone("head", p, rot(nod, tilt, gaze) @ [0, 0, 0.22], gaze)
    for i, (s, k) in enumerate([(".L", 1), (".R", -1)]):
        swing, bend, spread = arms[i]
        p = bone(
            "clav" + s,
            shoulders,
            rot(0, -k * max(0, swing - 55) * 0.28, twist - k * swing * 0.14)
            @ [0.19 * k, 0, -0.035],
        )
        for n, angle, side in [
            ("arm", swing, spread),
            ("fore", swing + bend, spread * 0.35),
            ("hand", swing + bend + 3, 0),
        ]:
            p = bone(n + s, p, rot(-angle, -side * k, twist) @ [0, 0, -length(n + s)])
        # Two-link IK. Project an outward knee pole into the bend plane.
        width, back, rise, pitch = feet[i]
        a = root + pelvis @ [0.091 * k, 0, 0]
        b = np.array([width * k, back, 0.09 + rise])
        u, v = length("thigh" + s), length("shin" + s)
        d = min(np.linalg.norm(b - a), u + v - 0.0001)
        axis = (b - a) / np.linalg.norm(b - a)
        pole = np.array([k * (0.08 + max(0, width - 0.13) * 2), -1, 0])
        pole -= axis * (axis @ pole)
        along = (u * u - v * v + d * d) / (2 * d)
        knee = bone(
            "thigh" + s,
            a,
            axis * along + pole * sqrt(u * u - along * along) / np.linalg.norm(pole),
        )
        ankle = bone("shin" + s, knee, a + d * axis - knee)
        bone("foot" + s, ankle, rot(pitch, 0, k * 5) @ [0, -0.182, -0.056])
    return f


def gait(t, run=False, a=1):
    t %= 1.0  # Start spans two complete strides.
    # Stance travels linearly with ground. Swing returns with matched endpoint velocity.
    duty = 0.30 if run else 0.56
    stride = 2.4 if run else 1.2
    feet = []
    arms = []
    for phase in [t, (t + 0.5) % 1]:
        v = phase - duty / 2
        w = max(0, (phase - duty) / (1 - duty))
        lift = sin(pi * w) ** 2
        # earlier return for fast swing, delayed toe recovery
        back = stride * (v - w * w * (3 - 2 * w))
        rise = (0.32 if run else 0.126) * lift * (1 + 0.55 * cos(pi * w))
        pitch = (76 if run else 36) * lift * (0.42 + 0.94 * cos(pi * w))
        feet.append((0.12 - 0.025 * a, a * back, a * rise, a * pitch))
        swing = sin(tau * v)
        arms.append(
            (
                -5 + a * ((55 if run else 24) * swing - (24 if run else 4)),
                16 + a * ((78 if run else 10) + 9 * swing),
                12,
            )
        )
    phase = tau * (t - duty / 2)
    return pose(
        h=0.928
        - a
        * (
            (0.101 + 0.036 * cos(2 * phase))
            if run
            else (0.047 - 0.019 * cos(2 * phase))
        ),
        lean=a * (21 if run else 6),
        x=0.026 * a * cos(phase),
        hip=7 * a * sin(phase),
        twist=-a * (16 if run else 9) * sin(phase),
        nod=a * 4,
        feet=feet,
        arms=arms,
    )


def ease(t):
    t = max(0, min(1, t))
    return t * t * (3 - 2 * t)


def jump(t):
    # Anticipation, extension, ballistic flight, damping.
    crouch = ease(t / 12) - ease((t - 12) / 6)
    land = ease((t - 30) / 5) - ease((t - 35) / 13)
    depth = crouch + 0.76 * land
    up = ease((t - 12) / 6) - ease((t - 26) / 9)
    flight = max(0, 4.905 * (t - 18) * (30 - t) / 576)
    toes = 0.078 * (ease((t - 15) / 3) - ease((t - 30) / 3))
    return pose(
        h=0.928 - 0.37 * depth + flight + toes,
        y=0.212 * depth,
        lean=43 * depth,
        nod=12 * depth,
        feet=((0.146, 0, toes, 24 * toes / 0.078),) * 2,
        arms=((-5 - 48 * crouch + 139 * up + 62 * land, 16, 17),) * 2,
    )


def turn(t):
    return pose(
        hip=16 * ease((t - 6) / 17),
        twist=58 * ease((t - 3) / 17),
        gaze=123 * ease(t / 16),
        nod=6 * ease(t / 16),
        h=0.912,
        arms=((-18, 22, 15), (12, 36, 13)),
    )


def clips():
    poses = dict(
        Stand=pose(),
        Contrapposto=pose(
            x=0.087,
            h=0.894,
            bank=-7,
            tilt=7,
            twist=9,
            feet=((0.1, 0, 0, 0), (0.19, -0.125, 0, 0)),
        ),
        Stride=gait(0.01),
        Sprint=pose(
            h=0.97,
            lean=30,
            nod=7,
            hip=11,
            twist=-18,
            arms=((42, 88, 19), (-87, 74, 18)),
            feet=((0.126, 0.637, 0.398, 61), (0.134, -0.316, 0.414, 18)),
        ),
        LookBack=turn(24),
        Squat=pose(
            h=0.53,
            y=0.208,
            lean=39,
            feet=((0.18, 0, 0, 0),) * 2,
            arms=((60, 24, 14),) * 2,
        ),
        Leap=jump(24),
        Land=jump(35),
        Lean=pose(h=0.89, y=0.135, lean=32, arms=((-25, 16, 16),) * 2),
        Sit=pose(h=0.51, y=0.404, lean=7, arms=((14, 68, 12),) * 2),
        Reach=pose(
            h=0.864,
            lean=17,
            twist=-19,
            arms=((102, 8, 5), (-28, 23, 14)),
            feet=((0.13, -0.30, 0, 0), (0.12, 0.25, 0, 0)),
        ),
        LookUp=pose(nod=-43, lean=-6),
    )
    return {
        **{k: [v, v] for k, v in poses.items()},
        "Start": [gait(i / 24, a=ease(i / 24)) for i in range(49)],
        "Walk": [gait(i / 24) for i in range(25)],
        "Run": [gait(i / 16, True) for i in range(17)],
        "Jump": [jump(i) for i in range(49)],
        "Turn": [turn(min(i, 54 - i)) for i in range(55)],
    }

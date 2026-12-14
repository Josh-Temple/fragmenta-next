"""Numerical checks on the input to Blender, before skinning."""

import numpy as np
from motion import clips, length, REST


def test_motion():
    library = clips()
    assert len(library) == 17
    for step, walk in zip(library["Start"][24:], library["Walk"]):
        for bone in REST:
            np.testing.assert_allclose(step[bone][:2], walk[bone][:2], atol=1e-7)
    for clip in library.values():
        for frame in clip:
            assert set(frame) == set(REST)
            for name, (head, tail, roll) in frame.items():
                assert (
                    abs(np.linalg.norm(np.subtract(head, tail)) - length(name)) < 1e-6
                )
                assert np.isfinite(roll)
    for name, duty, speed in [("Walk", 0.56, 1.2), ("Run", 0.30, 3.6)]:
        frames = library[name]
        count = len(frames) - 1
        for bone in REST:
            for i in (0, 1):
                np.testing.assert_allclose(
                    frames[0][bone][i], frames[-1][bone][i], atol=1e-7
                )
        for side, start in [("L", 0), ("R", count // 2)]:
            points = [
                frames[(i + start) % count]["foot." + side][0]
                for i in range(int(duty * count) + 1)
            ]
            np.testing.assert_allclose(
                np.diff(points, axis=0),
                np.tile([0, speed / 24, 0], (len(points) - 1, 1)),
                atol=1e-6,
            )
            np.testing.assert_allclose(np.array(points)[:, 2], 0.09, atol=1e-6)


if __name__ == "__main__":
    test_motion()

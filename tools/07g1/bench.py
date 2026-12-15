"""Measure native full prints, including process startup, excluding encoding."""

from pathlib import Path
import time, subprocess, json

data = {}
for name in ["city", "landscape"]:
    for w in [224 if name == "city" else 192, 640, 3840]:
        times = []
        for _ in range(3):
            start = time.perf_counter()
            subprocess.run(
                [
                    "tools/07g1/" + name,
                    str(w),
                    str(w * 9 // 16),
                    "0",
                    "1",
                    "0",
                    "1",
                    "0",
                    "0",
                ],
                stdout=subprocess.DEVNULL,
                check=True,
            )
            times.append(round((time.perf_counter() - start) * 1000, 2))
        data[name + str(w)] = times
Path("docs/phase-07g1/native.json").write_text(json.dumps(data, indent=2) + "\n")

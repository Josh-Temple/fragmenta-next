"""Encode locally rendered Cycles passes. Requires Pillow, numpy and oidn."""

import sys
from pathlib import Path

import numpy as np
import oidn
from PIL import Image


def linear(frame):
    rgb = np.asarray(frame.convert("RGB"), dtype=np.float32) / 255.0
    return np.ascontiguousarray(np.where(rgb < 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4))


def encode(p):
    frame = Image.open(p).convert("RGB")
    if not p.stem.endswith("-flat"):
        albedo = linear(Image.open(p.with_stem(p.stem + "-flat")))
        rgb = linear(frame)
        result = np.empty_like(rgb)
        device = oidn.NewDevice()
        oidn.CommitDevice(device)
        target = oidn.NewFilter(device, "RT")
        for layer, data in [("color", rgb), ("albedo", albedo), ("output", result)]:
            oidn.SetSharedFilterImage(target, layer, data, oidn.FORMAT_FLOAT3, *frame.size)
        oidn.CommitFilter(target)
        oidn.ExecuteFilter(target)
        assert not oidn.GetDeviceError(device)
        oidn.ReleaseFilter(target)
        oidn.ReleaseDevice(device)
        r = np.clip(result, 0, 1)
        colors = np.where(r < 0.0031308, r * 12.92, 1.055 * (r ** (1 / 2.4)) - 0.055)
        frame = Image.fromarray(np.rint(colors * 255).astype("uint8"))
    dest = Path(__file__).resolve().parents[1] / "images" / (p.stem + ".webp")
    frame.save(dest, quality=90, method=6)
    print(dest.name, dest.stat().st_size)


for arg in sys.argv[1:]:
    encode(Path(arg))

"""Check baked world-space joints in the shipped GLB against motion.py."""

from pathlib import Path
import json
import struct

import numpy as np
from motion import clips


def test_body():
    path = Path(__file__).resolve().parents[2] / "atlas/07g1/body.glb"
    with path.open("rb") as f:
        magic, version, size, n, kind = struct.unpack("<4s4I", f.read(20))
        assert magic == b"glTF" and version == 2 and size == path.stat().st_size
        gltf = json.loads(f.read(n))
        f.read(8)
        binary = f.read()

    def read(index):
        a = gltf["accessors"][index]
        v = gltf["bufferViews"][a["bufferView"]]
        assert a["componentType"] == 5126 and "byteStride" not in v
        offset = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        count = a["count"]
        width = dict(VEC3=3, VEC4=4, SCALAR=1)[a["type"]]
        return np.frombuffer(binary, "<f", count * width, offset).reshape(count, width)

    library = clips()
    assert set(library) == {a["name"] for a in gltf["animations"]}
    assert len(gltf["skins"][0]["joints"]) == 23
    nodes = gltf["nodes"]
    parent = {child: i for i, node in enumerate(nodes) for child in node.get("children", [])}
    for animation in gltf["animations"]:
        frames = library[animation["name"]]
        channels = {}
        for c in animation["channels"]:
            s = animation["samplers"][c["sampler"]]
            t = c["target"]
            times = read(s["input"])[:, 0] * 24
            values = read(s["output"])
            if s["interpolation"] == "CUBICSPLINE":
                values = values[1::3]
            assert times[0] == 0 and abs(times[-1] - len(frames) + 1) < 1e-5
            channels[t["node"], t["path"]] = (times, values)
        for frame, reference in enumerate(frames):

            def value(i, prop, default):
                if (i, prop) not in channels:
                    return nodes[i].get(prop, default)
                times, values = channels[i, prop]
                return values[np.argmin(abs(times - frame))]

            matrices = {}

            def world(i):
                if i not in matrices:
                    x, y, z, w = value(i, "rotation", [0, 0, 0, 1])
                    m = np.eye(4)
                    cross = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
                    m[:3, :3] += 2 * (w * cross + cross @ cross)
                    m[:3, 3] = value(i, "translation", [0, 0, 0])
                    matrices[i] = world(parent[i]) @ m if i in parent else m
                return matrices[i]

            for i, node in enumerate(nodes):
                name = node["name"]
                if name in reference:
                    x, y, z = reference[name][0]
                    err = np.linalg.norm(world(i)[:3, 3] - [x, z, -y])
                    assert err < 1e-5, (name, animation["name"], frame, err)


if __name__ == "__main__":
    test_body()

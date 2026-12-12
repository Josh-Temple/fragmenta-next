"""Offline structural checks only. Run with python3, without -O."""
from pathlib import Path
import json, re, math
from collections import Counter

here = Path(__file__).resolve().parent
def read(path):
    return (here / path).read_text(encoding="utf-8")
def data(name):
    return json.loads(read("../requirements/" + name + ".json"))
def rows(name):
    return [s.split("|") for s in read(name + ".md").splitlines() if "|" in s][2:]

if not __debug__:
    raise RuntimeError("Assertions required")
items = data("CONTENT_CATALOG")
d = data("DISCOVERY")
ids = {r["id"] for r in items}
assert len(ids) == len(items) == 334
assert Counter(x["publication"] for x in items) == dict(draft=264, live=54, tool=2, collection=4, proposal=10)
assert Counter(x["section"] for x in items) == {"composition":36,"angles":24,"poses":24,"styles":24,"browse":30,"tools":2,"collections":4,"knowledge":180,"tools/upcoming":10}
table = rows("catalog")
assert len(table) == len(items)
edges = []
for r, x in zip(table, items):
    assert len(r)==8 and r[:3]==[x["id"],x["titleJa"],x["section"]] and all(r[3:5]), r
    e = x["related"]
    assert r[5:]==[x["publication"],str(len(e)),str(sum(bool(t.get("reason")) for t in e))]
    assert all(t["from"]==x["id"] and t["to"] in ids for t in e)
    edges.extend(e)
assert len(edges)==len({(t["from"],t["kind"],t["to"]) for t in edges})==1148
assert sum(bool(t.get("reason")) for t in edges)==479
assert len({t["kind"] for t in edges})==18
blocked = {frozenset(p["ids"]) for p in d["excludedPairs"]}
assert len(blocked)==2 and not any(frozenset([t["from"], t["to"]]) in blocked for t in edges)
assert len(d["retired"])==84 and set(d["retired"].values()) <= ids
assert not ids.intersection(d["retired"])
assert d["retired"]["C-015"]=="C-004" and d["retired"]["C-106"]=="C-001"
assert all(set(t[2].split()) <= ids for t in d["directions"])
assert all(t[k] in ids for t in d["presets"] for k in ("c","a","p"))
f = json.loads(read("../inventory/features.json"))
m = rows("functions")
assert len(f)==len(m)==54 and {r[0] for r in m}=={f"F{i:02}" for i in range(1,55)}
assert all(len(r)==4 and r[:2]==[x["id"],x["purpose"]] and r[3] for x,r in zip(f,m))
assert {r[2] for r in m}=={f"R{i:02}" for i in range(1,16)}
for file in here.glob("*.md"):
    for link in re.findall(r"\]\(([^)]+)\)",read(file.name)):
        if not link.startswith("https://"):
            assert (here/link).is_file(), link
v = 2*math.atan(math.tan(math.radians(20))/2)
assert math.isclose(1.8/(24*math.tan(v/2)),1.8/(12*math.tan(math.radians(20))))
print("OK: 334 items, 54 functions, 15 requirements, 1148 edges, 84 redirects, 2 exclusions, local links")
print(Counter(r[3] for r in table), "vertical FOV", math.degrees(v))

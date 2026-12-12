"""Offline build checks. Run from prototypes/c."""
from pathlib import Path
import json
from zipfile import ZipFile

with ZipFile('static.zip') as archive:
    assert len(archive.namelist()) == 6
    for name in archive.namelist():
        assert archive.read(name) == Path(name).read_bytes(), name
rows = json.loads(Path('index.json').read_text())
assert len({row[0] for row in rows}) == len(rows) == 334
assert sum(row[3] == 'draft' for row in rows) == 264
assert sum(len(row[5:]) for row in rows) == 84
assert all(row[3] == 'proposal' for row in rows if row[0] == 'tool-markdown-editor')
assert set(row[0] for row in rows if 'C-106' in row) == {'C-001'}
print('Static files identical, 334 entries, 264 drafts, 84 retired IDs')

"""Compare deployed bytes with dist. Uses curl and Python standard library."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from subprocess import check_output
import sys
base=sys.argv[1].rstrip('/')
root=Path('dist')
def check(f):
 rel='/'+str(f.relative_to(root)).removesuffix('index.html')
 error=rel=='/404.html'
 url=base+('/no-such-page-phase08/' if error else rel)
 for attempt in range(3):
  data=check_output(['curl','--max-time','45','--retry','2','-sS','-w','%{http_code}',url])
  if data[-3:]==(b'404' if error else b'200') and data[:-3]==f.read_bytes():return
 return (rel,data[-3:],len(data)-3,f.stat().st_size)
files=[f for f in root.rglob('*') if f.is_file() and not f.name.startswith('_')]
with ThreadPoolExecutor(8) as pool:
 bad=list(filter(bool,pool.map(check,files)))
print(len(files),'compared',len(bad),'failed',bad[:12])
assert not bad

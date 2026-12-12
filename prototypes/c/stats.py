import json,math
def percentile(values,n):
 return sorted(values)[math.ceil(len(values)*n)-1]
for f in ['perf','concurrent','final']:
 ver,*data=map(json.loads,open('evidence/'+f+'.jsonl'))
 print(f,ver)
 for k in ['ready','lcp','cls']:
  print(k,percentile([x[k] for x in data[:10]],.75))
 for r in data[10:]:
  print({k:percentile(v,.95) if isinstance(v,list) else v for k,v in r.items()})

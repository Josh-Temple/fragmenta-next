from pathlib import Path
import json,struct,zlib,random
root=Path('../../docs/requirements')
data=json.loads((root/'CONTENT_CATALOG.json').read_text())
disc=json.loads((root/'DISCOVERY.json').read_text())
index=[[x[k] for k in ('id','titleJa','titleEn','publication','sectionJa')] for x in data]
assert len(set(x[0] for x in index))==334
for name,ids in disc['retired'].items():
 for row in index:
  if row[0]==ids: row.append(name)
Path('index.json').write_text(json.dumps(index,ensure_ascii=False,separators=(',',':')))
def chunk(t,d):
 return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
r=random.Random(17)
Path('ink.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',128,128,8,0,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(b'\0'+r.randbytes(128) for i in range(128))))+chunk(b'IEND',b''))
from zipfile import ZipFile,ZIP_DEFLATED
with ZipFile('static.zip','w',compression=ZIP_DEFLATED) as out:
 for name in ('index.html','paper.css','reader.js','art.js','index.json','ink.png'):
  out.writestr(name,Path(name).read_bytes())

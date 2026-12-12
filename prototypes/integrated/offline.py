"""Build the optional single-file preview using only Python 3."""
from pathlib import Path
from base64 import b64encode
import re
root = Path(__file__).parent
def read(name):
    return (root/name).read_text(encoding="utf-8")
def uri(name,mime):
    return "data:"+mime+";base64,"+b64encode((root/name).read_bytes()).decode()
css = read("style.css").replace("grain.png",uri("grain.png","image/png"))+read("lab.css")
html = read("index.html").replace('<link rel="stylesheet" href="style.css" />','<style>'+css+'</style>')
art = read("art.js").replace("export { layers };","").replace("export ","")
lab = read("lab.js").split("\n",1)[1].replace("export function","function")
lab = re.sub(r'  const link=document.createElement.*?document.head.append\(link\);','',lab,flags=re.S)
lab = lab.replace('./stage.js',uri("stage.js","text/javascript"))
app = read("app.js").split("\n",2)[2]
for name in ("index.json","tilt.json"):
    app=app.replace('fetch("'+name+'")','new Response(atobBytes("'+b64encode((root/name).read_bytes()).decode()+'"))')
script = 'const atobBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));\n'+art+'\n{\n'+lab+'\n{\n'+app+'\n}\n}'
tag = '<script type="module">'+script.replace('</script','<\\/script')+'</script>'
html=html.replace('<script type="module" src="app.js"></script>',tag)
Path('Fragmenta-05.html').write_text(html+'\n<!-- '+read("THREE-LICENSE.txt")+' -->',encoding="utf-8")

"""Optional studio-linked installation plus file: edition. Run after node atlas/build.mjs."""

from pathlib import Path
import base64, json, shutil

root = Path(__file__).resolve().parents[2]
web = root / "atlas/07g1"
art = root / "docs/phase-07g1"
dist = root / "dist"


def source(name):
    return (web / name).read_text()


def uri(name, mime):
    return (
        "data:"
        + mime
        + ";base64,"
        + base64.b64encode((web / name).read_bytes()).decode()
    )


def install():
    assert (dist / "make/index.html").exists()
    shutil.copytree(web, dist / "atlas/07g1", dirs_exist_ok=True)
    for file in [
        *art.glob("*.webp"),
        *art.glob("*.mp4"),
        root / "docs/phase-07g/downloads/Fragmenta.html",
    ]:
        target = dist / file.relative_to(root)
        target.parent.mkdir(exist_ok=True, parents=True)
        shutil.copyfile(file, target)


def standalone():
    body = (
        source("body.js")
        .replace("./three.js", uri("three.js", "text/javascript"))
        .replace("./body.glb", uri("body.glb", "model/gltf-binary"))
    )
    body = source("body.html").replace(
        '<script type="module" src="body.js"></script>',
        '<script type="module">' + body + "</script>",
    )
    body = body.replace(
        'href="./index.html"', 'href="#" onclick="parent.closeBody();return false"'
    )
    body = body.replace(
        "../../docs/phase-07g1/poses.webp",
        uri("../../docs/phase-07g1/poses.webp", "image/webp"),
    )
    files = {
        name + "." + ext: uri(name + "." + ext, mime)
        for name in ("city", "landscape")
        for ext, mime in [("webp", "image/webp"), ("wasm", "application/wasm")]
    }
    js = source("gallery.js")
    html = (
        source("index.html")
        .replace('<script src="gallery.js"></script>', "")
        .replace("</html>", "")
    )
    html = html.replace(
        'href="body.html"', 'href="#" onclick="openBody();return false"'
    )
    html = html.replace('id="studio"', 'hidden id="studio"').replace(
        'id="transfer"', 'hidden id="transfer"'
    )
    html = (
        html.replace("<footer>", "<footer hidden>")
        + """<footer>単体版　／　原画・映像は同梱していません。</footer>
    <iframe title="軸と歩幅" hidden style="position:fixed;inset:0;width:100%;height:100%;border:none;z-index:5;background:#f6f3ec"></iframe>
    <script>"""
    )
    html += (
        "window.files="
        + json.dumps(files)
        + ";\nwindow.workerURL=URL.createObjectURL(new Blob(["
        + json.dumps(source("print.js"))
        + '],{type:"text/javascript"}));\n'
    )
    html += "const bodyHTML=" + json.dumps(body).replace("</", "<\\/") + ";\n"
    html += (
        """
    const viewer=document.querySelector("iframe");
    function openBody(){viewer.srcdoc=bodyHTML;viewer.hidden=false;document.body.style.overflow="hidden";viewer.focus()}
    function closeBody(){viewer.hidden=true;viewer.srcdoc="";document.body.style.overflow=""}
    """
        + js
        + "\n</script></html>\n<!-- "
        + source("THREE-LICENSE.txt")
        + source("WASM-NOTICES.txt")
        + " -->"
    )
    (art / "Fragmenta.html").write_text(html)


if __name__ == "__main__":
    install()
    standalone()

"""Browser checks of storage, opt-in, import, comparison and cross-device handoff.
Run from the repository after: node atlas/build.mjs --offline
No live server, credentials, browser history or personal inputs are required.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json
import os

root = Path(__file__).resolve().parents[1]
offline = Path(os.environ.get("OFFLINE", root / "preview" / "Fragmenta-07F-Studio.html"))
proof = Path(os.environ.get("EVIDENCE", root / "preview" / "proof"))
proof.mkdir(parents=True,exist_ok=True)
engine = os.environ.get("BROWSER", "chromium")
v1, v2 = "fragmenta.atlas.v1", "fragmenta.atlas.v2"
work, recent = "fragmenta.studio.current.v1", "fragmenta.atlas.recent.v1"
maker = "#maker[data-ready=true] [data-plan-save]"
report = {}


class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass


server = ThreadingHTTPServer(("127.0.0.1",0), partial(Handler,directory=str(root/"dist")))
Thread(target=server.serve_forever,daemon=True).start()
site = "http://127.0.0.1:" + str(server.server_port)


def test(browser, edition, base):
    errors = []
    network = []
    dialogs = []
    approve = [True]
    result = report[edition] = {}

    def dialog(d):
        dialogs.append(d.type)
        d.accept() if approve[0] else d.dismiss()

    def page(context=None):
        q = (context or browser.new_context(viewport={"width":390,"height":844},has_touch=True,
                                          reduced_motion="reduce")).new_page()
        q.on("pageerror",lambda error: errors.append(str(error)))
        q.on("dialog",dialog)
        q.on("request",lambda r: network.append(r.url) if r.url.startswith(("http:", "https:")) else None)
        q.set_default_timeout(6500)
        return q

    def visit(q, route, visible):
        q.goto(base + route)
        q.locator(visible).first.wait_for()
        q.evaluate("document.fonts.ready")

    def shot(q, name):
        q.screenshot(path=proof / f"{engine}-{edition}-plans-{name}.png")

    def field(q, name):
        return q.locator("[data-plan-" + name + "]")

    def toggle(q, name):
        field(q,name).locator("summary").first.tap()

    def form(q):
        return [q.input_value("#"+key) for key in ("c","a","p","finish","mode","subject")]

    def raw(q,key):
        return q.evaluate("k=>localStorage.getItem(k)",key)

    def read(q,key):
        return json.loads(raw(q,key) or "null")

    def snapshot(q):
        return q.evaluate("Object.fromEntries(Object.entries(localStorage))")

    def layout(q):
        q.evaluate("document.fonts.ready")
        metrics=q.evaluate("""()=>({
          width:innerWidth,page:document.documentElement.scrollWidth,
          shelf:document.querySelector('.fp-shelf').scrollWidth,
          limit:document.querySelector('.fp-shelf').clientWidth
        })""")
        assert metrics["width"] >= metrics["page"] and metrics["shelf"] <= metrics["limit"]+1, metrics

    def stage(q, text):
        field(q,"paste").fill(text)
        field(q,"preview").tap()

    def upload(q, data):
        field(q,"import").set_input_files({"name":"fixture.json","mimeType":"application/json","buffer":data})

    def save(q, name):
        field(q,"name").fill(name)
        ids = [item["id"] for item in (read(q,v2) or {}).get("plans",[])]
        field(q,"save").tap()
        q.wait_for_function("""([key,ids,name])=>{
          const plans=JSON.parse(localStorage.getItem(key))?.plans||[];
          return plans.length===ids.length+1 && plans.some(p=>p.name===name&&!ids.includes(p.id))
        }""",arg=[v2,ids,name])
        expect(field(q,"status")).to_contain_text(f"「{name}」を保存しました")
        expect(field(q,"subject")).not_to_be_checked()

    p=page()
    visit(p,"/entry/swiss/","#pin")
    p.locator("#pin").tap()
    expect(p.locator("#pin")).to_have_attribute("aria-pressed","true")
    visit(p,"/entry/neo-brutalism/","#pin[data-id=neo-brutalism]")
    p.locator("#pin").tap()
    expect(p.locator("#pin")).to_have_attribute("aria-pressed","true")
    first_pins=read(p,v1)
    assert first_pins==["swiss","neo-brutalism"],first_pins
    assert raw(p,recent) is None
    # Navigate the actual canonical links, not reconstructed query strings.
    for key,value in (("c","C-001"),("a","A-008"),("p","P-001"),("finish","bauhaus")):
        item='a[href="/make/?'+key+'='+value+'"]'
        visit(p,"/entry/"+value+"/",item)
        p.locator(item).first.tap()
        p.locator(maker).wait_for()
        expect(p.locator("#"+key)).to_have_value(value)
    assert form(p)[:4]==["C-001","A-008","P-001","bauhaus"],form(p)
    result["atlas"]=form(p)[:4]
    visit(p, "/entry/tool-color-contrast/", "#ft-value")
    p.locator("#ft-value").fill("#203645")
    p.locator("#ft-value").press("Tab")
    assert read(p,work)["settings"]["tools"]["color"]["ink"]=="#203645"
    visit(p, "/entry/tool-japanese-typography/", "#size")
    p.locator("#size").press("ArrowRight")
    p.locator("#copyText").fill("この文章は制作案にも転送しない。")
    type_size=int(p.input_value("#size"))
    assert read(p,work)["settings"]["tools"]["type"]["size"]==type_size
    visit(p,"/entry/elastic-button/",'[data-ui="elastic-button"][data-ready]')
    p.locator("[data-param=lift]").press("ArrowRight")
    p.locator("[data-bad=true]").tap()
    p.locator("[data-send-ui]").tap()
    p.locator(maker).wait_for()
    assert read(p,work)["settings"]["ui"]["values"]["lift"]==5
    p.select_option("#mode","tokens")
    p.fill("#subject","静かな 海")
    p.fill("#setting","非公開の環境")
    assert "静かな" not in raw(p,work) and "非公開" not in raw(p,work)
    # Default: no free text, names or history in a shared packet.
    field(p,"share").tap()
    packet=json.loads(field(p,"raw").input_value())
    assert "personal" not in packet["settings"]["studio"]
    assert packet["settings"]["tools"]["type"]["size"]==type_size
    assert packet["settings"]["ui"]["bad"]
    save(p,"第一案の仮タイトル")
    original_old=raw(p,v1)
    assert json.loads(original_old)==first_pins
    assert "personal" not in read(p,v2)["plans"][0]["settings"]["studio"]
    p.select_option("#a","A-002")
    p.select_option("#p","P-014")
    field(p,"subject").check()
    save(p,"波止場の午後")
    assert not field(p,"subject").is_checked()
    assert read(p,v2)["plans"][1]["settings"]["studio"]["personal"]=={"subject":"静かな 海"}
    assert "非公開" not in raw(p,v2) and "この文章" not in raw(p,v2)
    # Both named and pinned comparisons use a strict pair, not an accumulating list.
    field(p,"clone").first.tap()
    expect(field(p,"open")).to_have_count(3)
    for i in (1,2):
        field(p,"compare").nth(i).tap()
    expect(field(p,"pair").locator("canvas")).to_have_count(2)
    expect(field(p,"pair")).to_contain_text("静かな 海")
    field(p,"pair").screenshot(path=proof / f"{engine}-{edition}-plans-comparison.png")
    field(p,"compare").first.tap()
    expect(field(p,"compare-count")).to_contain_text("2案まで")
    assert p.locator("[data-plan-compare][aria-pressed=true]").count()==2
    field(p,"uncompare").tap()
    assert not p.locator("[data-plan-compare][aria-pressed=true]").count()
    field(p,"open").first.tap()
    expect(field(p,"name")).to_have_value("波止場の午後 の複製")
    assert form(p)[-1]=="静かな 海"
    before=raw(p,v2)
    approve[0]=False
    field(p,"name").fill("変更を中止する")
    field(p,"update").tap()
    field(p,"delete").first.tap()
    assert raw(p,v2)==before
    approve[0]=True
    field(p,"name").fill("縦長の別案")
    p.select_option("#aspect","4:5")
    field(p,"update").tap()
    expect(field(p,"status")).to_contain_text("縦長の別案")
    assert read(p,v2)["plans"][-1]["settings"]["studio"]["public"]["aspect"]=="4:5"
    field(p,"delete").first.tap()
    expect(field(p,"open")).to_have_count(2)
    field(p,"open").first.tap()
    expect(field(p,"name")).to_have_value("波止場の午後")
    result["drafts"]=["create","clone","compare","reject third","cancel","rename","update","delete","open"]
    field(p,"subject").check()
    field(p,"share").tap()
    url=field(p,"url").input_value()
    packet=json.loads(field(p,"raw").input_value())
    assert packet["settings"]["studio"]["personal"]=={"subject":"静かな 海"}
    assert 0<len(url)<=4096 and "#f07=" in url
    assert ("#/" in url)==(edition=="standalone")
    assert not any(t in field(p,"raw").input_value() for t in
                   ["非公開","履歴","この文章","波止場の午後","file:","data:image"])
    result["urlChars"]=len(url)
    p.evaluate("""Object.defineProperty(navigator,'clipboard',{configurable:true,
                   value:{writeText:()=>Promise.reject(Error('blocked'))}})""")
    field(p,"copy").tap()
    expect(field(p,"copy-result")).to_contain_text("手動")
    expect(field(p,"url")).to_be_focused()
    with p.expect_download() as received:
        field(p,"single").tap()
    single=received.value.path().read_bytes()
    assert json.loads(single)==packet
    p.fill("#subject","新しい主題")
    expect(field(p,"packet")).to_be_hidden()
    assert field(p,"url").input_value()==""
    toggle(p,"transfer")
    field(p,"export").tap()
    redacted=field(p,"backup").input_value()
    assert all(value not in redacted for value in ("第一案","波止場","静かな","非公開","この文章"))
    for item in ("names","subjects"):
        field(p,item).check()
    field(p,"export").tap()
    with p.expect_download() as received:
        field(p,"download").tap()
    full=received.value.path().read_bytes()
    assert json.loads(full)==read(p,v2)
    result["libraryBytes"]=len(full)
    visit(p,"/saved/","#planLibrary")
    assert p.locator(".savedRow").count()==2
    toggle(p,"recent")
    assert not field(p,"history").is_checked()
    field(p,"history").check()
    visit(p,"/entry/C-001/","#pin")
    visit(p,"/entry/A-008/","#pin[data-id=A-008]")
    visit(p,"/entry/C-001/","#pin[data-id=C-001]")
    assert read(p,recent)==["C-001","A-008"]
    visit(p,"/saved/","#planLibrary")
    toggle(p,"recent")
    stored=snapshot(p)
    field(p,"history").uncheck()
    del stored[recent]
    assert snapshot(p)==stored and raw(p,v1)==original_old
    result["history"]="off by default, opt-in, deduplicated, erase only history"
    # Reopening from the saved page must also restore settings on a separate
    # tool page, not just in the editor's in-memory preview.
    visit(p,"/entry/tool-color-contrast/","#ft-value")
    p.fill("#ft-value","#637584")
    p.press("#ft-value","Tab")
    assert read(p,work)["settings"]["tools"]["color"]["ink"]=="#637584"
    visit(p,"/saved/","#planLibrary")
    field(p,"open").first.tap()
    p.locator(maker).wait_for()
    assert form(p)[-1]=="静かな 海"
    assert raw(p,v2)==stored[v2] and raw(p,v1)==original_old
    assert "静かな" not in raw(p,work) and "非公開" not in raw(p,work)
    p.locator("[data-plan-context] a[href*=color-contrast]").tap()
    expect(p.locator("#fg")).to_have_value("#203645")
    result["reopenTool"]="saved ink restored without private text"
    # An isolated receiver has its own prior work and its own favorites.
    q=page()
    visit(q,"/make/",maker)
    q.select_option("#c","C-005")
    save(q,"受取先の手元の案")
    own=snapshot(q)
    q.goto((offline.resolve().as_uri() if edition=="standalone" else "")+url)
    field(q,"adopt").wait_for()
    assert form(q)==["C-001","A-002","P-014","bauhaus","tokens","静かな 海"],form(q)
    assert snapshot(q)==own
    q.select_option("#a","A-008")
    assert snapshot(q)==own
    field(q,"adopt").tap()
    assert raw(q,v2)==own[v2] and raw(q,work)!=own[work]
    assert "静かな" not in raw(q,work)
    q.reload()
    q.locator(maker).wait_for()
    assert form(q)[1]=="A-008" and form(q)[-1]==""
    q.locator("[data-plan-context] a[href*=elastic-button]").tap()
    q.locator('[data-ui="elastic-button"][data-ready]').wait_for()
    assert q.input_value("[data-param=lift]")=="5"
    expect(q.locator("[data-bad=true]")).to_have_attribute("aria-pressed","true")
    visit(q,"/entry/tool-japanese-typography/","#size")
    assert q.input_value("#size")==str(type_size) and "この文章" not in q.input_value("#copyText")
    visit(q,"/entry/tool-color-contrast/","#ft-value")
    assert q.input_value("#fg")=="#203645"
    result["handoff"]="explicit subject with space + bauhaus + tokens + lift 5 + tools"
    visit(q,"/saved/","#planLibrary")
    toggle(q,"transfer")
    original=snapshot(q)
    upload(q,full)
    field(q,"apply").wait_for()
    assert snapshot(q)==original
    field(q,"cancel").tap()
    assert snapshot(q)==original
    upload(q,full)
    field(q,"apply").tap()
    expect(field(q,"open")).to_have_count(3)
    expect(q.locator(".savedRow")).to_have_count(2)
    merged=snapshot(q)
    upload(q,full)
    expect(field(q,"pending")).to_contain_text("重複 4件")
    expect(field(q,"apply")).to_be_hidden()
    assert snapshot(q)==merged
    # Existing library must not be partially changed by a broken trailing row.
    broken=json.loads(full)
    broken["plans"].append({"id":"unreadable"})
    bad_files=[
        b"{}",b"[{}]",b"null",b'["C-001",2]',b'["C-001","C-999"]',b'["C-001",',
        b'{"pins":["A-001"]}',json.dumps(broken).encode(),b"\xfe\xfe",b" "*8_000_001,
    ]
    for blob in bad_files:
        upload(q,blob)
        q.wait_for_function("""()=>{const x=document.querySelector('[data-plan-feedback]').innerText;
                    return x.length>0&&!x.includes('読み込んでいます')}""")
        expect(field(q,"stage")).to_be_hidden()
        assert snapshot(q)==merged
    result["rejectedFiles"]=len(bad_files)
    for width,height in [(320,680),(360,800),(390,844),(430,932),(768,1024),(844,390),(1440,900)]:
        q.set_viewport_size(dict(width=width,height=height))
        layout(q)
        if width in [390,1440]:
            q.evaluate("document.querySelector('#planLibrary').scrollIntoView()")
            shot(q,"library-"+str(width))
    result["widths"]=[320,360,390,430,768,844,1440]
    q.set_viewport_size(dict(width=390,height=844))
    toggle(q,"manage")
    field(q,"unpin").first.tap()
    expect(q.locator(".savedRow")).to_have_count(1)
    assert len(read(q,v2)["plans"])==3
    visit(q,"/make/",maker)
    q.locator("#resetAll").tap()
    q.reload()
    q.locator(maker).wait_for()
    assert form(q)[:4]==[""]*4
    result["reset"]="empty after reload"
    # A pasted URL is decoded without navigating or contacting that server.
    toggle(q,"transfer")
    stage(q, "https://invalid.example/make/#f07="+url.split("#f07=")[1])
    field(q,"apply").tap()
    assert form(q)[-1]=="静かな 海"
    assert not any("invalid.example" in x for x in network)
    assert not errors,errors
    assert not any("f07=" in x or "静かな" in x for x in network),network[-4:]
    if edition=="standalone":
        assert not network,network[:5]
    print(edition,"passed",json.dumps(result,ensure_ascii=False),flush=True)
    q.context.close()
    p.context.close()


with sync_playwright() as driver:
    binary=os.getenv("CHROME_BIN") if engine=="chromium" else os.getenv("TEST_BROWSER_BIN")
    browser=getattr(driver,engine).launch(executable_path=binary)
    report.update(engine=engine,version=browser.version)
    for edition,base in [("static",site),("standalone",offline.resolve().as_uri()+"#")]:
        test(browser,edition,base)
    browser.close()
server.shutdown()
(proof/(engine+"-plans.json")).write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")

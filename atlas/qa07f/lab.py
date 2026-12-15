"""Browser isolation, network lockdown and user-facing operations."""
from urllib.parse import urlsplit, unquote
from playwright.sync_api import expect

MARKER = "QA-07F-private-7326"
SUBJECT = "静かな 海"
FIELDS = ("c", "a", "p", "finish", "mode")


def settle(p):
    p.evaluate("""async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() =>
          requestAnimationFrame(resolve)));
    }""")


def show(ctl):
    """Reach a control by opening containing disclosures, never editing the DOM."""
    ctl.wait_for(state="attached")
    for _ in range(5):
        hidden = ctl.locator("xpath=ancestor::details[not(@open)]")
        if not hidden.count():
            break
        hidden.first.locator(":scope > summary").click()
    expect(ctl).to_be_visible()
    return ctl


def fit(p):
    width = p.evaluate("""() => ({
      width: innerWidth, document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth, y: Math.round(scrollY)
    })""")
    assert width["document"] <= width["width"] + 1, width
    return width


def stored(p):
    return p.evaluate("""() => JSON.stringify({
      local: Object.fromEntries(Object.entries(localStorage).sort()),
      session: Object.fromEntries(Object.entries(sessionStorage).sort())
    })""")


def private(p, *markers):
    raw = stored(p) + p.evaluate("JSON.stringify(history.state)") + unquote(p.url)
    for word in (MARKER, "data:image/", "blob:", *markers):
        assert word not in raw, "Private data should not appear in URL, history or storage"


def selected(p):
    return {k: p.input_value("#" + k) for k in FIELDS}


def field(p, key, value):
    ctl = show(p.locator("#" + key))
    kind = ctl.evaluate("e=>e.localName")
    if kind == "select":
        ctl.select_option(value)
    else:
        ctl.fill(value)
    expect(ctl).to_have_value(value)


class Room:
    def __init__(self, cfg, browser, origin, edition, width, height, case):
        self.cfg = cfg
        self.browser = browser
        self.engine = browser.browser_type.name
        self.origin = origin
        self.edition = edition
        self.width = width
        self.height = height
        self.case = case
        self.prefix = f"{self.engine}-{self.edition}-{self.width}-{self.case}"
        self.file = edition != "site"
        leaf = "Tools" if edition == "tools" else "Studio"
        self.doc = (cfg.repo / "preview" / f"Fragmenta-07F-{leaf}.html").as_uri()
        self.contexts = []
        self.issues = []
        self.count = 0
        self.page = None
        self.mobile = width <= 768

    def network(self, route):
        req = route.request
        u = urlsplit(req.url)
        if u.scheme in ("http", "https", "ws", "wss"):
            self.count += 1
            if (self.file or req.method != "GET" or u.netloc != urlsplit(self.origin).netloc
                    or MARKER in unquote(req.url) or req.post_data is not None):
                self.issues.append(f"Forbidden {req.method} {req.resource_type} request")
                return route.abort()
        route.continue_()

    def new(self, *, disabled=False, media=False, dark=False, reduce=False):
        opts = dict(viewport={"width": self.width, "height": self.height},
                    has_touch=self.mobile, locale="ja-JP",
                    color_scheme="dark" if dark else "light",
                    reduced_motion="reduce" if reduce else "no-preference",
                    service_workers="block")
        if self.engine != "firefox":
            opts["is_mobile"] = self.mobile
        if media:
            opts["forced_colors"] = "active"
        ctx = self.browser.new_context(**opts)
        self.contexts.append(ctx)
        ctx.route("**/*", self.network)
        if hasattr(ctx, "route_web_socket"):
            def ws(socket):
                self.issues.append("Unexpected WebSocket")
                socket.close()
            ctx.route_web_socket("**/*", ws)
        ctx.on("response", lambda r: self.issues.append(
            f"{r.status} {urlsplit(r.url).path[:130]}") if r.status >= 400 else None)
        if disabled:
            ctx.add_init_script("""
                for (const key of ["localStorage","sessionStorage"])
                  Object.defineProperty(window,key,{configurable:true,get(){
                    throw new DOMException("blocked","SecurityError");
                  }});
                Object.defineProperty(navigator, "clipboard", {
                  configurable:true, value:{writeText(){
                    return Promise.reject(new DOMException("denied","NotAllowedError"))
                  }}
                });
                const orig = HTMLCanvasElement.prototype.getContext;
                HTMLCanvasElement.prototype.getContext = function(type, ...rest) {
                  return /webgl/i.test(type) ? null : orig.call(this, type, ...rest);
                };
            """)
        p = ctx.new_page()
        self.page = p
        p.on("pageerror", lambda exc: self.issues.append(str(exc)[:180]))
        p.set_default_timeout(6000)
        return p

    def url(self, path):
        return self.doc + ("#" + path if path else "") if self.file else self.origin + (path or "/make/")

    def open(self, p, path, ready=None):
        p.goto(self.url(path))
        if ready:
            p.locator(ready).first.wait_for(state="attached")
        settle(p)
        fit(p)

    def make(self, p, query=""):
        self.open(p, "/make/" + query, "#maker #c")
        p.wait_for_function("Boolean(document.querySelector('#maker')?.studio)")

    def load_plan(self, p, url):
        assert url.startswith((self.doc + "#/make/#" if self.file else self.origin + "/make/#"))
        p.goto(url)
        p.wait_for_function("Boolean(document.querySelector('#maker')?.studio)")
        settle(p)

    def press(self, button, key=False):
        show(button)
        if key:
            button.press("Enter")
        elif self.mobile:
            button.tap()
        else:
            button.click()

    def capture(self, p, caption):
        if self.cfg.captures:
            p.screenshot(path=self.cfg.out / f"{self.prefix}-{caption}.png")

    def error_shot(self):
        try:
            self.page.screenshot(path=self.cfg.out / f"{self.prefix}-error.png", timeout=2500)
        except Exception:
            pass

    def finish(self):
        if self.page and not self.page.is_closed():
            settle(self.page)
            fit(self.page)
        assert not self.issues, self.issues

    def close(self):
        for ctx in self.contexts:
            ctx.close()

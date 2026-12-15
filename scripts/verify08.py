"""Run against the built release with python scripts/verify08.py [base URL]."""
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright, expect
from urllib.parse import urlsplit
import sys, os

base = (sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8090').rstrip('/')
widths = [320,360,390,430,768,1440]

def test(engine):
    with sync_playwright() as pw:
        opts=dict(viewport={'width':390,'height':860},locale='ja-JP')
        if engine=='firefox' and os.getenv('FF_TEST_PROFILE'):
            b=pw.firefox.launch_persistent_context(os.environ['FF_TEST_PROFILE'],headless=True,**opts)
            p=b.new_page()
        else:
            b=getattr(pw,engine).launch()
            p=b.new_page(**opts)
        p.set_default_timeout(10000)
        errors = []
        p.on('pageerror', lambda e:errors.append(str(e)))
        p.on('request',lambda r:errors.append(r.url) if urlsplit(r.url).netloc not in ('',urlsplit(base).netloc) or 'PrivateTest' in r.url or r.method!='GET' else None)
        p.on('dialog',lambda d:d.accept())
        def visit(path):
            assert p.goto(base+path,timeout=30000).ok
            p.wait_for_timeout(180)
            for w in widths:
                p.set_viewport_size({'width':w,'height':860})
                p.wait_for_timeout(80)
                size = p.evaluate('document.documentElement.scrollWidth')
                if size>w+1: errors.append((path,w,size))
            p.set_viewport_size({'width':390,'height':860})
            print(engine,path,errors,flush=True)
        visit('/')
        assert p.locator('.crossing img').evaluate('i=>i.naturalWidth>0')
        visit('/prints/')
        p.locator('input').first.press('ArrowRight')
        p.wait_for_selector('canvas[data-frame]')
        p.click('[data-work=landscape]')
        p.locator('input').last.press('ArrowLeft')
        p.wait_for_selector('canvas:not([hidden])')
        visit('/composition/')
        visit('/find/')
        p.fill('[name=q]','三分割法')
        p.press('[name=q]','Enter')
        p.click('#list a[href="/entry/C-001/"]')
        p.wait_for_url('**/entry/C-001/')
        p.go_back()
        p.wait_for_selector('#list a')
        visit('/make/')
        # Phase 09 groups the same controls into panels and disclosures.
        if p.locator('[data-jump="pressFrame"]').count():
            p.click('[data-jump="pressOutput"]')
            p.locator('details:not([open]):has(#subject) > summary').click()
        p.fill('#subject','PrivateTest')
        p.press('#subject','Tab')
        expect(p.locator('#prompt')).to_have_value(__import__('re').compile('PrivateTest'))
        if not p.is_visible('[data-plan-subject]'):
            p.click('[data-jump="studioPlans"]')
        p.check('[data-plan-subject]')
        p.fill('[data-plan-name]','PrivateTest')
        p.click('[data-plan-save]')
        expect(p.locator('[data-plan-list]')).to_contain_text('PrivateTest')
        visit('/saved/')
        p.click('[data-plan-open]')
        expect(p.locator('#subject')).to_have_value('PrivateTest')
        visit('/compare/')
        p.get_by_text('作例の2枚で試す',exact=False).first.click()
        visit('/entry/tool-color-contrast/')
        old = p.input_value('#fg')
        p.click('#swap')
        assert old==p.input_value('#bg')
        visit('/entry/tool-japanese-typography/')
        p.fill('#copyText','PrivateTest')
        p.click('#ft-mark')
        p.wait_for_timeout(300)
        b.close()
        assert not errors, errors
        print(engine,'PASS',flush=True)

with ThreadPoolExecutor(3) as pool:
    list(pool.map(test,sys.argv[2:] or ['chromium','firefox','webkit']))

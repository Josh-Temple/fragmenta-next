"""Test public URL creation locally without sending anything to share targets."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,parse_qs
import sys

base=sys.argv[1].rstrip('/')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(viewport=dict(width=390,height=844),permissions=['clipboard-read','clipboard-write'])
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(18000)
    def copy():
        p.locator('[data-public-link] button').click()
        p.locator('[data-public-link] span').get_by_text('コピーしました',exact=False).wait_for()
        url=p.evaluate('navigator.clipboard.readText()')
        assert url.startswith(base+'/') and 'PrivateSentinel' not in url,url
        return url
    for path in ['/prints/','/prints/#landscape','/exhibition/city/','/exhibition/sea/','/exhibition/camera/','/exhibition/pose/']:
        p.goto(base+path)
        p.locator('#axis-0').press('End')
        value=p.input_value('#axis-0')
        url=copy()
        name=p.locator('h1').inner_text()
        p.goto('about:blank')
        p.goto(url)
        assert p.input_value('#axis-0')==value and p.locator('h1').inner_text()==name
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print(name,url)
    p.goto(base+'/exhibition/city/')
    p.locator('nav button').nth(2).click()
    assert copy().startswith(base+'/exhibition/camera/#')
    p.goto(base+'/find/?q=孤独&section=composition&memo=PrivateSentinel')
    p.locator('#list a').first.wait_for()
    assert parse_qs(urlsplit(copy()).query)==dict(q=['孤独'],section=['composition'])
    p.goto(base+'/entry/C-017/?memo=PrivateSentinel#PrivateSentinel')
    assert copy()==base+'/entry/C-017/'
    p.goto(base+'/entry/C-017/')
    p.locator('#pin').click()
    p.locator('.reader-next').click()
    a=p.locator('#related a[href="/entry/A-001/"]')
    print('related',a.bounding_box(),p.evaluate('scrollY'))
    assert 0<=a.bounding_box()['y']<844
    a.click()
    p.wait_for_url('**/entry/A-001/')
    p.goto(base+'/saved/')
    print(p.locator('[data-plan-count]').inner_text())
    assert 'お気に入り＋案 1 / 100' in p.locator('[data-plan-count]').inner_text()
    assert '案をつくる' in p.locator('a.fp-jump').first.inner_text()
    p.add_init_script('Object.defineProperty(navigator,"share",{value:async d=>{window.received=d}})')
    p.goto(base+'/entry/C-025/?memo=PrivateSentinel')
    p.locator('[data-public-link] button').click()
    assert p.evaluate('window.received')=={'url':base+'/entry/C-025/'}
    assert not errors,errors
    b.close()

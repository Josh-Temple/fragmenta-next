from playwright.sync_api import sync_playwright
import os
from pathlib import Path
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'), args=['--enable-unsafe-swiftshader'])
    p = b.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True)
    p.set_default_timeout(4500)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(Path(os.environ['OFFLINE']).resolve().as_uri())
    p.locator('.angles>a').tap()
    p.locator('.cinema').wait_for()
    assert p.locator('.gallery a').count() == 24
    for i in range(24):
        p.locator('.gallery a').nth(i).tap()
        id = 'A-%03d' % (i + 1)
        demo = p.locator('[data-camera="' + id + '"]')
        demo.locator('output').wait_for()
        for w in [360, 390, 430, 768, 1440]:
            p.set_viewport_size(dict(width=w, height=844))
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), (id, w)
        p.set_viewport_size(dict(width=390, height=844))

        def shot():
            p.wait_for_timeout(250)
            return demo.locator('canvas').evaluate('el=>el.toDataURL()')
        a = shot()
        demo.locator('.switch button').nth(1).tap()
        bshot = shot()
        assert a != bshot, id
        demo.locator('#motion').fill('45')
        p.wait_for_timeout(130)
        assert shot() not in [a, bshot]
        demo.locator('.switch button').last.tap()
        assert shot() not in [a, bshot]
        assert not errors, errors
        print(id, 'PASS')
        demo.locator('.next a').first.tap()
        p.wait_for_selector('.cinema')
    b.close()

"""Run against the static release served at argv[1]."""
import sys
from playwright.sync_api import sync_playwright
cases = {
    "孤独 逆光":"C-017", "夜の街":"C-037", "余白を広く":"C-014",
    "寂しい雰囲気":"C-017", "静かな夜":"C-014", "映画っぽい":"C-040",
    "主人公を小さく":"C-017", "背景をぼかしたい":"A-022", "奥行きを出したい":"C-037",
    "上から見下ろす":"A-010", "巨大に見せたい":"A-008", "スピード感のある構図":"C-005",
    "不気味だけど美しい":"C-023", "黒い影を強調する":"C-025", "赤をアクセントにする":"swiss",
    "迫力のあるポスター":"C-002", "孤独な未来都市":"C-017", "逆光　寂しい":"C-017",
}
with sync_playwright() as api:
    b=api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(viewport={"width":360,"height":780})
    p.set_default_timeout(2500)
    p.goto(sys.argv[1].rstrip('/')+'/find/')
    p.wait_for_selector('#list a')
    for query, expected in cases.items():
        p.fill('[name=q]',query)
        results=p.locator('#list a')
        print(query,results.count(),results.first.inner_text() if results.count() else '-')
        assert results.first.get_attribute('href') == '/entry/'+expected+'/',query
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    for query in ['静かな 孤独','上から見下ろす 下から見上げる','夜 逆光']:
        p.fill('[name=q]',query)
        assert '条件を選んで' in p.inner_text('#suggest')
        assert not p.locator('.tryStudio').count()
    p.fill('[name=q]','孤独 逆光')
    p.click('.tryStudio')
    assert all(arg in p.url for arg in ['c=C-017','a=A-001','light=back'])
    p.wait_for_selector('#pressCanvas')
    assert p.locator('#light').input_value() == 'back'
    b.close()

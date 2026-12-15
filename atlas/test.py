"""Run after build.mjs. Set OFFLINE to the optional one-file preview path."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from functools import partial
import json,os,re
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent.parent
dist=root/'dist'
catalog=json.loads((root/'docs/requirements/CONTENT_CATALOG.json').read_text())
assert len(list((dist/'entry').glob('*/index.html')))==334
for item in catalog:
    html=(dist/'entry'/item['id']/'index.html').read_text()
    assert html.count('<h1>')==1 and '[object Object]' not in html
    for edge in item['related']:
        assert '/entry/'+edge['to']+'/' in html
    if item['publication']=='draft':assert '草稿・未検証' in html
    if item['publication']=='proposal':assert '企画・未実装' in html
    for path in re.findall('href="(/[^"]*)"',html):
        target=dist/path.split('?')[0].split('#')[0].lstrip('/')
        assert target.exists(),target
assert len((dist/'_redirects').read_text().splitlines())==336
print('334 static entries, publication states, local links and redirect count OK')

class Silent(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Silent,directory=str(dist)))
Thread(target=server.serve_forever,daemon=True).start()
online='http://127.0.0.1:'+str(server.server_port)+'/'
urls=[online]
if os.getenv('OFFLINE'):
    standalone=Path(os.environ['OFFLINE']).resolve()
    class Preview(Silent):
        def translate_path(self,path):
            return str(standalone)
    httpPreview=ThreadingHTTPServer(('127.0.0.1',0),Preview)
    Thread(target=httpPreview.serve_forever,daemon=True).start()
    urls.extend([standalone.as_uri(),'http://127.0.0.1:'+str(httpPreview.server_port)+'/preview.html'])
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--enable-unsafe-swiftshader'])
    for url in urls:
        local=url!=online
        p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
        p.set_default_timeout(4000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        def visit(path):
            p.goto(url+('#/' if local else '')+path)
        def click(sel):p.locator(sel).first.click()
        def width():
            for w,h in [(360,800),(390,844),(430,930),(768,960),(800,360),(1440,900)]:
                p.set_viewport_size({'width':w,'height':h})
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),[p.url,w]
            p.set_viewport_size({'width':390,'height':844})
        visit('')
        width()
        assert p.locator('#first').bounding_box()['y'] < 700
        p.locator('#first').tap()
        assert p.input_value('#dist')=='12'
        p.locator('#first').tap()
        assert p.input_value('#dist')=='6'
        click('.start .studies a')
        seen=set()
        for i in range(36):
            p.locator('[data-plate]').wait_for()
            current=p.locator('[data-plate]').get_attribute('data-plate')
            if i<3: assert current==['C-014','C-025','C-001'][i]
            assert current not in seen
            seen.add(current)
            if i<3: width()
            assert p.evaluate("""() => {
                const [a,b,both]=document.querySelectorAll('.switch button')
                const frame=document.querySelector('.pair'),range=document.querySelector('.wipe input')
                b.click()
                if(range.value!=='0')return false
                both.click()
                const [right,left]=Array.from(frame.querySelectorAll('svg'),e=>e.getBoundingClientRect())
                if(left.right>right.left)return false
                range.value=50
                range.dispatchEvent(new Event('input'))
                if(frame.querySelector('.cut').hidden || frame.classList.contains('side'))return false
                a.click()
                return range.value==='100' && frame.querySelector('.cut').hidden
            }"""),current
            if i<35:
                p.locator('.next a').last.click()
                p.locator('[data-plate="'+current+'"]').wait_for(state='detached')
        assert seen=={x['id'] for x in catalog if x['section']=='composition'}
        click('.next a')
        p.locator('.gallery').wait_for()
        assert p.locator('.gallery a').count()==36
        width()
        visit('')
        p.locator('#dist').press('End')
        click('.intro a')
        study=p.frame_locator('iframe') if local else p
        study.locator('#launch').click()
        assert '12 m' in study.locator('#metres').inner_text()
        study.locator('#gpu').click()
        study.locator('#model canvas').wait_for(state='visible')
        study.locator('#quit').click()
        study.locator('nav a').nth(1).click()
        p.locator('#list a').first.wait_for()
        width()
        click('#more')
        assert p.locator('#list a').count()==40
        p.locator('#list a').nth(28).click()
        p.locator('#pin').wait_for()
        p.go_back()
        p.locator('#list a').nth(28).wait_for()
        assert p.locator('#list a').count()==40
        q=p.locator('input[type=search]')
        q.fill('Ｃ－００１')
        assert p.locator('#list a').first.get_attribute('href')=='/entry/C-001/'
        click('#list a');click('#pin')
        assert 'この端末' in p.inner_text('#notice')
        click('nav a')
        q.fill('疾走感')
        assert p.locator('#suggest a').count()==6
        assert p.locator('#suggest .tryWork').get_attribute('href')=='/exhibition/pose/'
        click('#suggest a:last-child')
        p.wait_for_function("document.querySelector('#prompt')?.value.includes('C-005')",timeout=3000)
        assert p.input_value('#p')=='P-014' and p.input_value('#a')=='A-015'
        p.go_back()
        p.locator('#list a').first.wait_for()
        click('#list a');click('#pin')
        click('nav a:last-child')
        p.locator('.savedRow button').nth(0).click()
        p.locator('.savedRow button').nth(1).click()
        assert p.locator('.compare a').count()==2
        visit('find/?q=c-015')
        assert p.locator('#list a').first.get_attribute('href')=='/entry/C-004/'
        q.fill('zzzzzzz00000')
        assert '0 件' in p.inner_text('#total')
        q.fill('')
        p.select_option('#state','draft')
        assert '264 件' in p.inner_text('#total')
        visit('entry/tool-color-contrast/')
        for ident,val in [('fg','#000000'),('bg','#ffffff'),('fg','#ffffff')]:
            p.locator('#'+ident).evaluate("(el,v)=>{el.value=v; el.dispatchEvent(new Event('input'))}",val)
            if ident=='bg':assert '21.00' in p.inner_text('#ratio')
        assert '1.00' in p.inner_text('#ratio')
        width()
        visit('entry/tool-japanese-typography/')
        p.fill('#copyText','海と船abc')
        p.locator('#size').press('End')
        assert '36px' in p.input_value('#typeCSS') and p.inner_text('#galley p')=='海と船abc'
        width()
        visit('make/?c=C-001')
        p.locator('#a').select_option('A-008')
        p.locator('#p').select_option('P-001')
        p.fill('#subject','旅人')
        p.fill('#setting','港')
        p.select_option('#mode','stillEn')
        p.wait_for_function("document.querySelector('#prompt').value.includes('rule of thirds')",timeout=3000)
        p.select_option('#a','A-005')
        assert 'A-002' in p.inner_text('#advice')
        width()
        click('#resetAll')
        assert not p.input_value('#prompt')
        for w,h in [(360,740),(390,844),(430,932),(768,1024),(1440,900)]:
            p.set_viewport_size(dict(width=w,height=h))
            visit('')
            p.wait_for_selector('#first')
            p.locator('#dist').fill("8.7")
            bird=p.locator('.start .studies a').nth(1)
            bird.scroll_into_view_if_needed()
            y=p.evaluate('scrollY')
            bird.tap()
            p.wait_for_selector('[data-plate="C-025"]')
            p.go_back()
            p.wait_for_selector('#first')
            p.wait_for_function('document.querySelector("#dist").value==="8.7"')
            p.wait_for_function('y=>Math.abs(scrollY-y)<4',arg=y)
            p.locator('.intro a').tap()
            study=p.frame_locator('iframe') if local else p
            study.locator('#only').wait_for()
            assert "8.7 m" in study.locator('#measures').inner_text()
            for value in ['40°','20.63°']:
                study.locator('#only').tap()
                assert value in study.locator('#measures').inner_text()
            study.locator('#marks').evaluate('e=>e.scrollIntoView({block:"center"})')
            study.locator('#marks').tap()
            box=study.locator('#frame').bounding_box()
            assert box['y']>=-1 and box['y']+box['height']<=h+1,(w,box)
            study.locator('#tab0').tap()
            assert study.locator('.distance').count()==2
            for title in ['堤防の一本松','夜の乗船券','最終便','渡し場']:
                study.locator('#next').tap()
                study.locator('#title',has_text=title).wait_for()
                if title=='夜の乗船券':
                    study.locator('#editB').tap()
                    assert study.locator('#flight').input_value()=='AB12'
                    assert 'AB123' in study.locator('#feedback').inner_text()
                if title=='最終便':
                    before=study.locator('#editB').bounding_box()['y']
                    study.locator('#editB').tap()
                    assert abs(before-study.locator('#editB').bounding_box()['y'])<2
            study.locator('nav a').nth(1).tap()
            p.wait_for_selector('#list img')
            assert p.locator('#list img').first.evaluate('e=>e.naturalWidth>0')
            visit('')
            p.locator('.angles .studies a').first.tap()
            for id in ['A-008','A-014','A-021']:
                demo=p.locator('[data-camera="'+id+'"]')
                demo.locator('output').wait_for()
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                canvas=demo.locator('canvas')
                canvas.scroll_into_view_if_needed()
                def pixels():
                    p.wait_for_timeout(220)
                    return canvas.evaluate('c=>c.toDataURL()')
                a=pixels()
                demo.locator('.switch button').nth(1).tap()
                bshot=pixels()
                assert a!=bshot,(id,w)
                if id=='A-008':
                    demo.locator('#horizon').check()
                    assert '80%' in demo.locator('.observation').inner_text()
                    assert pixels()!=bshot
                if id=='A-021':
                    demo.locator('.fixed input').check()
                    assert '3.00 m' in demo.locator('output').inner_text()
                    assert pixels()!=bshot
                    demo.locator('.fixed input').uncheck()
                demo.locator('.switch button').last.tap()
                assert demo.evaluate('e=>e.classList.contains("beside")')
                assert pixels() not in [a,bshot] and canvas.evaluate("e=>e.width===e.height*3")
                demo.locator('#motion').press('End')
                assert not demo.evaluate('e=>e.classList.contains("beside")')
                canvas.scroll_into_view_if_needed()
                box=canvas.bounding_box()
                x,y=box['x']+.8*box['width'],box['y']+.45*box['height']
                p.mouse.move(x,y)
                p.mouse.down()
                p.mouse.move(x-.33*box['width'],y,steps=4)
                p.mouse.up()
                assert demo.locator('#motion').evaluate('e=>+e.value>0&&+e.value<+e.max')
                if id!='A-021':demo.locator('.next a').last.tap()
            print('Review scenarios and three camera lessons passed',w)
        assert not errors,errors
        print('PASS',url)
        p.close()
    b.close()
server.shutdown()
if os.getenv('OFFLINE'):httpPreview.shutdown()

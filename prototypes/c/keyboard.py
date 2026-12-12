from playwright.sync_api import sync_playwright
url='http://localhost:4173/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu'])
 for w in [360,390,430,768,1440]:
  a=b.new_page(viewport=dict(width=w,height=800))
  a.set_default_timeout(3000)
  a.goto(url)
  def tab(target):
   for i in range(60):
    if a.evaluate('(target)=>document.activeElement.matches(target)',target):
     print(w,target,i,flush=True)
     return
    a.keyboard.press('Tab')
   raise AssertionError(target)
  press=a.keyboard.press
  tab('#find');press('Enter')
  a.wait_for_selector('#list a')
  tab('input[type=search]')
  a.keyboard.insert_text('C-001')
  tab('#list a');press('Enter')
  a.wait_for_selector('#pos')
  tab('#modes button:last-of-type');press('Enter')
  tab('#divider input');press('Home');assert a.input_value('#divider input')=='0'
  tab('#pos');press('Home')
  assert '0%' in a.inner_text('#result')
  tab('#end button');press('Enter')
  press('Escape')
  assert a.evaluate("document.activeElement.matches('#end button')")
  a.close()
 a=b.new_page()
 a.set_default_timeout(3000)
 a.add_init_script("Object.defineProperty(window,'indexedDB',{get(){throw Error('blocked')}})")
 a.goto(url)
 a.get_by_text('B を保存',exact=True).click()
 a.wait_for_selector('text=保存領域を使えません')
 a.keyboard.press('Escape')
 a.get_by_text('共有内容を確認',exact=True).click()
 fragment=a.input_value('article textarea')
 a.keyboard.press('Escape')
 a.goto(url+'#harbor/1/6/40')
 a.wait_for_function("document.querySelector('#d').value==='6'")
 a.goto(url+fragment)
 a.wait_for_function("document.querySelector('#d').value==='12'")
 a.goto(url+'#harbor/9/6/40')
 a.wait_for_selector('text=復元を保留')
 assert a.input_value('#d')=='12'
 print('storage denial / share / version OK')

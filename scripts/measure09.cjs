const fs=require('node:fs'),{chromium}=require('playwright')
;(async()=>{
const [phase='before',host='http://localhost:8010']=process.argv.slice(2),dir='docs/phase-09/'+phase
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
const film=process.env.FILM
const p=await b.newPage({recordVideo:film?{dir:"/tmp/films",size:{width:390,height:844}}:undefined,viewport:{width:390,height:844},permissions:['clipboard-read','clipboard-write'],hasTouch:true,reducedMotion:'reduce'})
await p.addInitScript(()=>{
 let y=new WeakMap()
 window.distance=0
 addEventListener("scroll",e=>{
  const el=e.target===document?document.scrollingElement:e.target
  window.distance+=Math.abs(el.scrollTop-(y.get(el)||0))
  y.set(el,el.scrollTop)
 },true)
})
p.setDefaultTimeout(12000)
p.on('dialog',d=>d.accept())
const shot=name=>p.screenshot({path:dir+'/'+name+'.png'})
const results=process.env.RESUME?JSON.parse(fs.readFileSync(dir+'/steps.json')).slice(0,1):[]
async function go(path='/make/'){
 await p.goto(host+path)
 await p.evaluate(()=>localStorage.clear())
 await p.reload()
 await p.waitForTimeout(450)
}
async function task(name,...actions){
 const rows=[]
 const queue=actions.map(x=>x.startsWith('[data-direction')?[x]:x.split('='))
 while(queue.length){
 const [s,v]=queue.shift()
 const l=p.locator(s).first()
 if(phase!=="before"&&!await l.isVisible()&&!s.startsWith('[data-jump')){
 const tab=s.startsWith('[data-plan')?'studioPlans':
 ({'#p':'pressFrame','#c':'pressFrame','#a':'pressFrame','#space':'pressFrame',
 '#light':'pressLight','#palette':'pressLight','#view':'pressMotion','#movement':'pressMotion',
 '#mode':'pressOutput','#pressCopy':'pressOutput'})[s]
 if(tab&&rows.at(-1)?.s!=='[data-jump='+tab+']'){
 queue.unshift(['[data-jump='+tab+']'],[s,v])
 continue
 }
 }
 await l.waitFor()
 await p.evaluate(()=>window.distance=0)
 await l.evaluate(el=>{
  const r=el.getBoundingClientRect(), old=scrollY
  if(r.top<0||r.bottom>innerHeight)el.scrollIntoView({block:'center',behavior:'instant'})
 
 })
 if(film)await p.waitForTimeout(900)
 const dl=s==='#pressPNG'&&p.waitForEvent('download')
 const start=Date.now()
 if(s==='#axis-2')await l.press('End')
 else if(v===undefined)await l.tap()
 else if(s==='#space')await l.press('ArrowRight')
 else if(s==='[data-plan-name]')await l.fill(v)
 else await l.selectOption(v)
 if(s==="#studio"||s==="#merge")await p.waitForURL("**/make/**")
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 const elapsed=Date.now()-start
 if(dl)console.log('png',fs.statSync(await (await dl).path()).size)
 if(s==='#pressCopy')console.log('copy',await p.evaluate(async()=> (await navigator.clipboard.readText()).slice(0,60)))
 await p.waitForTimeout(film?950:250)
 const delta=await p.evaluate(()=>window.distance)
 const pct=await p.evaluate(()=>{
 const r=document.querySelector('#pressCanvas')?.getBoundingClientRect()
 return r?Math.round(Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))*r.width/innerWidth/innerHeight*100):0
 })
 rows.push({s,v,delta,elapsed,pct})
 }
 console.log(name,rows.length,rows.reduce((n,r)=>n+r.delta,0),rows.map(r=>r.pct))
 results.push({name,rows})
 if(film)return
 await shot(name)
 fs.writeFileSync(dir+'/steps.json',JSON.stringify(results,null,1))
}
if(film){
 await p.goto(host+(film==='transfer'?'/prints/':'/make/'))
 await p.waitForTimeout(1300)
 if(film==='transfer')await task('transfer','#axis-2','#studio')
 else await task('production','[data-direction="4"]','#c=C-002','#light=side','#pressPNG')
 await p.waitForTimeout(1000)
 await p.close()
 require('child_process').execFileSync('ffmpeg',['-loglevel','error','-y','-i',await p.video().path(),'-c:v','libx264','-threads','2','-preset','ultrafast','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/'+film+'.mp4'])
 await b.close()
 return
}
await go()
await shot('entry')
await p.setViewportSize({width:1440,height:1000});await p.waitForTimeout(350);await shot('desktop')
await p.setViewportSize({width:390,height:844})
const speed='[data-direction="4"]'
const save=['[data-plan-name]=旅','[data-plan-save]','[data-plan-open][aria-label]','#p=P-007']
if(!process.env.RESUME)await task('flow',speed,'#scene=city','#c=C-002','#a=A-002','#p=P-003','#light=side','#palette=moss','#pressFreeze','#space=1','#pressFreeze','#mode=stillEn','#pressCopy','#pressPNG',...save)
await go('/prints/')
await task('transfer',phase!=="before"?'#merge':'#studio')
await go()
await task('speed',speed,'#c=C-002')
await task('pose','#scene=city','#p=P-003')
await task('camera','#scene=camera','#palette=moss','#light=side')
await task('cape','#scene=cape','#a=A-002','#space=1')
await task('compare','#pressFreeze','#space=1','#pressFreeze')
await task('english','#mode=stillEn','#pressCopy')
await task('png','#pressPNG')
await task('save',...save.slice(0,3),'#space=1')
await task('video','#view=video','#movement=push','#view=image')
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})

const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium'}),p=await b.newPage({viewport:{width:390,height:844}});
for(const v of ['base','A','B','C']){
 await p.goto('http://localhost:8010/make/');await p.waitForTimeout(400);
 if(v!='base'){
 await p.addStyleTag({content:`
.press-caption,.press-library,.press-title p{display:none}
.press-grid{display:flex;flex-direction:column;gap:0}.press-left{display:contents}.press-stage,.press-right{width:100%}
${v=='A'?'':'.press-jump{position:fixed;bottom:0;left:0;width:100%;background:#fff9ea;z-index:10;justify-content:space-around}.press-right{padding-bottom:65px}'}
${v=='C'?'.press-stage{position:static}.press-art{width:100%;transform:scale(1.14);margin:50px 0}.press-right{position:fixed;bottom:48px;left:0;padding:14px;background:var(--paper);max-height:29vh;overflow:auto;border-top:1px solid}':''}`})
 await p.locator('[data-direction="4"]').click()
 }
 await p.screenshot({path:'docs/phase-09/'+v+'.png'})
}await b.close()})()

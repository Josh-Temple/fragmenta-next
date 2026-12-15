// Browser check for the release candidate or a deployed origin, with an empty profile.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium"});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:"reduce"});
  const base=process.argv[2]||"http://localhost:8011";
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(new URL(r.url()).protocol.startsWith("http")&&(!r.url().startsWith(base+"/")||r.url().includes("TestPrivate")||r.method()!=="GET"))errors.push(r.method()+" "+new URL(r.url()).pathname)});
  page.setDefaultTimeout(18000);
  const tap=s=>page.locator(s).first().tap();
  await page.goto(base+"/prints/");
  await page.locator("#axis-2").press("End");
  await tap("#studio");
  await page.waitForSelector("#maker[data-ready=true]");
  assert.equal(await page.inputValue("#p"),"P-001");
  await tap("#pressInitial");
  await page.locator("#pressWipe").press("End");
  assert.equal(await page.isVisible(".press-labels b:last-child"),false);
  await tap("[data-direction='4']");
  assert.equal(await page.inputValue("#pressWipe"),"50");
  await tap("#pressInitial");
  await tap("[data-jump=pressOutput]");
  await tap("#pressOutput summary");
  await page.fill("#subject","TestPrivate");
  assert.ok((await page.inputValue("#prompt")).includes("TestPrivate"));
  const shot=page.waitForEvent("download");
  await tap("#pressPNG");
  assert.equal(await (await shot).failure(),null);
  await tap("[data-jump=studioPlans]");
  await tap("[data-plan-save]");
  const status=page.locator("[data-plan-status]");
  await status.waitFor();
  assert.match(await status.innerText(),/保存しました/);
  const rect=await status.boundingBox();
  assert.ok(rect.y+rect.height<=845);
  await tap("[data-plan-share]");
  assert.ok(!(await page.inputValue("[data-plan-url]")).includes("TestPrivate"));
  assert.deepEqual(errors,[]);
  console.log(base,"PASS");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

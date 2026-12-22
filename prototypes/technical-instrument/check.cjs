const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||'playwright-core');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--no-proxy-server"],executablePath:'C:/Users/HP/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe'});
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 fs.mkdirSync('screenshots',{recursive:true});
 await page.goto(process.env.TEST_URL||require('node:url').pathToFileURL(require('node:path').resolve('dist/index.html')).href);await page.waitForTimeout(800);
 await page.screenshot({path:'screenshots/overview-desktop.png'});
 await page.locator('#next').click();await page.waitForTimeout(800);
 await page.locator('#next').click();await page.waitForTimeout(1000);
 await page.screenshot({path:'screenshots/astra-desktop.png'});
 await page.locator('#next').click();await page.waitForTimeout(800);
 await page.screenshot({path:'screenshots/dossier-desktop.png'});
 if(!await page.locator('#dossier').isVisible())throw Error('Dossier absent');
 const desktop=await page.locator('#dossier').boundingBox();if(desktop.y+desktop.height>900)throw Error('Dossier clipped');
 await page.locator('#dossier .return').click();await page.waitForTimeout(800);
 if(await page.locator('#optics').getAttribute('data-settled')!=='overview')throw Error('Return failed');
 await page.locator('#next').click();await page.waitForTimeout(100);await page.locator('nav [data-go=overview]').click();await page.waitForTimeout(800);
 if(await page.locator('#optics').getAttribute('viewBox')!=='0 0 1500 760')throw Error('Interrupted camera failed');
 await page.locator('#motion').click();await page.locator('#next').click();
 if(await page.locator('#optics').getAttribute('data-settled')!=='generation')throw Error('Still camera failed');
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('nav [data-go=astra]').click();
 if(await page.locator('#optics').getAttribute('data-settled')!=='astra')throw Error('Reduced motion failed');
 if(await page.locator('.signal').count())throw Error('Reduced signal remains');
 await page.setViewportSize({width:390,height:844});await page.locator('nav [data-go=overview]').click();
 await page.screenshot({path:'screenshots/overview-mobile.png',fullPage:true});
 await page.locator('#next').click();await page.locator('#next').click();await page.locator('#next').click();
 await page.screenshot({path:'screenshots/dossier-mobile.png',fullPage:true});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(overflow)throw Error('Horizontal overflow');
 await page.keyboard.press('Escape');if(await page.locator('#dossier').isVisible())throw Error('Escape failed');
 if(errors.length)throw Error(errors.join('\n'));
 console.log('PASS: desktop/mobile, journey, return, interrupt, manual still, system reduced motion, Escape, horizontal overflow, console.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});



const {chromium}=require('playwright');
const path=require('path');(async()=>{
const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:2,viewport:{width:1600,height:1000}});
await p.goto('file://'+path.resolve('screens.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const ids=await p.$$eval('#root > div',d=>d.map(x=>x.id));
for(const id of ids){await p.locator('[id="'+id+'"] > .scr').first().screenshot({path:`../assets/screens/${id}.png`});}
console.log(ids.join(' '));await b.close();})();

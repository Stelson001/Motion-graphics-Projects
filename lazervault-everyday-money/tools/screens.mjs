// Builds the film's phone screens from the approved kit screens. Real-looking personal data is replaced with dummy data.
// usage: node tools/screens.mjs <kit folder>
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path';
const require=createRequire(import.meta.url); const {chromium}=require('playwright');
const kit=process.argv[2]; const P=kit+'/2_provisional_screens_approved/', A=kit+'/1_app_screenshots/';
const b64=f=>`data:image/${f.endsWith('png')?'png':'jpeg'};base64,`+fs.readFileSync(f).toString('base64');
const font=(p,w)=>`@font-face{font-family:${p};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${p.toLowerCase()}/files/${p.toLowerCase()}-latin-${w}-normal.woff2`).toString('base64')})}@font-face{font-family:${p}X;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${p.toLowerCase()}/files/${p.toLowerCase()}-latin-ext-${w}-normal.woff2`).toString('base64')})}`;
const svg=c=>'data:image/svg+xml;base64,'+Buffer.from(fs.readFileSync(`node_modules/cryptocurrency-icons/svg/color/${c}.svg`,'utf8').replace('<svg ','<svg width="256" height="256" ').replace('width="32" height="32"','')).toString('base64');
const W='#f5f5f7',G='#9b9b9f';
const R=(x,y,t,o={})=>({x,y,t,al:'right',f:'600 21px Inter',c:W,...o});
const jobs={
 airtime:{src:P+'b1_airtime_crypto.png',ops:[{r:[198,258,174,42]},{x:201,y:278,t:'08030000000',f:'400 23.5px Inter',c:W,ls:.6},{r:[500,740,160,32]},R(655,756,'08030000000')]},
 data:{src:P+'b2_data_crypto.png',ops:[{r:[196,272,180,42]},{x:201,y:293,t:'08030000000',f:'400 23.5px Inter',c:W,ls:.6},{r:[500,669,160,32]},R(655,685,'08030000000')]},
 electricity:{src:P+'b3_electricity_crypto.png',ops:[{r:[90,186,220,18]},{x:92,y:190,t:'ADAEZE OKAFOR',f:'600 20px Inter',c:W,clip:[0,186,720,40]},{r:[190,624,200,42]},{x:194,y:645,t:'08030000000',f:'400 23.5px Inter',c:W,ls:.6},{r:[470,757,196,32]},R(662,773,'ADAEZE OKAFOR'),{r:[400,850,266,32]},R(662,866,'45000000000 · postpaid'),
   {copyRow:[0,1330,1540,1300]},{x:76,y:1357,t:'Pay with',f:'400 21px Inter',c:W},{pill:[168,1343,138,28],bg:'#261a4d',t:'Crypto available',f:'600 14.5px Inter',c:'#a78bfa'},{wallet:[30,1345]},{pill:[540,1334,146,54],bg:'#1b1033',bd:'#4a2a8a',t:'USDT  ⌄',f:'600 20px Inter',c:W,ic:'usdt'},{btn:[34,1424,652,92],t:'Pay ₦1,000'}]},
 home:{src:P+'naira_home_patched_Adaeze.png',ops:[{r:[78,288,240,62]},{x:85,y:317,t:'₦45.60',f:'500 42px Roboto',c:'#fff'}]},
 // One wallet all through the film: 350 USDT, then every payment and swap takes its cost off (350 - 33.2226 transfer - 2.2758 bills = 314.5016 before the swap; - 100 swap - 2.99 cafe = 211.5116 USDT + 0.002125 BTC at the end).
 crypto:{src:P+'c1_crypto_home_funded.png',ops:[{r:[56,274,300,62]},{x:62,y:303,t:'₦526,750.00',f:'500 42px Roboto',c:'#fff'},{r:[92,428,30,32]},{x:95,y:444,t:'1',f:'600 21px Inter',c:W}]},
 cryptoend:{src:P+'c1_crypto_home_funded.png',ops:[{r:[56,274,300,62]},{x:62,y:303,t:'₦468,805.18',f:'500 42px Roboto',c:'#fff'},{r:[92,428,30,32]},{x:95,y:444,t:'2',f:'600 21px Inter',c:W}]},
 cryptomid:{src:P+'c1_crypto_home_funded.png',ops:[{r:[56,274,300,62]},{x:62,y:303,t:'₦473,324.91',f:'500 42px Roboto',c:'#fff'},{r:[92,428,30,32]},{x:95,y:444,t:'1',f:'600 21px Inter',c:W}]},
 amount:{src:P+'t1_transfer_amount.png',ops:[{r:[600,770,92,28]},R(685,783,'₦45.60',{f:'500 17px Roboto',c:'#4b5563'})]},
 review:{src:P+'t3_review.png',ops:[]},
 pin:{src:P+'t4_pin.png',ops:[]},
 success:{src:P+'t5_transfer_success.png',ops:[]},
 cafe:{src:P+'t5_transfer_success.png',ops:[{r:[190,362,340,76]},{x:360,y:400,t:'₦4,500.00',al:'center',f:'700 57px Roboto',c:W},{r:[180,436,360,36]},{x:360,y:454,t:'Sent to Palmview Café · Opay •••• 7730',al:'center',f:'400 19.5px Roboto',c:G},
   {r:[218,498,320,34]},{x:220,y:514,t:'−2.9900 USDT  →  ₦4,500.00 delivered',f:'400 18.5px Roboto',c:'#cdbcff'},
   {r:[540,636,126,32]},R(658,653,'₦4,500.00',{f:'500 19px Roboto'}),{r:[530,728,136,32]},R(658,745,'2.9900 USDT',{f:'500 19px Roboto'}),{r:[500,866,166,32]},R(658,883,'PALMVIEW CAFÉ',{f:'500 19px Roboto'}),{r:[480,912,186,32]},R(658,929,'TRF-1798251-c93e2',{f:'500 19px Roboto'})]},
 swap:{src:A+'LV142.jpg',ops:[{r:[0,8,720,60]},{lighten:P+'b1_airtime_crypto.png',h:66},
   {r:[470,306,156,46]},{pill:[466,310,158,38],bg:'#1d1038',t:'Max: 314.50',f:'600 15.5px Inter',c:'#a78bfa'},
   {r:[90,362,330,84]},{ic:'usdt',at:[98,370,68]},{x:188,y:404,t:'USDT',f:'600 27px Inter',c:W},{x:274,y:400,t:'⌄',f:'600 24px Inter',c:'#a78bfa'},R(622,404,'100.00',{f:'600 34px Inter'}),
   {r:[90,678,330,84]},{ic:'btc',at:[98,686,68]},{x:188,y:720,t:'BTC',f:'600 27px Inter',c:W},{x:252,y:716,t:'⌄',f:'600 24px Inter',c:'#a78bfa'},R(622,720,'≈ 0.002125',{f:'600 34px Inter'}),
   {r:[500,1186,166,42]},R(660,1206,'₦45.60',{f:'600 22px Inter'})]},
 swapend:{src:A+'LV142.jpg',ops:[{r:[0,8,720,60]},{lighten:P+'b1_airtime_crypto.png',h:66},
   {r:[470,306,156,46]},{pill:[466,310,158,38],bg:'#1d1038',t:'Max: 211.51',f:'600 15.5px Inter',c:'#a78bfa'},
   {r:[90,362,330,84]},{ic:'usdt',at:[98,370,68]},{x:188,y:404,t:'USDT',f:'600 27px Inter',c:W},{x:274,y:400,t:'⌄',f:'600 24px Inter',c:'#a78bfa'},R(622,404,'100.00',{f:'600 34px Inter'}),
   {r:[90,678,330,84]},{ic:'btc',at:[98,686,68]},{x:188,y:720,t:'BTC',f:'600 27px Inter',c:W},{x:252,y:716,t:'⌄',f:'600 24px Inter',c:'#a78bfa'},R(622,720,'≈ 0.002125',{f:'600 34px Inter'}),
   {r:[500,1186,166,42]},R(660,1206,'₦45.60',{f:'600 22px Inter'})]},
 alert:{src:null,ops:[]},
};
const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:720,height:1612}});
await pg.setContent(`<style>${['400','600','700'].map(w=>font('Inter',w)).join('')}${['400','500','700'].map(w=>font('Roboto',w)).join('')}body{margin:0}canvas{display:block}</style><canvas width=720 height=1612></canvas>`);
for(const [name,j] of Object.entries(jobs)){
  const imgs={src:j.src?b64(j.src):null,usdt:svg('usdt'),btc:svg('btc')}; for(const o of j.ops) if(o.lighten) o.lighten=b64(o.lighten);
  await pg.evaluate(async({name,ops,imgs})=>{
    for(const f of ['Inter','Roboto']) for(const w of [400,500,600,700]) for(const s of ['','X']) await document.fonts.load(`${w} 20px ${f}${s}`,'₦a').catch(()=>{});
    const c=document.querySelector('canvas'),x=c.getContext('2d',{willReadFrequently:true}); const L=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
    const im={}; for(const k in imgs) if(imgs[k]) im[k]=await L(imgs[k]);
    x.globalCompositeOperation='source-over'; const F=f=>f.replace(/(Inter|Roboto)/,'$1, $1X, sans-serif'); const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
    const T=o=>{x.font=F(o.f);x.fillStyle=o.c;x.textAlign=o.al||'left';x.textBaseline='middle';x.letterSpacing=(o.ls||0)+'px';x.fillText(o.t,o.x,o.y+1);x.letterSpacing='0px'};
    const icon=(k,a,b,s)=>x.drawImage(im[k],a,b,s,s);
    if(im.src) x.drawImage(im.src,0,0,720,1612);
    for(const o of ops){
      if(o.r){const [a,b,w,h]=o.r;const l=x.getImageData(Math.max(0,a-1),b,1,h).data,r=x.getImageData(Math.min(719,a+w),b,1,h).data,d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)for(let k=0;k<4;k++)d.data[(j*w+i)*4+k]=k==3?255:l[j*4+k]*(1-i/w)+r[j*4+k]*i/w;x.putImageData(d,a,b)}
      if(o.copyRow){const [,y0,y1,from]=o.copyRow;for(let y=y0;y<y1;y++)x.drawImage(c,0,from,720,1,0,y,720,1)}
      if(o.lighten){const i=await L(o.lighten);x.globalCompositeOperation='lighten';x.drawImage(i,0,0,720,o.h,0,0,720,o.h);x.globalCompositeOperation='source-over'}
      if(o.pill){const [a,b,w,h]=o.pill;rr(a,b,w,h,h/2);x.fillStyle=o.bg;x.fill();if(o.bd){x.strokeStyle=o.bd;x.lineWidth=1.5;x.stroke()}if(o.ic){icon(o.ic,a+12,b+(h-32)/2,32);T({...o,x:a+54,y:b+h/2})}else T({...o,al:'center',x:a+w/2,y:b+h/2})}
      if(o.btn){const [a,b,w,h]=o.btn;rr(a,b,w,h,24);x.fillStyle='#4E03D0';x.fill();T({t:o.t,x:a+w/2,y:b+h/2,al:'center',f:'700 26px Roboto',c:'#fff'})}
      if(o.wallet){const [a,b]=o.wallet;x.strokeStyle='#a78bfa';x.lineWidth=2.4;rr(a+2,b+2,21,20,3);x.stroke();rr(a+13,b+8,12,9,2);x.fillStyle='#0d0d26';x.fill();x.stroke()}
      if(o.at)icon(o.ic,...o.at);
      if(o.t&&!o.pill&&!o.btn){if(o.clip){x.save();x.beginPath();x.rect(...o.clip);x.clip();T(o);x.restore()}else T(o)}
    }
    if(name==='alert'){ // recipient's lock screen, generic bank alert (provisional)
      let g=x.createLinearGradient(0,0,500,1612);g.addColorStop(0,'#0c1d2c');g.addColorStop(.5,'#12394a');g.addColorStop(1,'#0a141f');x.fillStyle=g;x.fillRect(0,0,720,1612);
      for(const [a,b,r,co] of [[600,300,520,'rgba(46,150,160,.55)'],[80,1250,560,'rgba(240,150,70,.32)']]){g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,co);g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(0,0,720,1612)}
      T({t:'Tuesday 22 December',x:360,y:210,al:'center',f:'500 32px Roboto',c:'#eaf4f6'});T({t:'9:41',x:360,y:330,al:'center',f:'500 176px Roboto',c:'#fff'});
      rr(34,560,652,236,44);x.fillStyle='rgba(250,252,255,.95)';x.fill();rr(66,596,92,92,26);x.fillStyle='#10B981';x.fill();x.strokeStyle='#fff';x.lineWidth=9;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(92,643);x.lineTo(107,658);x.lineTo(134,626);x.stroke();
      T({t:'Credit alert',x:182,y:620,f:'500 28px Roboto',c:'#4b5563'});T({t:'now',x:654,y:620,al:'right',f:'400 25px Roboto',c:'#8b93a1'});T({t:'+₦50,000.00',x:182,y:680,f:'700 56px Roboto',c:'#0B0B0F'});T({t:'From Adaeze Okafor',x:182,y:746,f:'400 28px Roboto',c:'#4b5563'});
      rr(300,1572,120,8,4);x.fillStyle='rgba(255,255,255,.7)';x.fill();
    }
  },{name,ops:j.ops,imgs});
  fs.writeFileSync(`public/ui/${name}.png`,await pg.locator('canvas').screenshot());
}
await b.close();

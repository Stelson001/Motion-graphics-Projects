import fs from 'fs';
const I='node_modules/lucide-static/icons/', F='node_modules/flag-icons/flags/4x3/';
const icons=['arrow-down-left','arrow-left-right','arrow-left','arrow-up-right','bell','bitcoin','bookmark','bot','calendar-clock','chart-column','check','chevron-down','chevron-right','circle-check','download','eye','file-text','gift','hash','history','hourglass','info','landmark','layout-grid','lock','message-square','mic','plus','minus','qr-code','receipt','repeat','scan-line','search','send','settings','share-2','smartphone','split','sprout','ticket','triangle-alert','user','users','wallet','wifi','x','sparkles','globe','signal','battery-full','scan-text','list-filter','scan-search'];
const out={icons:{},flags:{}};
for(const n of icons){ if(fs.existsSync(I+n+'.svg')) out.icons[n]=fs.readFileSync(I+n+'.svg','utf8').replace(/<!--.*?-->/gs,'').replace(/class="[^"]*"/,''); else console.log('missing',n);}
for(const f of ['ng','us','gb','gh','ke','za']) out.flags[f]='data:image/svg+xml;base64,'+fs.readFileSync(F+f+'.svg').toString('base64');
const logo='data:image/png;base64,'+fs.readFileSync('../assets/brand/logo-ribbon-3d.png').toString('base64');
fs.writeFileSync('assets.js','window.A='+JSON.stringify(out)+';window.A.logo='+JSON.stringify(logo)+';');

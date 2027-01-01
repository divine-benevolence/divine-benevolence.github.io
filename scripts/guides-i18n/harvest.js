/* Opens every page of every built guide and writes down each block of text that assets/js/i18n.js looks up, those
   of the labs included: it opens the walkthroughs, scrolls, and works the controls.

     WORK=work node harvest.js <i> <n> [part of a path]     worker i of n; about 15 minutes with eight of them

   Before it: build the guides into work/www/<guide>/ and start `node serve.js`. After it: translate.py, build.js. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const S=path.resolve(process.env.WORK||'work'),[i,n,only]=[+process.argv[2],+process.argv[3],process.argv[4]];
const pages=[];for(const r of fs.readdirSync(S+'/www')){const w=d=>{for(const f of fs.readdirSync(d)){const p=d+'/'+f;if(fs.statSync(p).isDirectory()){if(!/assets|tools|engine/.test(f))w(p);}else if(f.endsWith('.html')&&/i18n\.js/.test(fs.readFileSync(p,'utf8')))pages.push(path.relative(S+'/www',p));}};w(S+'/www/'+r);}
fs.mkdirSync(S+'/harvest',{recursive:true});const mine=pages.filter((p,k)=>k%n===i&&(!only||p.includes(only)));
if(process.env.LIST){console.log(pages.length);process.exit();}
const init=()=>{window.__got=new Map();const tag=k=>(k>25?String.fromCharCode(96+(k/26|0)):'')+String.fromCharCode(97+k%26);
 window.__i18nMiss=(t,nodes)=>{if(window.__got.has(t))return;const c={};(nodes||[]).forEach((x,k)=>{const g=tag(k);if(t.includes('<'+g+'/>')){const v=typeof x==='string'?x:x.textContent||'';c[g]=(typeof x==='string'?'':x.tagName.toLowerCase()+':')+v.replace(/\s+/g,' ').trim().slice(0,60);}});window.__got.set(t,c);};
 window.print=()=>{};window.open=()=>null;window.alert=()=>{};};
const play=async T=>{const t0=Date.now(),left=()=>T-(Date.now()-t0),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('a[href]'))e.preventDefault();},true);
 document.querySelectorAll('details').forEach(d=>{d.open=true;});await sleep(250);document.querySelectorAll('details:not([open])').forEach(d=>{d.open=true;});
 const H=document.documentElement.scrollHeight;for(let y=0;y<H&&left()>T*.55;y+=Math.max(500,H/60)){scrollTo(0,y);await sleep(45);}
 const bad=/i18n|star|cite|share|bookmark|lang/i;
 const ctl=[...document.querySelectorAll('button,input[type=range],select,[role=tab],[role=radio],input[type=checkbox],[data-tip],summary')].filter(b=>(location.pathname.split('/').filter(Boolean).length<2||b.closest('main,article'))&&!bad.test(b.className+' '+b.id)&&!b.closest('.i18n-menu'));
 const seen=new Set();for(const b of ctl){if(left()<0)break;if(!b.isConnected)continue;const k=b.tagName;
  try{if(k==='INPUT'&&b.type==='range'){for(const v of [b.min||0,b.max||100,(+b.min+ +b.max)/2]){b.value=v;b.dispatchEvent(new Event('input',{bubbles:true}));b.dispatchEvent(new Event('change',{bubbles:true}));await sleep(8);}}
   else if(k==='SELECT'){for(const o of [...b.options].slice(0,14)){b.value=o.value;b.dispatchEvent(new Event('input',{bubbles:true}));b.dispatchEvent(new Event('change',{bubbles:true}));await sleep(10);}}
   else if(k==='SUMMARY'){} else {b.click();await sleep(14);}}catch(e){}}
 // new controls that appeared
 for(const b of document.querySelectorAll('main button,article button')){if(left()<0)break;if(!ctl.includes(b)&&!bad.test(b.className+b.id)){try{b.click();}catch(e){}await sleep(10);}}
 await sleep(200);};
(async()=>{const br=await chromium.launch({args:['--use-gl=swiftshader','--mute-audio']});let done=0;
 for(const p of mine){const out=S+'/harvest/'+p.replace(/\.html$/,'').replace(/\//g,'__')+'.json';if(fs.existsSync(out)&&!process.env.AGAIN)continue;
  const cx=await br.newContext({viewport:{width:1280,height:900},locale:'en-US'});await cx.route(u=>u.hostname!=='localhost',r=>r.abort());
  const pg=await cx.newPage();pg.on('dialog',d=>d.dismiss().catch(()=>{}));await pg.addInitScript(init);
  let all=new Map();const grab=async()=>{try{const g=await pg.evaluate(()=>[...window.__got]);for(const [k,v] of g)if(!all.has(k))all.set(k,v);}catch(e){}};
  try{await pg.goto('http://localhost:8100/'+p.replace(/index\.html$/,''),{waitUntil:'load',timeout:20000});await pg.waitForTimeout(p.startsWith('components')?800:200);await grab();
   const T=+process.env.T||14000;await Promise.race([pg.evaluate(play,T),new Promise(r=>setTimeout(r,T+8000))]);await grab();}catch(e){console.log('ERR',p,String(e).slice(0,140));await grab();}
  fs.writeFileSync(out,JSON.stringify([...all]));await cx.close().catch(()=>{});if(++done%20===0)console.log(i,done+'/'+mine.length);}
 await br.close();console.log(i,'finished',done);})();

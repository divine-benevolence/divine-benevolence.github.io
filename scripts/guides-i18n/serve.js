// static server: www/<guide>/… and the home site at /
const http=require('http'),fs=require('fs'),path=require('path');const S=path.resolve(process.env.WORK||'work')+'/www',H=path.join(__dirname,'../..');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4','.txt':'text/plain'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);const g=u.split('/')[1];let b=g&&fs.existsSync(S+'/'+g)?S:H,f=path.join(b,u);
 try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');}catch(e){if(fs.existsSync(f+'.html'))f+='.html';}
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('404');}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(+process.argv[2]||8100);

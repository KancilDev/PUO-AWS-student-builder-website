const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const host='127.0.0.1:4187';

const types={svg:'image/svg+xml',mp4:'video/mp4',glb:'model/gltf-binary',webp:'image/webp',jpg:'image/jpeg',mp3:'audio/mpeg',js:'text/javascript',css:'text/css',png:'image/png',jpeg:'image/jpeg'};
http.createServer((req,res)=>{
  function send(code,data,type='text/plain'){
    res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff'});
    res.end(data);
  }
  if(req.headers.host!==host) return send(403,'Local only');
  if(req.method!=='GET')return send(405,'');
  if(req.url==='/'||req.url==='/index.html'){
    const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
    return send(200,html,'text/html; charset=utf-8');
  }
  if(!/^\/assets\/(js|css|img|audio|story|models)\/[a-zA-Z0-9_.-]+\.(js|css|svg|png|jpeg|mp3|mp4|jpg|glb|webp)$/.test(req.url))return send(404,'');
  fs.readFile(path.join(__dirname,req.url),(err,data)=>err?send(404,''):send(200,data,types[path.extname(req.url).slice(1)]));
}).listen(4187,'127.0.0.1',()=>console.log('http://'+host));

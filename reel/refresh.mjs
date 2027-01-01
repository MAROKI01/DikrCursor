import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'msedge'})
try{
fs.mkdirSync('.output/long',{recursive:true})
const p=await b.newPage({viewport:{width:720,height:1280}})
await p.goto(pathToFileURL('reel/long.html').href)
await p.evaluate(([a,m])=>{art.innerHTML=a;mouse.innerHTML=m;draw(.5);return document.fonts.ready},['scene','ptr'].map(n=>fs.readFileSync('reel/'+n+'.svg','utf8')))
await p.evaluate(async()=>Promise.all(['dhikr','salah','ayah'].map(v=>{const i=new Image();i.src='../.output/film/en'+v+'.png';return i.decode()})));const c=await p.context().newCDPSession(p)
for(let i=0;i<1080;i++){
 if(i<201||i>399&&i<920)continue;await p.evaluate(t=>draw(t),i/24)
 const {data}=await c.send('Page.captureScreenshot',{format:'jpeg',quality:96})
 fs.writeFileSync('.output/long/'+i+'.jpg',Buffer.from(data,'base64'))
}
}finally{await b.close()}




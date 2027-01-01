import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {homedir} from 'node:os'
const b=await chromium.launch({channel:'msedge'})
const test=process.argv.includes('--test')
async function run(wide){
const name=wide?'desktop':'mobile'
const p=await b.newPage({viewport:wide?{width:1280,height:720}:{width:720,height:1280}})
p.on('pageerror',e=>console.error(e.message))
await p.goto(pathToFileURL('reel/english.html').href)
await p.evaluate(async ([a,m])=>{art.innerHTML=a;mouse.innerHTML=m;draw(1);await Promise.all(['dhikr','salah','ayah'].map(v=>{const i=new Image();i.src='../.output/film/en'+v+'.png';return i.decode()}));await document.fonts.ready},[wide?'wide':'scene','ptr'].map(n=>fs.readFileSync('reel/'+n+'.svg','utf8')))
const c=await p.context().newCDPSession(p)
const ff=test?null:spawn('.output/reeltools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe',['-loglevel','error','-y','-framerate','24','-f','image2pipe','-c:v','mjpeg','-i','pipe:0','-i',homedir()+'/Downloads/English wainqall V2.mp3','-vf','scale=iw:ih:out_range=tv,format=yuv420p','-threads','3','-c:v','libx264','-preset','fast','-crf','19','-movflags','+faststart','-c:a','aac','-b:a','128k',(process.argv.includes('--desktop')?'.output/en-':'landing/en-')+name+'.mp4'],{stdio:['pipe','ignore','inherit']})
for(let f of test?[0.88,4,6.7,8.86,10.98,13.86,17,20.6,23.7,25,26.4,30,34,39.4,40.85,42.95]:Array.from({length:1040},(_,i)=>i/24)){
 await p.evaluate(t=>draw(t),f)
 const buf=Buffer.from((await c.send('Page.captureScreenshot',{format:'jpeg',quality:95})).data,'base64')
 if(test)fs.writeFileSync('.output/eng-'+name+String(Math.round(f*100)).padStart(4,'0')+'.jpg',buf)
 else if(!ff.stdin.write(buf))await once(ff.stdin,'drain')
 if(f%10===0)console.log(name,f)
}
if(ff){ff.stdin.end();if((await once(ff,'close'))[0])throw Error(name)}
await p.close()
}
try{if(process.argv.includes('--desktop'))await run(true);else await Promise.all([run(false),run(true)])}finally{await b.close()}

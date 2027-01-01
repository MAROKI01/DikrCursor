import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {homedir} from 'node:os'
const out='.output/film',test=process.argv.includes('--test')
await build({entryPoints:['reel/film.jsx'],bundle:true,outfile:out+'/app.js',define:{'process.env.NODE_ENV':'"production"'}})
const b=await chromium.launch({channel:'msedge'})
async function render(ar,wide){
 const width=wide?1280:720,height=wide?720:1280,N=ar?741:775
 const name=(ar?'AR':'EN')+'-'+(wide?'Desktop':'Mobile')
 const p=await b.newPage({viewport:{width,height}})
 p.on('pageerror',e=>console.error(e.message))
 const html=out+'/'+name+'.html'
 fs.writeFileSync(html,'<meta charset=utf-8><style>@font-face{font-family:Inter;src:url(../landing/inter.woff2);font-weight:100 900}@font-face{font-family:Arabic;src:url(../landing/arabic.woff2);font-weight:100 900}body{margin:0}</style><main></main><script>window.config='+JSON.stringify({ar,wide,N})+'</script><script src=app.js></script>')
 await p.goto(pathToFileURL(html).href)
 await p.waitForFunction(()=>window.readyFrame===0,null,{timeout:7000})
 await p.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));await document.fonts.ready})
 const cd=await p.context().newCDPSession(p)
 const ff=test?null:spawn('.output/reeltools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','pipe:0','-i',homedir()+'/Downloads/'+(ar?'Arabic':'English')+' wainqall.mp3','-vf','scale=iw:ih:out_range=tv,format=yuv420p','-threads','3','-c:v','libx264','-preset','veryfast','-crf','15','-movflags','+faststart','-c:a','aac','-b:a','192k','.output/WaInQall-'+name+'.mp4'],{stdio:['pipe','ignore','inherit']})
 for(const f of test?[.7,2.75,4.1,6.1,10.7,13.5,18.35,23,26.56,28.62,30.55].map(v=>Math.round(v*24*(ar?.956:1))):Array.from({length:N},(_,i)=>i)){
 await p.evaluate(async i=>{window.seek(i);while(window.readyFrame!==i)await new Promise(requestAnimationFrame)},f)
 const jpg=Buffer.from((await cd.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true})).data,'base64')
 if(test)fs.writeFileSync(out+'/'+name+String(f).padStart(4,'0')+'.jpg',jpg)
 else if(!ff.stdin.write(jpg))await once(ff.stdin,'drain')
 if(f%160===0) console.log(name,f)
 }
 if(ff){ff.stdin.end();if((await once(ff,'close'))[0])throw Error(name)}
 await p.close()
}
try{if(process.argv.includes("--mobile"))await Promise.all([render(true,false),render(false,false)]);else for(const ar of [false,true])await Promise.all([render(ar,false),render(ar,true)])}finally{await b.close()}


import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const out='../.output/titles'
fs.mkdirSync(out,{recursive:true})
await build({entryPoints:['titles.jsx'],bundle:true,outfile:out+'/app.js',define:{'process.env.NODE_ENV':'"production"'}})
fs.writeFileSync(out+'/index.html','<meta charset=utf-8><style>@font-face{font-family:Inter;src:url(../landing/inter.woff2);font-weight:100 900}body{margin:0}</style><main></main><script src=app.js></script>')
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:720,height:1280}})
p.on('pageerror',e=>console.log(e.message))
await p.goto(pathToFileURL(out+'/index.html').href)
await p.waitForFunction(()=>window.readyFrame===0,null,{timeout:12000})
await p.evaluate(()=>document.fonts.ready)
for(let i=0;i<100;i++){
 await p.evaluate(i=>window.seek(i),i)
 await p.waitForFunction(i=>window.readyFrame===i,i)
 await p.screenshot({path:out+'/'+i+'.png',omitBackground:true})
}
}finally{await b.close()}


import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
// Simulate a saved profile from before countdown customization.
const src = readFileSync("src/core/model.ts", "utf8");
const data = Function(
  stripTypeScriptTypes(
    src
      .slice(
        src.indexOf("export const types"),
        src.indexOf("export function upgrade"),
      )
      .replaceAll("export ", ""),
  ) + ";return defaults",
)();
data.ready = true;
const d = resolve(".output/chrome-mv3");
const b = await chromium.launchPersistentContext("", {
  channel: process.env.TEST_CHANNEL || "msedge",
  deviceScaleFactor:2,headless: true,
  args: ["--disable-extensions-except=" + d, "--load-extension=" + d],
});
try {
  const w = b.serviceWorkers()[0] || (await b.waitForEvent("serviceworker"));

const p=await b.newPage()
p.setDefaultTimeout(6000)
p.on('pageerror',e=>console.error(e.message))
for(let lang of ['en','ar']){
 data.design.mode='light';data.ar=lang==='ar';data.extras.language=lang
 Object.assign(data.salah,{enabled:true,city:data.ar?'مكة المكرمة':'Makkah',lat:21.42,lng:39.83,zone:'Asia/Riyadh'})
 data.ayah.selection=[6094];data.ayah.translation=!data.ar
 data.dhikr.selected=[0];data.dhikr.translation=!data.ar
 await w.evaluate(prefs=>chrome.storage.local.set({prefs}),data)
 const shot=async(selector,name)=>{
 let el=p.locator(selector).first();await el.waitFor()
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(350)
 console.log(name,await el.boundingBox(),(await el.innerText()).slice(0,90))
 await el.screenshot({path:'.output/film/'+lang+name+'.png',animations:'disabled'})
 }
 await p.setViewportSize({width:420,height:600})
 await p.goto(new URL('popup.html',w.url()).href)
 await shot('.popup','salah')
 await p.locator('section > button.w-full').last().click()
 await shot('.reader','ayah')
 await p.setViewportSize({width:1360,height:860})
 await p.goto(new URL('options.html',w.url()).href)
 await p.addStyleTag({content:'.cursorStage::after,.cursorStage::before{display:none!important}' });await shot('.sample','dhikr')
}
}finally{await b.close()}


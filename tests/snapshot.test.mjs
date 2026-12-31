import {pack,unpack} from "../src/core/snapshot.ts"
import assert from "node:assert/strict"
const data=JSON.stringify({selection:Array.from({length:6236},(_,i)=>i),title:"تجربة"})
const parts=await pack(data)
assert.equal(await unpack(parts),data)
assert.ok(parts.parts>1)
assert.ok(Object.values(parts).every(v=>JSON.stringify(v).length<8000))
await assert.rejects(unpack({...parts,part1:"stale"}))
console.log("Offline snapshot round trip and mixed-copy rejection passed")

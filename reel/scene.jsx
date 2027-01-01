import React,{useLayoutEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Player} from '@remotion/player'
import {useCurrentFrame} from 'remotion'
import * as T from 'three'
function setup(canvas){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,9/16,.1,100)
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 r.setSize(720,1280)
 function place(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
 const group=(p,x,y,z)=>place(p,new T.Group(),x,y,z)
 const unit=new T.SphereGeometry(1,36,26)
 function mesh(p,g,c,x,y,z,shine=0){
 return place(p,new T.Mesh(g,c.isMaterial?c:new T.MeshPhongMaterial({color:c,shininess:35,specular:new T.Color(shine,shine,shine)})),x,y,z)}
 function ball(p,c,x,y,z,a,b,d,s){let m=mesh(p,unit,c,x,y,z,s);m.scale.set(a,b,d);return m}
 function line(p,c,w,...pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),24,w,10,false),c,0,0,0)}
 const glow=c=>new T.MeshBasicMaterial({color:c}),white=glow(0xfffcf7)
 scene.add(new T.HemisphereLight(0xfff1fe,0xffbcaa,1.32))
 function light(x,y,z,c,i){place(scene,new T.DirectionalLight(c,i),x,y,z)}
 light(-4,5,5,0xffdcbb,2.05);light(3,2,-2,0x8dbaff,3.7);light(0,-2,3,0x8ccfff,.55)
 const skin=0xad6040,hair=0x21182a,blue=0x365fc2
 const body=group(scene,0,-1.8,0),head=group(body,0,2.04,0)
 ball(body,blue,0,-.16,0,1.14,1.23,.68)
 ball(body,0x23488c,0,.64,-.32,1.08,.56,.62)
 ball(body,skin,0,.84,0,.42,.57,.42)
 const eyes=[],hands=[]
 for(const s of [-1,1]){
 ball(body,blue,s*.45,.48,.29,.69,.28,.52).rotation.z=s*.49
 line(body,0xc1d6fc,.024,[s*.29,.38,.8],[s*.32,.11,.76],[s*.31,-.19,.7])
 ball(body,0xfcb867,s*.31,-.19,.7,.035,.08,.035)
 ball(body,blue,s*1.03,-.35,.26,.4,.92,.47).rotation.z=s*.35
 const hand=group(body,s*.83,-.88,1.06);hands.push(hand)
 ball(hand,blue,s*.36,0,-.27,.46,.34,.67)
 ball(hand,skin,0,0,.08,.39,.22,.34)
 for(let j=0;j<4;j++)ball(hand,skin,s*(j*.163-.245),-.05,.32,.098,.123,.28-j*.023)
 ball(head,skin,s*1.075,-.12,0,.2,.28,.18)
 ball(head,0x843f32,s*1.125,-.12,.132,.105,.158,.05)
 const eye=group(head,s*.41,.015,.89);eye.rotation.y=s*.32
 ball(eye,0x482235,0,.01,0,.34,.36,.165)
 ball(eye,0xfff5ee,0,0,.01,.337,.35,.182)
 const iris=group(eye,0,0,.14)
 ball(iris,0x291727,0,0,0,.259,.289,.094)
 ball(iris,0x854122,0,-.009,.018,.237,.262,.093,.09)
 ball(iris,0x160f20,0,.017,.049,.198,.226,.092,.13)
 ball(iris,white,-.088,.135,.133,.055,.059,.015)
 ball(iris,white,.097,.067,.14,.024,.025,.01)
 ball(iris,white,.128,-.142,.101,.015,.017,.01)
 const brow=group(head,s*.44,.43,.824);brow.rotation.y=s*.4
 line(brow,hair,.043,[-s*.236,0,0],[0,.068,.026],[s*.23,-.015,-.02])
 eyes.push({eye,iris,brow,s})
 }
 ball(head,skin,0,0,0,1.134,1.172,.976,.024)
 ball(head,skin,0,-.256,.946,.131,.092,.114,.042)
 const mouth=group(head,0,-.553,.87)
 line(mouth,0x501e25,.026,[-.225,.035,-.03],[0,-.02,0],[.225,.035,-.03])
 const lips=ball(mouth,0x42192a,0,0,0,.195,.07,.038)
 ball(head,hair,0,.56,-.193,1.18,.84,1.02)
 for(let j=-6;j<=6;j++){
 const a=j*.249
 ball(head,hair,1.018*Math.sin(a),.74+.055*Math.cos(j*2)-.4*Math.pow(Math.abs(j/6),4),.796*Math.cos(a)-.065,.236,.412,.241,.022).rotation.z=.51
 }
 for(let j=-4;j<=4;j++)ball(head,hair,j*.218,1.129-j*j*.022,.225,.312,.262,.49,.019).rotation.z=.36
 const laptop=mesh(scene,new T.BoxGeometry(3.7,1.7,.09),0x333851,0,-3.48,1.88);laptop.rotation.x=-.22
 return t=>{
 const pulse=(a,w)=>Math.exp(-(((t-a)/w)**2))
 const work=1/(1+Math.exp((1.81-t)*12))
 body.position.y=-1.8+.025*Math.sin(t*4)
 head.rotation.x=.055+.197*work+.07*Math.sin(4*t)+.085*pulse(1.47,.22)
 head.rotation.y=-.24+.29*work+.087*Math.sin(3*t)
 head.rotation.z=.065*Math.cos(3*t)
 const blink=1-.975*Math.max(...[.63,1.79,3.67,4.78].map(a=>pulse(a,.057)))
 for(const {eye,iris,brow,s} of eyes){
 eye.scale.set(.86,.82*blink,1);iris.position.x=-s*.036+.042*Math.tanh(Math.sin(t*5)*4);iris.position.y=-.012-.012*work
 brow.position.y=.454+.07*pulse(.88,.26)-.042*work+.038*Math.sin(5*t+s)
 brow.rotation.z=s*(.12*work-.12*pulse(.7,.5))
 }
 lips.scale.y=.008+.085*Math.max(...[.19,.36,.54,.78,1.02,1.24,2.22,2.57,2.92,3.16,3.39,4.11,4.39,4.66,4.85].map(a=>pulse(a,.081)))
 hands.forEach((h,i)=>{h.position.y=-.69+.087*Math.sin(t*25+i*3);h.rotation.x=.17*Math.cos(t*25+i*3)})
 cam.position.set(.25*Math.sin(t*1.5),.16,t<1.9?7.33-t*.28:t<3.8?10.52-(t-1.9)*.35:7.08-(t-3.8)*.24)
 cam.lookAt(0,t<1.9?.03:t<3.8?-.69:-.12,0);r.render(scene,cam)
 }
}
function Shot(){
 const frame=useCurrentFrame(),t=frame/24,canvas=useRef(),render=useRef()
 useLayoutEffect(()=>{render.current??=setup(canvas.current);render.current(t);window.readyFrame=frame},[frame])
 const [words,times]=t<1.91?["I’ll do it in a minute.",[0,.32,.48,.61,.72,.85]]:t<3.84?["Just one more email.",[2.07,2.46,2.78,3.08]]:["One more meeting.",[3.97,4.23,4.53]]
 const active=times.findLastIndex(a=>a<=t)
 return <div style={{background:'radial-gradient(circle at 82% 11%,#596caa,transparent 23%),linear-gradient(#101939,#485998 45%,#e59993 64%,#252449 73%)',width:'100%',height:'100%'}}>
 <div style={{filter:'blur(3px)'}}>
 <div style={{position:'absolute',right:80,top:106,width:96,height:96,borderRadius:'50%',background:'#fff7cf',boxShadow:'0 0 62px #fff6be'}}/>
 {Array.from({length:72},(_,i)=><div key={i} style={{position:'absolute',left:i*197%720,top:i*137%620,width:5,height:5,borderRadius:8,background:'white',opacity:.55+.35*Math.sin(i+t*2)}}/>)}
 {Array.from({length:14},(_,i)=><div key={i} style={{position:'absolute',left:i*55,top:675+99*Math.cos(i*3.55),height:640,width:59,background:i%2?'#24254b':'#343760',display:'grid',gridTemplateColumns:'repeat(2,1fr)',gridAutoRows:36,padding:7}}>{Array.from({length:20},(_,j)=><div key={j} style={{width:12,height:18,background:'#ffd69a',opacity:Math.cos(i*78+j*39)}}/>)}</div>)}
 </div>
 <canvas ref={canvas} style={{position:'absolute'}}/>
 <div style={{position:'absolute',top:989,width:720,textAlign:'center',opacity:active<0?0:1}}>
 <div style={{display:'inline-block',background:'#100f1de8',border:'2px solid #fed28b9e',padding:'16px 26px',borderRadius:23,color:'white',font:'800 44px/1.23 Inter'}}>
 {words.split(' ').map((word,i)=><React.Fragment key={i}>{i===Math.ceil(times.length/2)?<br/>:i?' ':null}<span style={{display:'inline-block',color:i===active?'#ffce55':'white',transform:'scale('+(1+(i===active?.09*Math.exp(-12*(t-times[i])):0))+')'}}>{word}</span></React.Fragment>)}
 </div></div></div>
}
const player=React.createRef()
createRoot(document.querySelector('main')).render(<Player ref={player} component={Shot} durationInFrames={120} compositionWidth={720} compositionHeight={1280} fps={24}/>)
window.seek=f=>player.current.seekTo(f)


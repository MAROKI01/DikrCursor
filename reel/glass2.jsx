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
 scene.add(new T.HemisphereLight(0xfff1fe,0x996568,.96))
 function light(x,y,z,c,i){place(scene,new T.DirectionalLight(c,i),x,y,z)}
 light(-5,3,2,0xffca87,2.9);light(-2,3,-4,0xffb856,3.2);light(3,2,-2,0x7cbaff,5.2);light(0,-2,3,0x8ccfff,.55)
 function glass(base,rim){
 const mat=new T.MeshPhongMaterial({color:base,shininess:70,specular:0x2b3034})
 mat.onBeforeCompile=shader=>{
 shader.uniforms.edge={value:new T.Color(rim)}
 shader.fragmentShader='uniform vec3 edge;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 V=normalize(vViewPosition);
 float f=max(0.,1.-abs(dot(normal,V)));
 vec3 R=reflect(-V,normal);
 float strip=pow(max(0.,1.-abs(R.x+.26*R.y-.52)),26.);
 outgoingLight+=edge*(1.8*pow(f,2.4)+.17*strip+.08*pow(max(0.,1.-abs(R.y+.18)),10.));
 #include <opaque_fragment>`)
 }
 return mat
 }
 const skin=0xb77954,hair=glass(0x0d1421,0x295a76),blue=glass(0x458f80,0x76ffec),gold=glass(0xd88c28,0xffcb62)
 const screen=place(scene,new T.PointLight(0x61ffdd,3),1,-1,2.8)
 const body=group(scene,0,-1.8,0),head=group(body,0,2.04,0)
 ball(body,blue,0,-.16,0,1.14,1.23,.68)
 ball(body,blue,0,.64,-.32,1.08,.56,.62)
 ball(body,skin,0,.84,0,.39,.57,.39)
 ball(body,0xffebcd,0,-.19,.494,.46,1.04,.242)
 const pin=mesh(body,new T.OctahedronGeometry(.11),gold,.68,.02,.65);pin.scale.y=1.8
 ball(body,0x342421,.68,.03,.75,.023,.026,.02)
 const eyes=[],hands=[]
 for(const s of [-1,1]){
 const collar=mesh(body,new T.ConeGeometry(.28,.96,4),blue,s*.55,.41,.51);collar.rotation.z=2.68*s
 ball(body,blue,s*1.03,-.35,.26,.4,.92,.47).rotation.z=s*.35
 const hand=group(body,s*.83,-.88,1.06);hands.push(hand)
 ball(hand,blue,s*.36,0,-.27,.46,.34,.67)
 ball(hand,skin,0,0,.08,.39,.22,.34)
 for(let j=0;j<4;j++)ball(hand,skin,s*(j*.163-.245),-.05,.32,.098,.123,.28-j*.023)
 ball(head,skin,s*1.013,-.12,0,.2,.28,.18)
 ball(head,0x843f32,s*1.062,-.12,.132,.105,.158,.05)
 const frame=mesh(head,new T.TorusGeometry(.316,.016,10,64),gold,s*.395,.025,1.047);frame.rotation.y=s*.32
 line(head,gold,.015,[s*.708,.04,.97],[s*.954,.061,.59],[s*1.04,.03,0])
 const eye=group(head,s*.39,.006,.847);eye.rotation.y=s*.32
 ball(eye,0x482235,0,.01,0,.34,.36,.165)
 ball(eye,0xfff5ee,0,0,.01,.337,.35,.182)
 const iris=group(eye,0,0,.14)
 ball(iris,0x291727,0,0,0,.259,.289,.094)
 ball(iris,0x854122,0,-.009,.018,.237,.262,.093,.09)
 ball(iris,0x160f20,0,.017,.049,.198,.226,.092,.13)
 ball(iris,white,-.088,.135,.133,.055,.059,.015)
 ball(iris,white,.097,.067,.14,.024,.025,.01)
 ball(iris,white,.128,-.142,.101,.015,.017,.01)
 const brow=group(head,s*.413,.43,.844);brow.rotation.y=s*.4
 line(brow,0x21181b,.058,[-s*.236,0,0],[0,.068,.026],[s*.23,-.015,-.02])
 eyes.push({eye,iris,brow,s})
 }
 line(head,gold,.02,[-.084,.009,1.17],[0,.041,1.187],[.084,.009,1.17])

 // Continuous jaw, cheeks and nose with shaded stubble
 const face=new T.SphereGeometry(1,180,140),pos=face.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=Math.abs(x)
 const g=(u,v,w,h)=>Math.exp(-(((a-u)/w)**2+((y-v)/h)**2))
 const depth=z>0?.19*g(0,-.18,.114,.09)+.111*g(0,-.075,.081,.23)+.054*g(.41,-.18,.24,.15)+.132*g(0,-.51,.41,.27)+.21*g(0,-.77,.42,.21):0
 pos.setXYZ(i,x*(1.05+.23*Math.min(y,0)),y*1.24,z*.953+depth)
 const beard=T.MathUtils.smoothstep(-y+.013*Math.sin(i*43),.62-.58*a*a,.71-.58*a*a)
 const col=new T.Color(0xc58c68).lerp(new T.Color(0xb35a44),.46*g(.46,-.18,.26,.15)).multiplyScalar(1-.38*g(.39,.05,.28,.14)-.32*g(0,.49,.9,.13)).lerp(new T.Color(0x241b1c),beard*.94)
 colors.push(col.r,col.g,col.b)
 }
 face.setAttribute('color',new T.Float32BufferAttribute(colors,3));face.computeVertexNormals()
 mesh(head,face,new T.MeshPhongMaterial({vertexColors:true,specular:0x17100c}),0,0,0)
 function lock(mat,w,...points){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const tube=new T.TubeGeometry(path,48,w,18,false),v=tube.attributes.position
 for(let i=0;i<v.count;i++){
 const t=Math.floor(i/19)/48,p=path.getPointAt(t)
 const q=new T.Vector3().fromBufferAttribute(v,i).sub(p).multiplyScalar(.008+Math.sin(Math.PI*t)**.56).add(p)
 v.setXYZ(i,q.x,q.y,q.z)
 }
 tube.computeVertexNormals();mesh(head,tube,mat,0,0,0)
 }
 for(const side of [-1,1]){
 lock(0x302222,.041,[0,-.44,1.034],[side*.105,-.445,1.031],[side*.234,-.49,.962])
 ball(head,0x63362b,side*.068,-.277,1.113,.029,.013,.018)
 }
 const mouth=group(head,0,-.549,1.012)
 line(mouth,0x5a2a20,.018,[-.20,.023,-.045],[0,-.016,0],[.20,.023,-.045])
 const lips=ball(mouth,0x501f25,0,0,0,.159,.07,.022)
 ball(head,hair,0,.61,-.21,1.086,.904,1.01)
 for(const side of [-1,1]){
 for(let j=0;j<3;j++)lock(hair,.18,[side*.66,1.14,.32-j*.23],[side*1.01,.86,.32-j*.23],[side*1.037,.54,.25-j*.23],[side*.997,.05,.225-j*.23])
 }
 for(let j=0;j<5;j++){
 const z=.54-j*.22,y=.092*Math.sin(j*.89)
 lock(hair,.269,[-1.06,.55,z],[ -.78,1.16+y,z],[-.39,1.395+y,z],[.15,1.255+y,z],[.72,1.32-j*.039,z],[1.06,.68,z])
 }
 lock(hair,.217,[-1,.53,.35],[-.75,1,.65],[-.35,1.145,.81],[.2,.94,.84],[.66,1.01,.72],[.93,1.31,.32])
 lock(hair,.133,[-.92,.68,.45],[-.63,.91,.74],[-.33,.873,.93],[-.24,.635,.997],[-.052,.559,.927])
 lock(hair,.16,[.06,1.18,.59],[.55,.88,.72],[.88,.94,.55],[.997,.59,.36])
 head.scale.set(.80,.814,.815)
 const laptop=mesh(scene,new T.BoxGeometry(3.7,1.7,.09),glass(0x275564,0x98ffed),0,-3.16,1.88);laptop.rotation.x=-.22
 const edge=ball(scene,glow(0x97fff2),0,-2.33,1.69,1.86,.018,.026)
 return t=>{
 screen.intensity=3+.65*Math.cos(t*4)+3*Math.exp(-((t-3.8)**2)/.12)
 const pulse=(a,w)=>Math.exp(-(((t-a)/w)**2))
 const work=1/(1+Math.exp((1.81-t)*12))
 body.position.y=-1.8+.025*Math.sin(t*4)
 const shift=(a,w)=>.5+.5*Math.tanh((t-a)/w)
 const glance=shift(.34,.18)-shift(1.44,.23)
 head.rotation.x=.164-.14*glance+.091*pulse(1.74,.26)+.056*pulse(3.32,.24)-.094*pulse(4.18,.34)
 head.rotation.y=.33-.21*glance-.165*shift(2.51,.23)+.18*shift(3.69,.31)
 head.rotation.z=-.122+.104*glance+.058*Math.sin(2.4*t)
 head.position.y=2.035+.041*glance-.057*pulse(1.79,.33)
 body.rotation.y=.143+.04*Math.sin(t*1.7)
 const blink=1-.975*Math.max(...[.63,1.79,3.67,4.78].map(a=>pulse(a,.057)))
 for(const {eye,iris,brow,s} of eyes){
 eye.scale.set(.617,(.314+.096*glance)*blink,.65);iris.position.x=-s*.036+.042*(1-2*shift(2.32,.048)+shift(2.84,.075));iris.position.y=-.054+.067*glance
 brow.position.y=.404+.07*pulse(.88,.26)-.042*work+.038*Math.sin(5*t+s)
 brow.rotation.z=s*(.12*work-.12*pulse(.7,.5))
 }
 lips.scale.y=.008+.047*Math.max(...[.19,.36,.54,.78,1.02,1.24,2.22,2.57,2.92,3.16,3.39,4.11,4.39,4.66,4.85].map(a=>pulse(a,.081)))
 hands.forEach((h,i)=>{h.position.y=-.69+(.023+.054*work)*Math.sin(t*23+i*3+Math.sin(8*t));h.rotation.x=.17*Math.cos(t*25+i*3)})
 cam.position.set(-.51+.22*t,.18,t<1.9?8.09-t*.35:t<3.8?10.16-(t-1.9)*.54:7.85-(t-3.8)*.45)
 cam.lookAt(0,t<1.9?-.33:t<3.8?-.69:-.28,0);r.render(scene,cam)
 }
}
function Shot(){
 const frame=useCurrentFrame(),t=frame/24,canvas=useRef(),render=useRef()
 useLayoutEffect(()=>{render.current??=setup(canvas.current);render.current(t);window.readyFrame=frame},[frame])
 const [words,times]=t<1.91?["I’ll do it in a minute.",[0,.32,.48,.61,.72,.85]]:t<3.84?["Just one more email.",[2.07,2.46,2.78,3.08]]:["One more meeting.",[3.97,4.23,4.53]]
 const active=times.findLastIndex(a=>a<=t)
 return <div style={{background:'radial-gradient(circle at 82% 11%,#596caa,transparent 23%),linear-gradient(#081435,#374f90 28%,#dc8d91 43%,#252449 73%)',width:'100%',height:'100%'}}>
 <div style={{filter:'blur(3px)'}}>
 <div style={{position:'absolute',right:80,top:106,width:96,height:96,borderRadius:'50%',background:'#fff7cf',boxShadow:'0 0 62px #fff6be'}}/>
 {Array.from({length:72},(_,i)=><div key={i} style={{position:'absolute',left:i*197%720,top:i*137%620,width:5,height:5,borderRadius:8,background:'white',opacity:.55+.35*Math.sin(i+t*2)}}/>)}
 {Array.from({length:14},(_,i)=><div key={i} style={{position:'absolute',left:i*55,top:518+85*Math.cos(i*3.55),height:640,width:59,background:i%2?'#24254b':'#343760',display:'grid',gridTemplateColumns:'repeat(2,1fr)',gridAutoRows:36,padding:7}}>{Array.from({length:20},(_,j)=><div key={j} style={{width:12,height:18,background:'#ffd69a',opacity:Math.cos(i*78+j*39)}}/>)}</div>)}
 </div>
 <svg width="720" height="1280" style={{position:'absolute',filter:'blur(2px)'}}>
 <path fill="#111b30" fillRule="evenodd" d="M0 0H720V1280H0Z M40 930V350A320 320 0 0 1 680 350V930Z"/>
 <path stroke="#324060" strokeWidth="9" fill="none" d="M40 930V350A320 320 0 0 1 680 350V930M160 96V950M560 96V950M40 377H680"/>
 <path fill="#202746" d="M608 584V415L599 408L611 400V380L622 352L632 380V400L643 408L635 415V584Z"/>
 <path fill="#ffdfa0" d="M617 381H626V398H617Z"/>
 <path fill="#151a2b" stroke="#ce9451" strokeWidth="7" d="M0 223Q150 260 167 388L0 420"/>
 <ellipse fill="#ffdb91" cx="49" cy="404" rx="119" ry="19" transform="rotate(-7 49 404)"/>
 </svg>
 <div style={{position:'absolute',top:211,left:-190,width:460,height:430,background:'radial-gradient(#ffc35a99,transparent 65%)'}}/>
 <canvas ref={canvas} style={{position:'absolute'}}/>
 <div style={{position:'absolute',top:989,width:720,textAlign:'center',opacity:active<0?0:1}}>
 <div style={{display:'inline-block',background:'#100f1de8',border:'2px solid #fed28b9e',padding:'16px 26px',borderRadius:23,color:'white',font:'800 44px/1.23 Inter'}}>
 {words.split(' ').map((word,i)=><React.Fragment key={i}>{i===Math.ceil(times.length/2)?<br/>:i?' ':null}<span style={{display:'inline-block',color:i===active?'#ffce55':'white',transform:'scale('+(1+(i===active?.09*Math.exp(-12*(t-times[i])):0))+')'}}>{word}</span></React.Fragment>)}
 </div></div></div>
}
const player=React.createRef()
createRoot(document.querySelector('main')).render(<Player ref={player} component={Shot} durationInFrames={120} compositionWidth={720} compositionHeight={1280} fps={24}/>)
window.seek=f=>player.current.seekTo(f)




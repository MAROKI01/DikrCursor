import React,{useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Player} from '@remotion/player'
import {useCurrentFrame} from 'remotion'
const pos=(left,top,width,height)=>({position:'absolute',left,top,width,height})
function Shot(){
 const frame=useCurrentFrame(),t=frame/30
 useLayoutEffect(()=>{window.readyFrame=frame},[frame])
 const e=(a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*x*(10+x*(-15+6*x))}
 const later=e(1.17,1.56),mail=e(1.39,2.14),send=e(3.06,3.38),meet=e(3.29,3.92),join=e(4.49,4.94)
 const zoom=1+ .29*e(0,1.17)-.42*e(1.19,1.99)+.37*e(2.08,3.12)-.29*e(3.13,3.77)+.23*e(3.74,4.49)-.2*join
 const path=[[0,86,838],[.97,519,700],[1.25,519,700],[1.93,576,533],[2.92,221,728],[3.17,221,728],[4.32,560,692],[4.56,560,692],[5.1,552,806]]
 let x=86,y=838
 for(let i=1;i<path.length;i++){let [a,u,v]=path[i-1],[b,w,z]=path[i],p=e(a,b);x+=(w-u)*p;y+=(z-v)*p+Math.sin(Math.PI*p)*(i%4===1?-85:58)}
 const hits=[1.17,3.06,4.49],hit=hits.reduce((v,a)=>v+Math.exp(-(((t-a)/.067)**2)),0)
 const card={background:'#fffffff7',border:'1px solid white',borderRadius:32,boxShadow:'0 32px 75px #062e3940,0 4px 12px #07372e14',overflow:'hidden'}
 const btn=(l,h,w,label,on)=> <div style={{...pos(l,h,w,62),fontSize:23,fontWeight:650,textAlign:'center',lineHeight:'62px',borderRadius:19,background:on?'#075342':'#e4f2ed',color:on?'white':'#135743',transform:'scale('+(1-.048*hit)+')'}}>{label}</div>
 const [words,times]=t<1.88?["I’ll do it in a minute.",[0,.32,.48,.61,.72,.85]]:t<3.84?["Just one more email.",[2.07,2.46,2.78,3.08]]:["One more meeting.",[3.97,4.23,4.53]]
 const active=times.findLastIndex(a=>a<=t)
 return <div style={{...pos(0,0,720,1280),overflow:'hidden',font:'500 22px Inter',color:'#133b36'}}>
 <div style={{...pos(0,0,720,1280),transformOrigin:'360px 605px',transform:'translate('+((360-x)*.86*(zoom-1))+'px,'+(-55*(zoom-1))+'px) scale('+zoom+')'}}>
 <svg style={pos(-240,-250,1200,1800)} viewBox="0 0 1200 1800">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#449e9c"/><stop offset=".47" stopColor="#ffe7ac"/><stop offset="1" stopColor="#145256"/></linearGradient></defs>
 <path fill="url(#sky)" d="M0 0H1200V1800H0Z"/>
 <circle cx="835" cy="607" r="106" fill="#fff2bf"/>
 {[0,1,2,3].map((i)=><path key={i} transform={'translate('+(-18*t+i*38)+' '+(i*24)+')'} d="M288 566q12 -6 23 5q4 -12 16 -14" fill="none" stroke="#316664" strokeWidth="4" strokeLinecap="round"/>)}
 <g fill="#619e89"><path d="M790 774V664Q790 630 832 607Q874 630 874 664V774ZM897 756V597L889 589H898V561L904 538L912 561V589H922L913 597V756Z"/></g>
 {['#68a78c','#418f7c','#297765','#19605b','#094846','#093937','#06292e'].map((c,i)=><path key={i} fill={c} transform={'translate('+(-t*i*2)+' '+(i*121)+')'} d={i%2?'M0 660Q364 584 624 765T1400 627V1900H0Z':'M0 800Q375 878 710 735T1400 743V1900H0Z'}/>)}
 </svg>
 <div style={{...pos(0,194,720),textAlign:'center',opacity:1-mail,color:'#103f40'}}><div style={{fontSize:26}}>Monday, 7 April</div><b style={{fontSize:122,letterSpacing:-7}}>08:30</b></div>
 <div style={{...card,...pos(99+later*510,481-later*149,520,275),opacity:1-later}}>
 <img src="../landing/wainqall.svg" style={pos(29,26,47,47)}/><b style={pos(90,35)}>WaInQall</b><span style={{...pos(439,38),fontSize:18,color:'#61807a'}}>now</span>
 <b style={{...pos(29,106),fontSize:34,letterSpacing:-1}}>Morning adhkar</b>
 {btn(28,175,210,'Read now',true)}{btn(251,175,239,'Later',t>.77)}
 </div>
 <div style={{...card,...pos(33,324+500*(1-mail)-180*meet,652,494),opacity:mail*(1-meet),transform:'scale('+(1-.11*meet)+')'}}>
 <div style={{padding:26,background:'#e5f2ee',fontWeight:700}}>New message</div>
 <div style={{padding:31,lineHeight:1.6,color:'#54716c'}}>To　Sara Karim<br/><b style={{fontSize:32,color:'#133b36'}}>Project update</b><p>Hi Sara,<br/>The new designs are ready for review.</p></div>
 {btn(32,361,191,send>.4?'Sent ✓':'Send  ↗',true)}
 </div>
 <div style={{...card,...pos(98,430-255*(1-meet),522,330),opacity:meet*(1-join)}}>
 <div style={{...pos(30,32,65,65),background:'#d8f6eb',borderRadius:20}}><svg viewBox="0 0 64 64" fill="#05785f"><rect x="12" y="21" width="28" height="22" rx="5"/><path d="M42 28L53 21V43L42 36Z"/></svg></div>
 <span style={{...pos(114,51),color:'#21705c'}}>Starting now</span>
 <b style={{...pos(30,122),fontSize:36}}>Design review</b><span style={pos(31,176)}>09:00 – 09:30</span>
 {btn(29,219,165,'Later',false)}{btn(205,219,288,'Join meeting',true)}
 </div>
 <div style={{...pos(-100,-100,920,1480),background:'#102632',opacity:join,transform:'scale('+(.82+.18*join)+')'}}>
 <b style={{...pos(169,385),color:'white',fontSize:34}}>Design review</b>
 {['SK','AM','YL','You'].map((v,i)=><div key={v} style={{...pos(164+i%2*304,465+Math.floor(i/2)*259,288,241),borderRadius:27,background:'#233d49',display:'grid',placeItems:'center'}}><b style={{background:['#fcd5a7','#b7d4fc','#dbcaee','#9ae3bf'][i],padding:34,borderRadius:100,fontSize:30}}>{v}</b></div>)}</div>
 {hits.map(a=><div key={a} style={{...pos(x-44,y-44,88,88),opacity:t<a?0:1-e(a,a+.33),transform:'scale('+e(a-.08,a+.33)+')',border:'4px solid white',borderRadius:99}}/>)}
 <svg style={{...pos(x-6,y-6,49,58),transformOrigin:'6px 6px',transform:'scale('+(1-.21*hit)+')',filter:'drop-shadow(0 4px 5px #0006)'}} viewBox="0 0 49 58"><path d="M5 5L43 32L26 34L36 51L27 55L18 37L6 49Z" fill="#11252b" stroke="white" strokeWidth="4" strokeLinejoin="round"/></svg>
 </div>
 <div style={{...pos(0,978,720),textAlign:'center',opacity:active<0?0:1}}>
 <div style={{display:'inline-block',background:'#0a171fee',border:'2px solid #ffffff33',padding:'16px 26px',borderRadius:23,color:'white',font:'800 44px/1.23 Inter'}}>
 {words.split(' ').map((word,i)=><React.Fragment key={i}>{i===Math.ceil(times.length/2)?<br/>:i?' ':null}<span style={{display:'inline-block',color:i===active?'#ffce55':'white',transform:'scale('+(1+(i===active?.09*Math.exp(-12*(t-times[i])):0))+')'}}>{word}</span></React.Fragment>)}
 </div></div></div>
}
const player=React.createRef()
createRoot(document.querySelector('main')).render(<Player ref={player} component={Shot} durationInFrames={150} compositionWidth={720} compositionHeight={1280} fps={30}/>)
window.seek=f=>player.current.seekTo(f)


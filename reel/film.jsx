import React,{useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Player} from '@remotion/player'
import {useCurrentFrame} from 'remotion'
const pos=(left,top,width,height)=>({position:'absolute',left,top,width,height})
const texts={"en": ["I’ll do it in a minute.", "Just one more email.", "One more meeting.", "One more task.", "And then another one.", "Somehow, the whole day slipped away.", "I remembered every deadline.", "Every message.", "Every little thing.", "[sighs]", "But I forgot my adhkar.", "What if remembering Allah", "was just as easy as moving your cursor?", "A little remembrance.", "Throughout your day.", "Wherever you browse.", "WaInQall.", "Even if it’s little."], "ar": ["بعد دقيقة فقط.", "رسالة أخرى.", "اجتماع آخر.", "مهمة أخرى.", "ثم أخرى…", "وهكذا مضى اليوم كله.", "تذكرت كل موعد.", "وكل رسالة.", "وكل التفاصيل.", "[يتنهّد]", "لكنني نسيت أذكاري.", "ماذا لو كان ذكر الله", "بسهولة تحريك مؤشر الفأرة؟", "لحظات من الذكر.", "على مدار يومك.", "أينما تصفحت.", "وَإِنْ قَلَّ.", "قليل تدوم عليه."]}
const {ar,wide,N}=window.config,W=wide?1280:720,H=wide?720:1280,L=(a,b)=>ar?b:a,lang=L('en','ar')
const en=[0,2.07,3.98,5.35,6.68,8.51,12.14,14.15,15.4,16.95,18.12,20.6,22.54,25.35,26.8,28.11,29.65,31.02,32.3]
const times=ar?[0,2.44,3.83,5.11,6.46,8.38,11.12,12.81,14.08,15.56,16.69,19.18,21.04,23.65,25.21,26.68,28.26,29.29,30.86]:en
const cues=ar?[[.17,.69,1.42],[2.44,3.05],[3.83,4.48],[5.11,5.73],[6.46,6.94],[8.38,9.21,9.57,10.15],[11.12,11.76,12.03],[12.81,13.19],[14.08,14.49],[],[16.69,17.35,17.85],[19.18,19.54,19.72,20.03,20.42],[21.04,21.68,22.17,22.68],[23.65,24.25,24.52],[25.21,25.53,25.99],[26.68,27.23],[28.26,28.61],[29.29,29.78,30.25]]:
[[0,.33,.49,.61,.72,.85],[2.07,2.46,2.78,3.08],[3.98,4.23,4.53],[5.35,5.63,5.92],[6.68,6.92,7.15,7.58],[8.51,9.78,9.99,10.27,10.6,11],[12.14,12.33,13,13.42],[14.15,14.61],[15.4,15.83,16.21],[],[18.12,18.3,18.51,18.91,19.12],[20.6,20.84,21,21.72],[22.54,22.74,22.98,23.36,23.55,23.74,24.09,24.33],[25.35,25.52,25.89],[26.8,27.21,27.41],[28.11,28.65,28.85],[29.65],[31.02,31.29,31.47,31.7]]
function Shot(){
 const frame=useCurrentFrame(),sec=frame/24,i=Math.min(17,times.findLastIndex(a=>sec>=a)),t=en[i]+(en[i+1]-en[i])*(sec-times[i])/(times[i+1]-times[i])
 const active=cues[i].findLastIndex(a=>a<=sec)
 const words=texts[lang][i].split(' ')
 useLayoutEffect(()=>{window.readyFrame=frame},[frame])
 const e=(a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*x*(10+x*(-15+6*x))}
 const later=e(1.17,1.56),mail=e(1.39,2.14),send=e(3.06,3.38),meet=e(3.29,3.92),join=e(4.49,4.94)
 const zoom=t>5?1+.13*e(5,7.9)-.18*e(8,10)+.12*e(11,16)-.1*e(17,19)+.16*e(20,23)-.12*e(24,26)+.07*e(26,28)-.08*e(28.8,30):1+ (wide?.29:.18)*e(0,1.17)-(wide?.42:.31)*e(1.19,1.99)+.37*e(2.08,3.12)-.29*e(3.13,3.77)+.23*e(3.74,4.49)-.2*join
 const path=[[0,86,838],[.97,519,700],[1.25,519,700],[1.93,576,533],[2.92,221,728],[3.17,221,728],[4.32,560,692],[4.56,560,692],[5.1,552,806],[5.97,142,484],[6.8,142,596],[7.54,142,708],[8.3,142,815],[10,435,690],[11.85,522,833],[12.81,153,491],[14.47,153,601],[15.85,153,707],[16.88,456,819],[18.55,525,780],[20.76,525,780],[22.56,116,511],[24.45,184,442],[25.44,134,500],[26.44,549,596],[27.8,477,wide?864:838],[28.71,580,726],[30.24,373,508]]
 let x=86,y=838
 for(let i=1;i<path.length;i++){let [a,u,v]=path[i-1],[b,w,z]=path[i],p=e(a,b);x+=(w-u)*p;y+=(z-v)*p+Math.sin(Math.PI*p)*(i%4===1?-85:58)}
 const hits=[1.17,3.06,4.49,5.97,6.8,7.54,8.3,12.81,14.47,15.85,27.8],hit=hits.reduce((v,a)=>v+Math.exp(-(((t-a)/.067)**2)),0)
 const card={background:'#fffffff7',border:'1px solid white',borderRadius:32,boxShadow:'0 32px 75px #062e3940,0 4px 12px #07372e14',overflow:'hidden'}
 const btn=(l,h,w,label,on)=> <div style={{...pos(l,h,w,62),fontSize:23,fontWeight:650,textAlign:'center',lineHeight:'62px',borderRadius:19,background:on?'#075342':'#e4f2ed',color:on?'white':'#135743',transform:'scale('+(1-.048*hit)+')'}}>{label}</div>

 const task=e(5.04,5.56),night=e(8.62,11.63)*(1-e(22.33,25.42)),finish=e(29.21,29.95),clock=510+Math.round(917*e(8.52,11.91))
 const stage=wide?.79:1, show=e(25.8,26.34)*(1-e(29.24,29.9)),offset=wide?276*show:0
 const check=(again)=> <div dir={ar?'rtl':'ltr'} style={{...card,...pos(84,313,552,again?462:572),background:again?'#172c39':'#fff',color:again?'white':'#123e37',padding:36,boxSizing:'border-box'}}>
 <b style={{fontSize:32}}>{again?L('Today’s activity','نشاط اليوم'):L('Today’s tasks','مهام اليوم')}</b>
 {(again?[L('Deadlines met','التزمت بالمواعيد'),L('Inbox cleared','أجبت على الرسائل'),L('Checklist complete','أنهيت المهام')]:[L('Send project files','إرسال ملفات المشروع'),L('Review notes','مراجعة الملاحظات'),L('Update the timeline','تحديث الجدول الزمني'),L('Share the report','مشاركة التقرير')]).map((v,j)=>{
 const done=e((again?[12.81,14.47,15.85]:hits.slice(3))[j],(again?[12.81,14.47,15.85]:hits.slice(3))[j]+.21)
 return <div key={j} style={{...pos(34,115+j*110,485,89),display:'flex',direction:'ltr',gap:24,alignItems:'center',fontSize:26,background:again?'#223b49':'#f1f7f6',borderRadius:18}}>
 <div style={{marginLeft:13,border:'2px solid #74bc99',width:42,lineHeight:'42px',borderRadius:30,textAlign:'center',color:again?'#113b30':'white',background:done?(again?'#99f1c2':'#087651'):'transparent',transform:'scale('+(1+.23*Math.sin(done*Math.PI))+')'}}>{done?'✓':' '}</div>
 <span style={{opacity:1-.32*done,textDecoration:done&&!again?'line-through':'none'}}>{v}</span></div>})}</div>
 return <div style={{...pos(0,0,W,H),overflow:'hidden',font:'500 22px Inter,Arabic',color:'#133b36'}}>
 {wide&&<div style={{...pos(165,235,405),zIndex:2,opacity:show,textAlign:ar?'right':'left',color:'#073c35',transform:'translateY('+(1-show)*35+'px)'}}>
 <div style={{display:'flex',alignItems:'center',gap:14,fontSize:27,fontWeight:720,justifyContent:ar?'end':'start'}}><img width="48" src="../landing/wainqall.svg"/> WaInQall</div>
 <div style={{fontSize:ar?53:52,fontWeight:790,letterSpacing:ar?0:-2,lineHeight:1.4,marginTop:24}}>{t<27.96?L('Prayer times','مواقيت الصلاة'):L('Today’s ayah','آية اليوم')}</div></div>}
 <div style={{...pos(W/2-360+offset*.79,H/2-640,720,1280),transform:'scale('+stage+')'}}>
 <div style={{...pos(0,0,720,1280),transformOrigin:'360px 605px',transform:'translate('+((360-x)*(wide?.86:.52)*(zoom-1))+'px,'+(-55*(zoom-1))+'px) scale('+zoom+')'}}>
 <svg style={pos(-940,-250,2600,1800)} viewBox="-700 0 2600 1800">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#449e9c"/><stop offset=".47" stopColor="#ffe7ac"/><stop offset="1" stopColor="#145256"/></linearGradient></defs>
 <path fill="url(#sky)" d="M-700 0H2000V1800H0Z"/>
 <circle cx="835" cy={607+590*night} r="106" fill="#fff2bf"/>
 {[0,1,2,3].map((i)=><path key={i} transform={'translate('+(-18*(t)+i*38)+' '+(i*24)+')'} d="M288 566q12 -6 23 5q4 -12 16 -14" fill="none" stroke="#316664" strokeWidth="4" strokeLinecap="round"/>)}
 <g fill="#619e89"><path d="M790 774V664Q790 630 832 607Q874 630 874 664V774ZM897 756V597L889 589H898V561L904 538L912 561V589H922L913 597V756Z"/></g>
 {['#68a78c','#418f7c','#297765','#19605b','#094846','#093937','#06292e'].map((c,i)=><path key={i} fill={c} transform={'translate('+(-t*i*2)+' '+(i*121)+')'} d={i%2?'M-1000 620 L0 660Q364 584 624 765T1400 627L2500 680V1900H-1000Z':'M-1000 880 L0 800Q375 878 710 735T1400 743L2500 680V1900H-1000Z'}/>)}
 </svg>
 <div style={{...pos(0,wide?330:194,720),textAlign:'center',opacity:1-mail,color:'#103f40'}}><div style={{fontSize:24}}>{L('Monday, 7 April','الاثنين، ٧ أبريل')}</div><b style={{fontSize:wide?76:122,letterSpacing:wide?-4:-7}}>08:30</b></div>
 <div style={{...card,...pos(99+later*510,481-later*149,520,275),opacity:1-later}}>
 <img src="../landing/wainqall.svg" style={pos(29,26,47,47)}/><b style={pos(90,35)}>WaInQall</b><span style={{...pos(439,38),fontSize:18,color:'#61807a'}}>{L('now','الآن')}</span>
 <b style={{...pos(ar?undefined:29,106),right:ar?29:undefined,fontSize:34,letterSpacing:-1}}>{L('Morning adhkar','أذكار الصباح')}</b>
 {btn(28,175,210,L('Read now','اقرأ الآن'),true)}{btn(251,175,239,L('Later','لاحقًا'),t>.77)}
 </div>
 <div style={{...card,...pos(33,324+500*(1-mail)-180*meet,652,494),opacity:mail*(1-meet),transform:'scale('+(1-.11*meet)+')'}}>
 <div style={{padding:26,background:'#e5f2ee',fontWeight:700}}>{L('New message','رسالة جديدة')}</div>
 <div style={{direction:ar?"rtl":"ltr",padding:31,lineHeight:1.6,color:'#54716c'}}>{L('To　Sara Karim','إلى سارة كريم')}<br/><b style={{fontSize:32,color:'#133b36'}}>{L('Project update','تحديث المشروع')}</b><p>{L('Hi Sara,','مرحبًا سارة،')}<br/>{L('The new designs are ready for review.','التصاميم الجديدة جاهزة للمراجعة.')}</p></div>
 {btn(32,361,191,send>.4?L('Sent ✓','تم الإرسال'):L('Send  ↗','إرسال'),true)}
 </div>
 <div style={{...card,...pos(98,430-255*(1-meet),522,330),opacity:meet*(1-join)}}>
 <div style={{...pos(30,32,65,65),background:'#d8f6eb',borderRadius:20}}><svg viewBox="0 0 64 64" fill="#05785f"><rect x="12" y="21" width="28" height="22" rx="5"/><path d="M42 28L53 21V43L42 36Z"/></svg></div>
 <span style={{...pos(114,51),color:'#21705c'}}>{L('Starting now','يبدأ الآن')}</span>
 <b style={{...pos(ar?undefined:30,122),right:ar?30:undefined,fontSize:36}}>{L('Design review','مراجعة التصميم')}</b><span style={pos(31,176)}>09:00 – 09:30</span>
 {btn(29,219,165,L('Later','لاحقًا'),false)}{btn(205,219,288,L('Join meeting','انضم الآن'),true)}
 </div>
 <div style={{...pos(-100,-100,920,1480),borderRadius:56,background:'#102632',opacity:join*(1-task),transform:'scale('+(.82+.18*join)+')'}}>
 <b style={{...pos(169,385),color:'white',fontSize:34}}>{L('Design review','مراجعة التصميم')}</b>
 {['SK','AM','YL',L('You','أنت')].map((v,i)=><div key={v} style={{...pos(164+i%2*304,465+Math.floor(i/2)*259,288,241),borderRadius:27,background:'#233d49',display:'grid',placeItems:'center'}}><b style={{background:['#fcd5a7','#b7d4fc','#dbcaee','#9ae3bf'][i],padding:34,borderRadius:100,fontSize:30}}>{v}</b></div>)}</div>

 <div style={{...pos(-900,-200,2600,1800),background:'linear-gradient(#07102d,#223568 49%,#102334)',opacity:night*.93}}>
 <div style={{...pos(1485,490,147,147),borderRadius:90,boxShadow:'-32px 16px 0 #fff2c6'}}/>
 {Array.from({length:100},(_,j)=><div key={j} style={{...pos(j*397%2500,j*121%945,4,4),background:'white',borderRadius:6,opacity:.4+.31*Math.sin(j+t)}}/>)}</div>
 <div style={{opacity:task*(1-e(8.38,8.97)),transform:'translateY('+(1-task)*250+'px)'}}>{check(false)}</div>
 <div style={{...pos(0,425,720),textAlign:'center',color:night>.29?'white':'#0b4545',opacity:e(8.52,9.1)*(1-e(11.74,12.25)),transform:'scale('+(.68+.32*night)+')'}}>
 <div style={{fontSize:32}}>{L('Monday, 7 April','الاثنين، ٧ أبريل')}</div><b style={{fontSize:158,letterSpacing:-9,fontVariantNumeric:'tabular-nums'}}>{String(Math.floor(clock/60)).padStart(2,'0')}:{String(clock%60).padStart(2,'0')}</b></div>
 <div style={{opacity:e(11.86,12.4)*(1-e(16.6,17.55)),transform:'translateY('+(1-e(11.86,12.4))*170+'px)'}}>{check(true)}</div>
 <div style={{...card,...pos(85,460,550,211),background:'#192c42',border:'1px solid #ffffff40',color:'white',opacity:e(17.66,18.59)*(1-e(20.62,21.42)),transform:'translateY('+(1-e(17.66,18.59))*56+'px)'}}>
 <img src="../landing/wainqall.svg" style={pos(29,29,52,52)}/><b style={pos(94,40)}>WaInQall</b><span style={{...pos(420,40),opacity:.68}}>08:30</span>
 <b style={{...pos(29,108),fontSize:34}}>{L('Morning adhkar','أذكار الصباح')}</b><span style={{...pos(30,159),color:'#ffd796'}}>{L('Postponed','مؤجّلة')}</span></div>
 <div style={{...pos(0,313,720),fontSize:32,fontWeight:700,color:'white',textAlign:'center',opacity:e(17.21,17.8)*(1-e(20.6,21.24))}}>23:47</div>
 <img src={lang+'dhikr.png'} style={{...pos(Math.min(x,194)+48,y+32,384),opacity:e(22.23,22.79)*(1-e(25.71,26.04)),transformOrigin:'top left',transform:'scale('+(.81+.19*e(22.23,22.85))+')',borderRadius:46,boxShadow:'0 18px 80px #80ffd85e'}}/>
 {['salah','ayah'].map((v,j)=>{const a=e(j?27.83:25.8,j?28.27:26.36),b=e(j?29.36:27.83,j?29.94:28.27);return <img key={v} src={lang+v+'.png'} style={{...pos(127,wide?264+(1-a)*115-b*40:235+(1-a)*115-b*40,466),borderRadius:29,boxShadow:'0 25px 70px #00262066',opacity:a*(1-b),transform:'scale('+(.88+a*.12-b*.06)+')'}}/>})}
 <div style={{...pos(0,448,720),textAlign:'center',opacity:finish,transform:'scale('+(.87+finish*.13)+')'}}><img width="164" src="../landing/wainqall.svg"/><div style={{fontSize:91,fontWeight:820,letterSpacing:-5,color:'#fffef1',textShadow:'0 3px 19px #013732b0'}}>WaInQall</div></div>
 {hits.map(a=><div key={a} style={{...pos(x-44,y-44,88,88),opacity:t<a?0:1-e(a,a+.33),transform:'scale('+e(a-.08,a+.33)+')',border:'4px solid white',borderRadius:99}}/>)}
 <svg style={{...pos(x-6,y-6,49,58),opacity:1-e(29.95,30.28),transformOrigin:'6px 6px',transform:'scale('+(1-.21*hit)+')',filter:'drop-shadow(0 4px 5px #0006)'}} viewBox="0 0 49 58"><path d="M5 5L43 32L26 34L36 51L27 55L18 37L6 49Z" fill="#11252b" stroke="white" strokeWidth="4" strokeLinejoin="round"/></svg>
 </div>

 </div>
 <div dir={ar?'rtl':'ltr'} style={{...pos(0,wide?600:982,W),textAlign:'center',opacity:active<0?0:1}}>
 <div style={{display:'inline-block',background:'#091a21ee',border:'1px solid #ffffff40',padding:wide?'9px 24px':'12px 23px',borderRadius:22,color:'white',font:'800 '+(wide?34:42)+'px/1.45 '+(ar?'Arabic':'Inter')}}>
 {words.map((word,j)=><React.Fragment key={j}>{!wide&&j===Math.ceil(words.length/2)&&words.length>2?<br/>:j?' ':null}<span style={{display:'inline-block',color:j===active?'#ffcf61':'white',transform:'scale('+(j===active?1+.08*Math.exp(-13*(sec-cues[i][j])):1)+')'}}>{word}</span></React.Fragment>)}
 </div></div></div>
}
const player=React.createRef()
createRoot(document.querySelector('main')).render(<Player ref={player} component={Shot} durationInFrames={N} compositionWidth={W} compositionHeight={H} fps={24}/>)
window.seek=f=>player.current.seekTo(f)


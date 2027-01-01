import React,{useLayoutEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Player} from '@remotion/player'
import {useCurrentFrame} from 'remotion'
function Shot(){
 const frame=useCurrentFrame(),t=frame/20
 useLayoutEffect(()=>{window.readyFrame=frame},[frame])
 const [words,times]=t<1.91?["I’ll do it in a minute.",[0,.32,.48,.61,.72,.85]]:t<3.84?["Just one more email.",[2.07,2.46,2.78,3.08]]:["One more meeting.",[3.97,4.23,4.53]]
 const active=times.findLastIndex(a=>a<=t)
 return <div>
 <div style={{position:'absolute',top:953,width:720,textAlign:'center',opacity:active<0?0:1}}>
 <div style={{display:'inline-block',background:'#100f1de8',border:'2px solid #fed28b9e',padding:'16px 26px',borderRadius:23,color:'white',font:'800 44px/1.23 Inter'}}>
 {words.split(' ').map((word,i)=><React.Fragment key={i}>{i===Math.ceil(times.length/2)?<br/>:i?' ':null}<span style={{display:'inline-block',color:i===active?'#ffce55':'white',transform:'scale('+(1+(i===active?.09*Math.exp(-12*(t-times[i])):0))+')'}}>{word}</span></React.Fragment>)}
 </div></div></div>
}
const player=React.createRef()
createRoot(document.querySelector('main')).render(<Player ref={player} component={Shot} durationInFrames={100} compositionWidth={720} compositionHeight={1280} fps={20}/>)
window.seek=f=>player.current.seekTo(f)



from pathlib import Path
s=Path('scene.jsx').read_text(encoding='utf-8-sig')
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
sub('const skin=0xad6040,hair=0x21182a,blue=0x365fc2','''function glass(base,rim){
 const mat=new T.MeshPhongMaterial({color:base,shininess:70,specular:0x80989a})
 mat.onBeforeCompile=shader=>{
 shader.uniforms.edge={value:new T.Color(rim)}
 shader.fragmentShader='uniform vec3 edge;\\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 V=normalize(vViewPosition);
 float f=1.-abs(dot(normal,V));
 vec3 R=reflect(-V,normal);
 float strip=pow(max(0.,1.-abs(R.x+.26*R.y-.52)),26.);
 outgoingLight+=edge*(1.8*pow(f,2.4)+.17*strip+.08*pow(1.-abs(R.y+.18),10.));
 #include <opaque_fragment>`)
 }
 return mat
 }
 const skin=0xb77954,hair=glass(0x0d1421,0x498aa1),blue=glass(0x228b80,0x76ffec),gold=glass(0xd88c28,0xffcb62)
 const screen=place(scene,new T.PointLight(0x61ffdd,3),1,-1,2.8)''')
sub('0x23488c','blue')
sub('const eyes=[]','''ball(body,0xffebcd,0,-.16,.49,.38,1,.23)
 const pin=mesh(body,new T.OctahedronGeometry(.11),gold,.68,.02,.65);pin.scale.y=1.8
 ball(body,0x342421,.68,.03,.75,.023,.026,.02)
 const eyes=[]''')
i=s.index(' ball(body,blue,s*.45');j=s.index(' ball(body,blue,s*1.03')
s=s[:i]+''' const collar=mesh(body,new T.ConeGeometry(.28,.96,4),blue,s*.55,.41,.51);collar.rotation.z=2.68*s
'''+s[j:]
sub('const eye=group','''const frame=mesh(head,new T.TorusGeometry(.354,.018,10,64),gold,s*.414,-.021,1.119);frame.rotation.y=s*.32
 line(head,gold,.015,[s*.748,.04,1.01],[s*1.07,.061,.59],[s*1.12,.03,0])
 const eye=group''')
sub('ball(head,skin,0,0,0,1.134,1.172,.976,.024)','''line(head,gold,.02,[-.084,.009,1.22],[0,.041,1.238],[.084,.009,1.22])
 ball(head,0x261e20,0,-.198,-.052,1.085,1.062,.968)
 ball(head,skin,0,.045,.04,1.106,1.134,.965,.024)
 for(const side of [-1,1])ball(head,0x312324,side*.115,-.431,.936,.15,.044,.036).rotation.z=-side*.22''')
sub('.86,.82*blink,1','.67,.57*blink,.81')
sub('brow.position.y=.454','brow.position.y=.404')
sub('1.018*Math.sin(a),.74+.055*Math.cos(j*2)','1.018*Math.sin(a),.89+.094*Math.cos(j*1.5)')
sub('.236,.412,.241,.022).rotation.z=.51','.29,.435,.32,.022).rotation.z=.72*Math.cos(a*2)')
sub('0x333851,0,-3.48,1.88','glass(0x275564,0x98ffed),0,-3.16,1.88')
sub('return t=>{','''const edge=ball(scene,glow(0x97fff2),0,-2.33,1.69,1.86,.018,.026)
 return t=>{
 screen.intensity=2+.65*Math.cos(t*4)+3*Math.exp(-((t-3.8)**2)/.12)''')
sub('-.24+.29*work','.13+.31*work')
sub('.25*Math.sin(t*1.5),.16','-1.24*Math.cos(t*1.04),.42')
sub('7.33-t*.28','9.4-t*.48')
sub('10.52-(t-1.9)*.35','11.55-(t-1.9)*.54')
sub('7.08-(t-3.8)*.24','8.84-(t-3.8)*.45')
sub('?.03:t<3.8?-.69:-.12','?-.33:t<3.8?-.69:-.28')
sub('0x8dbaff','0x70edff')
sub('#101939,#485998 45%,#e59993 64%','#081435,#374f90 28%,#dc8d91 43%')
sub('675+99','518+85')
sub('<canvas ref','''<svg width="720" height="1280" style={{position:'absolute',filter:'blur(2px)'}}>
 <path fill="#111b30" fillRule="evenodd" d="M0 0H720V1280H0Z M40 930V350A320 320 0 0 1 680 350V930Z"/>
 <path stroke="#324060" strokeWidth="9" fill="none" d="M40 930V350A320 320 0 0 1 680 350V930M160 96V950M560 96V950M40 377H680"/>
 <path fill="#202746" d="M608 584V415L599 408L611 400V380L622 352L632 380V400L643 408L635 415V584Z"/>
 <path fill="#ffdfa0" d="M617 381H626V398H617Z"/>
 <path fill="#151a2b" stroke="#ce9451" strokeWidth="7" d="M0 223Q150 260 167 388L0 420"/>
 <ellipse fill="#ffdb91" cx="49" cy="404" rx="119" ry="19" transform="rotate(-7 49 404)"/>
 </svg>
 <div style={{position:'absolute',top:211,left:-190,width:460,height:430,background:'radial-gradient(#ffc35a99,transparent 65%)'}}/>
 <canvas ref''')
Path('glass.jsx').write_text(s,encoding='utf8')
Path('glass.mjs').write_text(Path('render.mjs').read_text().replace('scene.jsx','glass.jsx').replace('reel5','glass'))

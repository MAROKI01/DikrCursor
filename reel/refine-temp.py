from pathlib import Path
s=Path('glass.jsx').read_text(encoding='utf-8-sig')
def block(a,b,c):
 global s
 i=s.index(a);s=s[:i]+c+s[s.index(b,i):]
block(' ball(head,0x261',' const laptop','''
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
 lock(0x302222,.049,[0,-.44,.973],[side*.105,-.445,.972],[side*.234,-.49,.915])
 ball(head,0x63362b,side*.068,-.277,1.108,.029,.013,.018)
 }
 const mouth=group(head,0,-.549,.963)
 line(mouth,0x772f29,.018,[-.20,.023,-.04],[0,-.016,0],[.20,.023,-.04])
 const lips=ball(mouth,0x42192a,0,0,0,.159,.07,.022)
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
 head.scale.set(.78,.846,.815)
''')
block(' head.rotation.x',' const blink',''' const shift=(a,w)=>.5+.5*Math.tanh((t-a)/w)
 const glance=shift(.34,.18)-shift(1.44,.23)
 head.rotation.x=.224-.18*glance+.091*pulse(1.74,.26)+.056*pulse(3.32,.24)-.094*pulse(4.18,.34)
 head.rotation.y=.33-.21*glance-.165*shift(2.51,.23)+.18*shift(3.69,.31)
 head.rotation.z=-.122+.104*glance+.058*Math.sin(2.4*t)
 head.position.y=2.11+.041*glance-.057*pulse(1.79,.33)
 body.rotation.y=.143+.04*Math.sin(t*1.7)
''')
for a,b in [('0xffbcaa,1.32','0x644064,.75'),('light(-4,5,5,0xffdcbb,2.05)','light(-5,3,2,0xffca87,2.9);light(-2,3,-4,0xffb856,3.2)'),('0x70edff,3.7','0x7cbaff,5.2'),('0x316883','0x295a76'),('0x434750','0x2b3034'),('2+.65','3+.65'),('s*1.075','s*1.013'),('s*1.125','s*1.062'),('s*1.12','s*1.04'),('.354,.018','.33,.012'),('s*.414,-.021,1.119','s*.395,-.021,1.068'),('s*.748,.04,1.01','s*.708,.04,.97'),('s*.41,.015,.89','s*.39,.006,.847'),('s*.44,.43,.824','s*.413,.43,.844'),('brow,hair,.043','brow,0x21181b,.058'),('.67,.57*blink,.81','.617,(.314+.096*glance)*blink,.65'),('Math.tanh(Math.sin(t*5)*4)','(1-2*shift(2.32,.048)+shift(2.84,.075))'),('-.012-.012*work','-.043+.08*glance'),('1.22]','1.17]'),('1.238','1.187'),('+.085*Math.max','+.047*Math.max'),('-.69+.087*Math.sin(t*25+i*3)','-.69+(.023+.054*work)*Math.sin(t*23+i*3+Math.sin(8*t))'),('-1.24*Math.cos(t*1.04),.42','-.94+.33*t,.18'),('9.4-t*.48','8.09-t*.35'),('11.55-(t-1.9)*.54','10.16-(t-1.9)*.54'),('8.84-(t-3.8)*.45','7.85-(t-3.8)*.45'),('0xffebcd,0,-.34,.49,.425,1,.23','0xffebcd,0,-.25,.505,.44,1.05,.23'),('0x228b80','0x458f80')]:s=s.replace(a,b)
Path('glass2.jsx').write_text(s,encoding='utf8')
Path('glass2.mjs').write_text(Path('glass.mjs').read_text().replace('glass','glass2'))

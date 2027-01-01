import bpy as b,sys,os,random
from math import *
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=2
s.cycles.use_denoising=True
s.cycles.max_bounces=2
s.render.use_persistent_data=True
s.render.resolution_x=432;s.render.resolution_y=768;s.render.resolution_percentage=100
s.render.fps=20;s.frame_end=100
s.world=b.data.worlds.new('Indigo');s.world.color=(.11,.14,.25)
s.view_settings.look='AgX - Medium High Contrast'
def mat(name,c,r=.45,m=0,e=0):
 a=b.data.materials.new(name);a.use_nodes=True
 n=a.node_tree.nodes.get('Principled BSDF').inputs
 n['Base Color'].default_value=(*c,1);n['Metallic'].default_value=m;n['Roughness'].default_value=r
 n['Emission Color'].default_value=(*c,1);n['Emission Strength'].default_value=e
 return a
skin=mat('Honey',(.55,.256,.137));hair=mat('Obsidian',(.009,.011,.019),.31,.18);dark=mat('Brow',(.023,.013,.012),.6)
teal=mat('Sea glass',(.041,.47,.365),.22,.25);tee=mat('Cream',(.89,.76,.57));gold=mat('Brass',(.99,.52,.084),.22,.73,.19)
mint=mat('Light',(.19,1,.78),.2,.1,2);night=mat('Sky',(.012,.027,.1),.7,0,1);wood=mat('Frame',(.016,.023,.046))
amber=mat('Amber',(1,.42,.07),.2,0,6);white=mat('White',(.92,.83,.72));black=mat('Pupil',(.004,.002,.003),.17);brown=mat('Iris',(.115,.043,.014),.24)
def obj(o,p,loc,a=None):
 o.parent=p;o.location=loc
 if a:o.data.materials.append(a)
 if o.type=='MESH':
  for f in o.data.polygons:f.use_smooth=True
 return o
def empty(p,loc):
 b.ops.object.empty_add();return obj(b.context.object,p,loc)
def ball(p,a,x,y,z,u,v,w):
 b.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20)
 o=obj(b.context.object,p,(x,y,z),a);o.scale=(u,v,w);return o
def stroke(p,a,r,pts):
 c=b.data.curves.new('Sweep','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;c.resolution_u=9
 sp=c.splines.new('BEZIER');sp.bezier_points.add(len(pts)-1)
 for q,v in zip(sp.bezier_points,pts):
  q.co=v[:3];q.radius=v[3] if len(v)>3 else 1;q.handle_left_type=q.handle_right_type='AUTO'
 o=b.data.objects.new(a.name,c);s.collection.objects.link(o);return obj(o,p,(0,0,0),a)
def surf(p,a,rows):
 n=len(rows[0]);me=b.data.meshes.new(a.name)
 me.from_pydata(sum(rows,[]),[],[(i,i+1,i+n+1,i+n) for j in range(len(rows)-1) for i in range(j*n,j*n+n-1)])
 o=b.data.objects.new(a.name,me);s.collection.objects.link(o);return obj(o,p,(0,0,0),a)
def loft(p,a,profile):
 rows=[]
 for z,w,d,y in profile:
  rows.append([(w*sin(i*pi/48),y-d*cos(i*pi/48),z) for i in range(-48,49)])
 o=surf(p,a,rows);o.modifiers.new('Smooth','SUBSURF').render_levels=2;return o
torso=empty(None,(0,0,0));h=empty(torso,(0,0,.16))
loft(torso,teal,[(-4,1.58,.75,0),(-2.3,1.56,.74,0),(-1.52,1.38,.63,.05),(-1.34,.68,.52,.05),(-1.07,.47,.39,0)])
ball(torso,skin,0,0,-1.19,.42,.42,.74)
ball(torso,tee,0,-.44,-2.44,.58,.358,1.05)
face=loft(h,skin,[(-1.21,.02,.03,-.38),(-1.17,.36,.39,-.355),(-.94,.68,.665,-.255),(-.59,.883,.848,-.144),(-.22,1.02,.972,-.047),(.28,1.058,1,.018),(.93,.97,.88,.09),(1.32,.54,.58,.03),(1.42,.01,.03,0)])
loft(h,skin,[(-.346,.015,.026,-1),(-.31,.149,.118,-1.044),(-.23,.123,.184,-1.049),(-.1,.077,.093,-1.026),(.235,.036,.026,-.89)])
eyes=[]
for k in [-1,1]:
 ball(torso,teal,k*1.339,.011,-2.38,.464,.608,.967).rotation_euler.y=-k*.19
 stroke(torso,teal,.162,[(k*.41,-.21,-1.05,.52),(k*.72,-.45,-1.36,1.39),(k*.83,-.64,-1.72,.15)])
 stroke(torso,teal,.21,[(k*.65,-.5,-1.29),(k*.578,-.645,-1.68),(k*.45,-.68,-2.44,.41)])
 ball(h,skin,k*1.005,.01,-.18,.172,.18,.264)
 ball(h,mat('Ear',(.36,.107,.056)),k*1.041,-.125,-.19,.09,.055,.16)
 eye=empty(h,(k*.413,-.902,-.045));eye.rotation_euler.z=k*.387
 ball(eye,white,0,0,0,.24,.098,.139)
 iris=empty(eye,(0,-.081,0))
 ball(iris,brown,0,0,0,.121,.044,.124);ball(iris,black,0,-.021,0,.085,.031,.095)
 ball(iris,mint,-.033,-.052,.041,.017,.009,.017)
 stroke(eye,dark,.022,[(-.232,-.01,0,.23),(0,-.066,.119),(.232,-.01,0,.23)])
 brow=stroke(h,dark,.061,[(k*.167,-1,.24,.65),(k*.435,-.924,.325),(k*.717,-.73,.238,.15)])
 eyes.append((eye,iris,brow))
 b.ops.mesh.primitive_torus_add(major_radius=.316,minor_radius=.014,major_segments=64,minor_segments=10)
 frame=obj(b.context.object,h,(k*.411,-1.113,-.133),gold);frame.rotation_euler=(pi/2,0,k*.24)
 stroke(h,gold,.014,[(k*.73,-1.04,-.03),(k*.927,-.77,-.014),(k*1.065,0,-.01)])
 stroke(h,dark,.043,[(k*.005,-1.01,-.449,.4),(k*.129,-1.007,-.449),(k*.291,-.951,-.549,.1)])
stroke(h,gold,.016,[(-.084,-1.19,-.07),(0,-1.205,-.044),(.084,-1.19,-.07)])
mouth=ball(h,mat('Lips',(.112,.023,.018)),0,-.969,-.567,.198,.031,.036)
stroke(h,dark,.014,[(-.229,-.951,-.539,.16),(0,-.989,-.573),(.229,-.951,-.539,.16)])
# contoured beard 
rows=[]
for j in range(17):
 row=[]
 for i in range(-60,61):
  t=i*pi/115;v=j/16
  z=(-1.23+.48*abs(sin(t)))*(1-v)+v*(-.763+.617*abs(sin(t))**2)
  w=.27+.72*sqrt(max(0,1-((z+.14)/1.1)**2))
  row.append((w*sin(t),-.16-.29*max(0,-z-.49)-(.89-.37*max(0,-z-.45)**2-.48*max(0,-z-.96))*cos(t),z))
 rows.append(row)
b.context.view_layer.objects.active=face
face.modifiers[0].levels=3
b.ops.object.modifier_apply(modifier='Smooth')
a=skin.copy();face.data.materials[0]=a
attr=face.data.color_attributes.new(name='Beard',type='FLOAT_COLOR',domain='POINT')
for v in face.data.vertices:
 x,y,z=v.co
 u=max(0,min(1,(-z-.748+.56*x*x+.008*sin(198*x))*14))
 attr.data[v.index].color=tuple((1-u)*c+u*.022 for c in (.55,.256,.137))+(1,)
node=a.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Beard'
a.node_tree.links.new(node.outputs[0],a.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
ball(h,hair,0,.24,.65,1.095,1,1)
for k in [-1,1]:
 for i in range(4):stroke(h,hair,.171,[(k*.842,.22*i-.217,-.03,.06),(k*1.025,.187*i-.28,.506),(k*.873,.17*i-.28,1.17),(k*.45,0,1.459,.15)])
for j in range(4):
 y=-.73+.304*j
 stroke(h,hair,.272,[(-1.044,y+.49,.55,.22),(-.841,y+.156,1.15),(-.422,y,1.448+.084*sin(j)),(.264,y,1.258+.086*j),(.749,y+.045,1.411-.081*j),(1.03,y+.346,.861,.18)])
stroke(h,hair,.19,[(-.979,-.39,.58,.13),(-.692,-.864,1.06),(-.337,-.934,1.154),(.398,-.922,.918),(.779,-.692,1.086),(.886,-.55,1.386,.1)])
stroke(h,hair,.133,[(-.788,-.668,.76,.05),(-.433,-.934,.987),(-.214,-1.016,.849),(-.182,-1.03,.625,.75),(.013,-.98,.581,.03)])
def box(a,x,y,z,w,d,l):
 b.ops.mesh.primitive_cube_add();o=obj(b.context.object,None,(x,y,z),a)
 o.dimensions=(w,d,l);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 mod=o.modifiers.new('Edges','BEVEL');mod.width=.044;mod.segments=4
 return o
box(night,0,5,0,24,.12,22)
random.seed(17)
for i in range(120):
 x=random.uniform(-5,5);z=random.uniform(-3,5);r=random.uniform(.009,.039)
 ball(None,amber if z<0 else mint,x,4,z,r,r,r)
for x in [-2.27,2.27]:box(wood,x,3,0,.11,.2,13)
box(wood,0,3,.81,13,.1,.09)
ball(None,amber,1.644,3.9,2.81,.477,.11,.477)
for i in range(12):
 x=random.uniform(-6,6);ball(None,wood,x,3.4,-3.4,2,.4,random.uniform(2,3.2))
b.ops.mesh.primitive_cone_add(vertices=64,radius1=.541,radius2=.24,depth=.54)
obj(b.context.object,None,(-1.8,.47,.894),gold)
ball(None,amber,-1.8,.47,.619,.516,.52,.061)
box(teal,.26,-1.85,-2.39,3.6,.124,1.256)
box(mint,.26,-1.85,-1.76,3.56,.107,.027)
def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
for loc,c,e,w in [((-3,-2,2),(1,.568,.26),221,2.3),((2,2,3),(.28,.57,1),566,1.8),((1,-3,-1.6),(.29,1,.814),76,2),((-1,1,4),(1,.76,.5),132,2)]:
 b.ops.object.light_add(type='AREA',location=loc);o=b.context.object;o.data.energy=e;o.data.color=c;o.data.size=w;aim(o,(0,0,0))
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.lens=54
cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.48
for f in range(1,101):
 t=(f-1)/20
 def pulse(a,w):return exp(-((t-a)/w)**2)
 look=.5*(tanh((t-.26)*7)-tanh((t-1.47)*6))
 h.rotation_euler=(.203-.167*look+.065*pulse(1.79,.22)+.036*sin(4*t),.091-.081*look+.024*sin(3*t),.226-.15*look+.081*sin(3*t))
 h.keyframe_insert('rotation_euler',frame=f)
 torso.location.z=.023*sin(3*t)-.057*pulse(1.85,.29);torso.keyframe_insert('location',frame=f)
 for eye,iris,brow in eyes:
  eye.scale.z=1-.986*max(pulse(a,.061) for a in [.19,1.55,3.71]);eye.keyframe_insert('scale',frame=f)
  iris.location.z=-.026+.028*look;iris.location.x=.024*tanh(sin(5*t)*4);iris.keyframe_insert('location',frame=f)
  brow.location.z=.056*look-.041*pulse(2.7,.46);brow.keyframe_insert('location',frame=f)
 mouth.scale.z=.013+.049*max(pulse(a,.074) for a in [.19,.36,.54,.78,1.02,1.24,2.22,2.57,2.92,3.16,3.39,4.11,4.39,4.66,4.85]);mouth.keyframe_insert('scale',frame=f)
 cam.location=(-.27+.092*t,-9.35+.22*t-.73*pulse(2.68,.85),.551);aim(cam,(0,0,-.267));cam.data.dof.focus_distance=-cam.location.y-.87
 cam.data.dof.keyframe_insert('focus_distance',frame=f);cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_euler',frame=f)
s.frame_set(54)
s.render.filepath='//blframes/'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('.output/Moonlit.blend'))
b.ops.render.render(animation=True)


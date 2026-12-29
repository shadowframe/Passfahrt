import * as T from './three.js'
const scene=new T.Scene(),cam=new T.OrthographicCamera(),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xcbe9cf)
scene.add(new T.HemisphereLight(0xfff9ec,0xb4c9e8,1.85))
const sun=new T.DirectionalLight(0xffecc4,2.1)
sun.position.set(-16,28,12);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,far:90})
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;scene.add(sun)
const cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(1),cone=new T.ConeGeometry(1,1,7)
const mats=new Map()
function obj(g,color,x,y,z,w,h,d){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,flatShading:true}))
 const m=new T.Mesh(g,mats.get(color));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m
}
const box=(...v)=>obj(cube,...v)
let seed=23
function rand(){return (seed=seed*16807%2147483647)/2147483647}
function joint(parent,x=0,y=0,z=0){
 const node=new T.Group()
 node.position.set(x,y,z);parent.add(node)
 return node
}
function vox(parent,...args){
 const part=box(...args)
 parent.add(part)
 return part
}
// North is negative Z. The same centerline drives geometry and steering.
const length=240, obstacles=[]
function road(z){
 const t=T.MathUtils.clamp((-z-15)/210,0,1)
 return 13*Math.sin(4*Math.PI*t)*Math.sin(Math.PI*t)**2
}
const slope=z=>(road(z+.1)-road(z-.1))*5
box(0x87bd62,0,-.52,-120,160,1,400)
for(let z=-270;z<30;z++){
 const x=road(z+.5),a=Math.atan(slope(z+.5))
 function strip(color,offset,y,w,d){
  box(color,x+offset,y,z+.5,w,.014,d).rotation.y=a
 }
 strip(0xdac08a,0,0,11,1.8)
 strip(0x515764,0,.02,9,1.8)
 for(const s of [-1,1]){
  strip(0xfff6d5,s*4/Math.cos(a),.04,.12,1.8)
  if(z%10===0&&z<-15&&z>-225){
   box(0xfff5df,x+s*5.6,.47,z,.22,1,.22)
   box(0x252835,x+s*5.6,.77,z,.24,.25,.24)
  }
 }
 if(z%5===0)strip(0xfff7dc,0,.04,.14,2)
}
function house(x,z,roof,wall){
 const side=Math.sign(x)
 obstacles.push([x,z,3.55,3.5])
 box(wall,x,2,z,6,4,6)
 box(0x756453,x,.25,z,6.1,.5,6.1)
 for(let j=0;j<6;j++)box(roof,x,4+j*.38,z,7,.41,7-j*1.14)
 box(0x814338,x+1,5.9,z-1.6,.75,2,.8)
 box(0x754533,x-side*3,1.2,z,.2,2.4,1.3)
 box(0xe4c49a,x-side*4.9,0,z,4,.06,1.6)
 for(const s of [-1,1]){
  for(const [u,v,w,d] of [[-side*3,s*2,.24,1.3],[s*1.55,3,1.4,.24]]){
   box(0x473b38,x+u,2,z+v,w,1.6,d)
   box(0xffd57b,x+u,2,z+v,w===.24?.3:1.1,1.25,d===.24?.3:1)
  }
  box(0x448749,x-side*3.4,.43,z+s*2,.9,.9,1.7)
  for(let i=0;i<4;i++)box(i%2?0xff6856:0xffce33,x-side*3.4,.98,z+s*2+i*.38-.6,.24,.28,.24)
 }
}
for(const village of [0,-length]){
 for(const s of [-1,1])for(const offset of [-11,0,11]){
  house(10*s,village+offset,village?0x365877:0xbc4930,offset?0xffdda0:0xffeee0)
  for(const k of [-1,1]){
   const z=village+offset+k*4.4
   box(0x784327,s*6,.95,z,.15,2,.15)
   box(0xffdf74,s*6,2,z,.5,.55,.5)
   box(0x353942,s*6,2.35,z,.65,.15,.65)
  }
 }
}
for(let i=0;i<860;i++){
 const z=rand()*290-265,s=rand()<.5?-1:1,x=road(z)+s*(7+rand()*27)
 if((Math.abs(z)<17||Math.abs(z+240)<17)&&Math.abs(x)<15)continue
 const h=.7+rand()*1.25
 obstacles.push([x,z,.76,.76])
 box(0x71442b,x,h*.55,z,.5,h*1.1,.5)
 for(let j=0;j<3;j++){
  const a=h*(1.12-j*.22)
  obj(cone,[0x196449,0x248856,0x50a857][j],x,h*(1.5+j*.7),z,a,1.85*h,a)
 }
}
for(let i=0;i<1200;i++){
 const z=rand()*270-255,x=road(z)+(rand()<.5?-1:1)*(5.6+rand()*10)
 obj(stone,[0xffd33a,0xfffbe0,0x599a42][i%3],x,.08,z,.13,.18,.13)
}
// Batch static scenery by geometry and region.
const groups=new Map()
for(const m of [...scene.children]){
 if(!m.isMesh)continue
 const key=m.geometry.id+':'+Math.floor(m.position.z/24)
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(m);scene.remove(m)
}
const white=new T.MeshStandardMaterial({flatShading:true})
for(const batch of groups.values()){
 const mesh=new T.InstancedMesh(batch[0].geometry,white,batch.length)
 batch.forEach((m,i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix);mesh.setColorAt(i,m.material.color)})
 mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh)
}
scene.add(sun.target)
const hero=joint(scene),body=joint(hero,0,6),head=joint(body,0,6)
hero.scale.setScalar(.112)
const skin=0xffbc8e,hair=0x302425,ginger=0x47312b,teal=0x234366,gold=0xffbe24,boot=0x241e24
vox(body,teal,0,3,0,6,6,4)
vox(body,boot,0,1.8,0,6.3,1,4.4)
vox(body,gold,0,1.8,2.3,1.6,1.2,.4)
vox(head,skin,0,4,0,9,7,8)
vox(head,hair,0,4,-3,10,8,4)
vox(head,ginger,0,8,0,11,3,9)
vox(head,ginger,-2,6.5,4,6,2,1)
vox(head,0x9a443e,0,1.8,4.1,1,.45,.3)
const limbs=[]
for(const side of [-1,1]){
 const leg=joint(body,side*1.7,0),shin=joint(leg,0,-2.6)
 const arm=joint(body,side*4,4.8),elbow=joint(arm,0,-2.4)
 vox(leg,0x405e88,0,-1.3,0,2.6,3,2.7)
 vox(shin,0x405e88,0,-1.4,0,2.7,3,3)
 vox(shin,boot,0,-2.65,.5,2.9,1.5,4)
 vox(arm,teal,0,-1,0,2.3,3,3)
 vox(elbow,0xffe6af,0,-.7,0,2,2,2.5)
 vox(elbow,skin,0,-2,0,2,1.8,2)
 vox(head,hair,side*4.6,4,0,1.4,6,7)
 vox(head,boot,side*2,3.8,4.1,1.2,2.2,.4)
 vox(head,0xffffff,side*2,4.4,4.34,.55,.55,.2)
 limbs.push({side,leg,shin,arm,elbow})
}
let phase=0,motion=0,sprint=0
function animateWalk(dx,dz,dt,running){
 const dist=Math.hypot(dx,dz),moving=dist>1e-5
 const blend=1-Math.exp(-16*dt)
 motion+=(Number(moving)-motion)*blend
 sprint+=(Number(running&&moving)-sprint)*blend
 if(moving){
  const turn=Math.atan2(dx,dz)-hero.rotation.y
  hero.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*blend
 }
 phase+=dist*(3.7-1.05*sprint)
 const swing=Math.sin(phase)*motion,bounce=swing*swing
 body.position.y=6+bounce*(.35+.85*sprint)
 body.rotation.x=.06*motion+.23*sprint
 body.rotation.y=.12*swing
 head.rotation.x=-.26-body.rotation.x*.65+.045*Math.sin(clock.elapsedTime*3)
 head.rotation.y=-body.rotation.y*.7
 for(const {side,leg,shin,arm,elbow} of limbs){
  const beat=side*swing
  leg.rotation.x=beat*(.5+.39*sprint)-.16*motion
  shin.rotation.x=Math.max(0,side*Math.cos(phase))*motion*(.48+.65*sprint)
  arm.rotation.x=-beat*(.48+.52*sprint)+.36*sprint
  elbow.rotation.x=-.12-.85*sprint
 }
}

const keys=new Set()
onkeyup=e=>keys.delete(e.key.toLowerCase())
const canvas=r.domElement
const marker=new T.Mesh(new T.RingGeometry(.29,.38,40),new T.MeshBasicMaterial({color:0xffffff}))
marker.rotation.x=-Math.PI/2
marker.visible=false
scene.add(marker)
let finger=null,target=null
function stop(){
 finger=target=null
 marker.visible=false
}
function aim(x,y){
 const p=hero.position
 const dx=(2*x/innerWidth-1)*cam.right/cam.zoom
 const dz=(2*y/innerHeight-1)*cam.top/cam.zoom*Math.hypot(18,20)/18
 target={x:p.x+dx,z:p.z+dz}
 marker.position.set(target.x,.08,target.z)
 marker.visible=Math.hypot(dx,dz)>.2
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(finger||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 finger={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp,drag:false}
 if(!riding)aim(finger.x,finger.y)
}
canvas.onpointermove=e=>{
 if(finger?.id!==e.pointerId)return
 if(Math.hypot(e.clientX-finger.x,e.clientY-finger.y)>9)finger.drag=true
 if(finger.drag){finger.x=e.clientX;finger.y=e.clientY}
}
canvas.onpointerup=e=>{
 if(finger?.id!==e.pointerId)return
 if(finger.drag||e.timeStamp-finger.start>=230)stop()
 else finger=null
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(finger?.id===e.pointerId)stop()}
onblur=()=>{keys.clear();stop()}
head.scale.setScalar(.85)
vox(body,0xe6e1d3,0,4,2,1.8,4,.2)
vox(head,0x563a31,0,.9,4,7,1,.4)
hero.position.set(-1.6,.055,0)
// White rally bike, local forward +Z
const bike=joint(scene,.85,.05,0),frame=joint(bike)
const black=0x171b23,metal=0xa4adba,red=0xe02018,ivory=0xfff9ec
const part=(...a)=>vox(frame,...a)
const wheels=[]
function disc(parent,color,x,y,z,radius,depth,axis){
 const m=obj(new T.CylinderGeometry(radius,radius,depth,16),color,x,y,z,1,1,1)
 m.rotation[axis]=Math.PI/2;parent.add(m);return m
}
for(const s of [-1,1]){
 const wheel=joint(frame,0,.53,s*1.13)
 wheels.push(wheel)
 disc(wheel,black,0,0,0,.53,.27,'z')
 disc(wheel,metal,0,0,0,.39,.29,'z')
 disc(wheel,0x343941,0,0,0,.34,.31,'z')
 for(let j=0;j<6;j++)vox(wheel,metal,0,0,0,.32,.71,.034).rotation.x=j*Math.PI/6
 disc(wheel,0x666970,0,0,0,.18,.35,'z')
 part(0xedb449,s*.19,.98,1.02,.08,1.05,.08).rotation.x=-.24
 part(black,s*.2,.6,-.65,.09,.16,1.1)
 part(black,s*.54,1.62,.52,.25,.1,.15)
 part(black,s*.48,1.8,.61,.035,.38,.04)
 part(black,s*.49,1.99,.61,.19,.12,.08)
 disc(frame,black,s*.186,1.55,1.04,.185,.14,'x')
 disc(frame,0xffe6a2,s*.186,1.55,1.125,.144,.04,'x')
 part(red,s*.35,1.29,.49,.055,.14,.95).rotation.x=.32
}
part(0x484753,0,.77,0,.59,.63,.94)
part(metal,0,.47,.12,.64,.15,.86)
part(black,0,1.02,-.45,.52,.21,1.6)
part(ivory,0,1.35,.44,.69,.55,.91)
part(ivory,0,1.49,.89,.76,.53,.28)
part(0x7799ab,0,1.99,.81,.62,.62,.08).rotation.x=-.26
part(black,0,1.6,.53,1.12,.08,.08)
part(ivory,0,1.13,1.21,.39,.08,.73)
part(ivory,0,1.14,-1.02,.55,.15,.85)
part(red,0,1.14,-1.48,.41,.13,.09)
part(metal,.35,.92,-.94,.2,.24,.89).rotation.x=.19
bike.rotation.y=1.05
const $=id=>document.getElementById(id)
let riding=false,speed=0,dir=-1,lane=.85,zoom=1
function near(){return hero.position.distanceTo(bike.position)<3.35}
function toggle(){
 if(!riding&&!near())return
 stop();speed=0
 if(riding){
  scene.add(hero);hero.position.copy(bike.position);hero.position.x-=1.35
  hero.rotation.y=0;frame.rotation.z=0
  for(const l of limbs){l.leg.position.x=l.side*1.7;l.leg.rotation.z=0}
  riding=false
 }else{
  riding=true;frame.add(hero);hero.position.set(0,.52,-.32);hero.rotation.y=0
  body.position.y=6;body.rotation.set(.24,0,0);head.rotation.set(-.35,0,0)
  for(const l of limbs){
   l.leg.position.x=l.side*3.1;l.leg.rotation.set(-1.22,0,l.side*.18)
   l.shin.rotation.x=1.46;l.arm.rotation.x=-1.52;l.elbow.rotation.x=-.5
  }
  if(bike.position.z<=-length)dir=1
  if(bike.position.z>=0)dir=-1
  bike.rotation.y=dir<0?Math.PI:0
 }
}
$('action').onclick=toggle
onkeydown=e=>{if(e.key.toLowerCase()==='e'&&!e.repeat)toggle();keys.add(e.key.toLowerCase())}
$('home').onclick=()=>{
 if(riding)toggle()
 stop();hero.position.set(-1.6,.055,0);bike.position.set(.85,.05,0)
 bike.rotation.y=1.05;dir=-1;lane=.85
}
function free(x,z){
 return z>-254&&z<14&&Math.abs(x-road(z))<17&&!obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
onresize=()=>{
 const aspect=innerWidth/innerHeight,v=Math.max(7.5,6.6/aspect)
 Object.assign(cam,{left:-v*aspect,right:v*aspect,top:v,bottom:-v,near:.1,far:120})
 cam.updateProjectionMatrix();r.setPixelRatio(Math.min(1.6,devicePixelRatio));r.setSize(innerWidth,innerHeight)
};onresize()
const clock=new T.Clock(),down=(k,a)=>keys.has(k)||keys.has('arrow'+a)
function drive(dt){
 const b=bike.position
 let input=down('s','down')-down('w','up')
 if(finger)input=finger.y<innerHeight*.5?-1:1
 const remaining=input<0?length+b.z:-b.z
 const requested=input*Math.min(26,Math.sqrt(Math.max(0,remaining)*24))
 speed+=T.MathUtils.clamp(requested-speed,-dt*18,dt*18)
 if(Math.abs(speed)>.01)dir=Math.sign(speed)
 b.z=T.MathUtils.clamp(b.z+speed*dt,-length,0)
 if((b.z===0&&speed>0)||(b.z===-length&&speed<0))speed=0
 const steer=finger?T.MathUtils.clamp((finger.x/innerWidth-.5)*3,-1,1):down('d','right')-down('a','left')
 lane+=((steer?steer*2.85:-dir*1.1)-lane)*(1-Math.exp(-dt*4))*Math.min(1,Math.abs(speed)/4)
 b.x=road(b.z)+lane
 bike.rotation.y=(dir<0?Math.PI:0)+Math.atan(slope(b.z))
 frame.rotation.z=dir*T.MathUtils.clamp((slope(b.z+2)-slope(b.z-2))*speed**2*.003,-.37,.37)
 for(const wheel of wheels)wheel.rotation.x+=Math.abs(speed)*dt/.53
}
r.setAnimationLoop(()=>{
 const dt=Math.min(.06,clock.getDelta())
 if(riding)drive(dt)
 else{
 const p=hero.position,oldX=p.x,oldZ=p.z
 let dx=down('d','right')-down('a','left'),dz=down('s','down')-down('w','up')
 if(dx||dz)stop()
 if(finger&&(finger.drag||performance.now()-finger.start>=230))aim(finger.x,finger.y)
 if(target){
  dx=target.x-p.x;dz=target.z-p.z
  if(Math.hypot(dx,dz)<(finger?.drag ? .25 : .035)){dx=dz=0;if(!finger)stop()}
 }
 const distance=Math.hypot(dx,dz)
 const running=keys.has('shift')||Boolean(finger&&performance.now()-finger.start>=400)
 const step=Math.min(1,(running?6:3.3)*dt/(distance||1))
 if(free(p.x+dx*step,p.z))p.x+=dx*step
 if(free(p.x,p.z+dz*step))p.z+=dz*step
 if(target&&!finger&&p.x===oldX&&p.z===oldZ)stop()
 animateWalk(p.x-oldX,p.z-oldZ,dt,running)
 }
 const p=riding?bike.position:hero.position
 const k=Math.abs(speed)/26
 if(riding&&Math.abs(speed)<.05)frame.rotation.z=0
 zoom+=((riding?1.48+k*.27:1)-zoom)*(1-Math.exp(-4*dt))
 cam.zoom=1/zoom;cam.updateProjectionMatrix()
 const look=riding?speed*.23:0
 cam.position.set(p.x,18,p.z+20+look);cam.lookAt(p.x,0,p.z+look)
 sun.position.set(p.x-16,28,p.z+12);sun.target.position.set(p.x,0,p.z)
 $('place').textContent=p.z>-16?'Wiesental':p.z<-224?'Bergheim':'Passstraße'
 $('bar').style.width=T.MathUtils.clamp(-p.z/length*100,0,100)+'%'
 $('meter').textContent=riding?'DESERT X　'+Math.round(Math.abs(speed)*3.6)+' KM/H':'◆　ZU FUSS'
 $('action').hidden=!riding&&!near()
 $('action').textContent=riding?'Absteigen':'DesertX · Aufsteigen'
 $('tip').textContent=riding?'Oben ↑  ·  Unten ↓  ·  Loslassen bremst':near()?'Tippen zum Gehen · Halten zum Rennen':'Zur Ducati: '+Math.round(p.distanceTo(bike.position))+' m '+(bike.position.z<p.z?'↑':'↓')
 r.render(scene,cam)
})

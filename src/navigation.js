import {garage,onPortal} from './garage-plan.js'
import {fish} from './fish-plan.js'
import {walking,eyeHeight,walkDefaults} from './walking.js'
import {inLot,lotWest,lotEast,rimZ} from './lot-plan.js'
import {turn,noticeLine} from './bend-plan.js'
import {gym,ridge,trackStone} from './site.js'
import {trails} from './trails.js'
import {clamp,mix,smooth,levelAt,south,H,S,northGate,entry,gateLevel,safePoint,walkable,obstacle} from './site.js'
const at=(u,v,h)=>{let [x,z]=south(u,v);return [x,S+h,z]}
function point(name,x,z,a,b,h=3,hint='',lens){return {name,x,z,a,b,h,hint,lens}}
const poolAt=(u,v,h)=>{const [x,z]=fish(u,v);return [x,H+h,z]}
function courtyard(name,u,v,a,b,h,hint){return point(name,...south(u,v),...south(a,b),h,hint)}
export const stops=[
 point('南校门',...entry(-.523,16.042),...entry(-.17,0),4.512,'正门 五堰北街 西北门'),
 courtyard('校门内侧',-34,89,-43,38,11.2),
 courtyard('雕塑广场',6.29,68.1,4.35,57.65,3.61,'体育雕塑'),
 courtyard('弧形楼前',-37.65,63.2,-57,47,7.6,'习德楼 行政楼'),
 courtyard('尖顶楼',-25,66,-43.3,30.41,14.42,'塔楼'),
 courtyard('南区教学广场',5,30,3,-35,9,'南区操场'),
 courtyard('科技楼',-4,2,-15,-32.42,11.1,'天文台 圆顶 信息楼 教学楼'),
 courtyard('西侧教学楼',-4,18,-46.81,-6.1,9.214,'习真楼 A栋 高二'),
 courtyard('东侧教学楼',9,-12,37.2,0,10.824,'习美楼 C栋'),
 courtyard('南区食堂',13.7,61.8,32,59,6.38,'春华园'),
 courtyard('园中水池',-9.9,90,3,86,1.58,'花园 源苑 思源苑'),
 courtyard('南区生活区',55.3,35.67,104.531,15.953,14.254,'宿舍 还建教室 生活区停车场'),
 point('原体育馆',...gym(-3.15,63.197),...gym(0,30.246),14.462,'老体育馆'),
 point('林荫坡道',8.824,108.52,10.373,58.24,6.349,'西侧道路 上坡 大坡 操场 原体育馆',56.5),
 point('林中红顶',-45,19,-57.66,110.554,44.15,'红顶亭 亭子 山顶'),
 point('蓝色跑道',58,38,-20,5,5,'运动场 田径场'),
 point('足球场中圈',0,0,0,-58,6,'草坪 主席台'),
 point('看台正面',-4,-28,0,-59,6.9,'大屏'),
 point('看台侧阶梯',-68.7,-46.43,-68.7,-67,6,'台阶 文华楼'),
 point('看台上层',-36.01,-64,-4,14,-4.9,'观众席'),
 point('体育中心',-59,21,-89,-21,5.4,'新馆'),
 point('屋顶篮球场',-129,24,-104,-46,2.3,'球场'),
 point('屋顶小球场',-132,-45,-107,-61,3,'羽毛球场'),
 point('楼间网球场',-128.5,-79.8,-130,-107,1.094,'网球 文华楼 连廊',54.3),
 point('北区食堂',-149.61,25.52,-165,-3,6.34,'弧顶 秋实园 秋实楼'),
 point('北区教学广场',-202.54,-72,-202.5,-112,8.22,'高三部 北区操场 小广场 梦苑'),
 point('北区教学楼',-208,-71,-245,-83,10.72,'高三教学楼'),
 point('北区连廊',-208.5,-85,-199,-115,8.23,'高三部 连廊'),
 point('北校门',...northGate(4.606,13.991),...northGate(5.404,.217),5.002,'北京北路 北门 东山路 东北门 北侧校门',63.1),
 courtyard('圆窗花廊',19,86.5,11.7,86.5,1.86,'花墙 源苑 园林'),
 courtyard('林下小亭',-17,90,-10,94,2,'伞亭'),
 courtyard('习善楼',-55,-13,-84,1,10,'B栋 高一 连廊 智苑'),
 point('体育馆大台阶',39,33,43,65,7.54,'原体育馆 运动场入口'),
 courtyard('源苑题石',-21.9,77.12,-18.15,79.86,.62,'卧石 园景 位置推定'),
 courtyard('智苑题石',-104.63,29.15,-100.31,27.98,.56,'卧石 B栋楼后 位置推定'),
 point('梦苑题石',-228.48,-66.23,-233.032,-66.6,.57,'卧石 高三部 位置推定'),
 point('文华楼',-76,-40,-83.48,-76,20.2,'看台后 楼间网球场'),
 courtyard('习德楼台阶',-38.3,41.414,-61.18,36.81,3.52,'门廊 内院'),
 courtyard('教学内院',-59.763,37.706,-80.11,33.622,8.641,'中庭 穿越一中'),
 point('北区六角亭',-305.726,-91.453,-311.58,-85.7,2.069,'环形园路 推定'),
 courtyard('生活区高台',98.63,25.923,101.42,2.734,10.943,'连廊 拱窗 层台 南区宿舍 位置推定'),
 point('高三部鱼池',...fish(4.454,5.404),...fish(.89,-6.726),2.052,'高三校区 池塘 小池塘 小鱼塘 小水池 喷泉 假山 梦苑',47.4),
 point('鱼池旁银杏园',...fish(-16.297,18.468),...fish(-17.23,7.68),3.36,'银杏 高三 叠石 小花园'),
 point('智苑环形仪器',...gym(-4.164,72.884),...gym(1.251,66.918),2.44,'浑天仪 原体育馆 环形仪器雕塑'),
 point('智苑日晷',...gym(22.318,45.566),...gym(22.797,42.21),1.197,'日晷 常春藤 位置推定'),
 point('池畔题石',...fish(.416,5.006),...fish(-3.37,-4.15),.957,'高三部 池塘 题字 喷头 假山',30.1),
 point('鱼池花阶',...fish(-8.275,28.555),...fish(3.737,-6.707),3.116,'高三部 小池塘 三层台阶 花坛',21.42),
 point('天道酬勤石',-19.37,55.785,-35.036,51.338,1.798,'田径场 操场 北区 上坡 校训石',43.4),
 point('坡下转弯处',17.838,173.117,9.336,134.29,4.069,'林荫坡道 上坡 智苑 体育馆',51.4),
 point('北门门卫室',...northGate(-.664,-9.483),...northGate(-5.466,-4.371),1.132,'保安亭 外卖室 取餐',60),
 point('北门立石',...northGate(-1.048,-8.25),...northGate(-3.22,-18.147),1.827,'石碑 电瓶车 小树林',50),
 point('北门长下坡',...northGate(16.61,-12.948),-285.22,-73.027,-5.499,'下坡 进校 上坡 高三 山墙 分行 围栏',58),
 point('林间望高三楼',-295.241,-93.209,-264.241,-78.649,-1.228,'高三部 坡道 护栏',52.31),
 point('北门外下坡',...northGate(.071,-.411),...northGate(12.81,17.61),-2.016,'东山路 校门外 北校门',57),
 point('高三部侧入口',-196.103,21.745,-219.103,-19.611,-.502,'坡下 教学楼 侧门 鱼池 秋实园',47),
 point('高三部球场入口',-153.384,-32.294,-142.43,-46.611,1.471,'篮球场 倒计时 高考',46.5),
 point('高三部正入口',-152.08,31.621,-153.62,1.867,3.875,'正门 教学楼 秋实园',49),
 point('秋实园餐厅',-173.664,-39.443,-182.377,-24.768,4.741,'高三食堂 一楼 二楼 三楼报告厅 小卖部 外楼梯',61.6),
 point('秋实园楼梯',-176.196,-26.422,-190.877,-26.218,4.267,'小卖部 高三 食堂',54),
 point('楼上小卖部',-190.209,-26.781,-194.474,-26.64,1.851,'秋实园 高三食堂 二层',61),
 point('体育馆玻璃连廊',...gym(21.262,-35.273),...gym(21.099,-22),1.839,'原体育馆 通道 山坡 玻璃 运动场',60),
 point('连廊下行',...gym(21.087,-6.64),...gym(21.117,3.079),1.176,'原体育馆 高一 智苑 走廊',62),
 point('乒乓球馆',...gym(-21.441,-23.6),...gym(-21.329,-12.96),2.511,'高一 后花园 乒乓球室 小道',61),
 point('乒乓球台',...gym(-21.498,-11.496),...gym(-21.123,-4.111),.382,'乒乓球馆',62),
 point('体育馆侧道',...gym(-25.832,-18.336),...gym(-25.832,-2.862),.183,'高一 后花园 乒乓球馆 小道 林带',62),
 point('高一楼后花园',...gym(-3.238,70.016),...gym(-1.072,47.17),3.584,'小花园 智苑 原体育馆 浑天仪 高一',60),
 point('智苑小鱼塘',22.921,154.903,22.357,143.797,3.352,'高一教学楼后 智苑 小池塘 鱼池 鱼塘 假山 瀑布 推拉门',52),
 point('智苑推拉门',11.583,152.189,23.284,148.479,1.185,'高一 楼后花园 铁门 栅栏 鱼塘 唯一入口 平路 平地',63),
 point('旧楼公告栏',...noticeLine(2.718,6.89),...noticeLine(0,.06),1.99,'公告 老房子 弯道 南门 家属楼',60),
 point('坡下旧楼',...turn(46.254,-.338),...turn(29.029,8.18),6.43,'公告栏 习德楼 弯道 老楼',61),
 point('楼间小花园',...south(-66.455,16.669),...south(-67.072,3.661),.697,'高一 高二 习真楼 习善楼 楼间 草坪 弯曲小道',60),
 point('体育馆山侧',...gym(21.103,31.469),...gym(23.357,17.921),6.012,'山林 修坡 玻璃连廊',66),
 point('生活区小卖部',...south(60.838,13.382),...south(60.62,1.454),2.176,'小棚子 生活区 习美楼 连棚',58),
 point('春华园侧梯',...south(29.146,87.129),...south(41.383,84.531),2.783,'高一 食堂出口 楼梯',60),
 point('春华园楼上出口',...south(62.485,84.238),...south(51.08,84.296),1.228,'高一 食堂 春华园 走下楼',61),
 point('体育中心地下车库',-111.4,41.58,-113.05,26.81,2.142,'停车场 地下停车场 停车位 篮球场下 车库入口 车场 仅外观',62),
 point('跑道边台阶',-81.45,47.189,-87.996,39.381,2.239,'体育中心 停车场 侧阶',60)
]
export function area(x,z){
 // The closest stop wins only in a small radius. This prevents one
 // attraction from naming an entire block or the other side of a road.
 let landmark,dist=2.87**2
 for(const p of stops){
   const d=(x-p.x)**2+(z-p.z)**2
   if(d<dist){dist=d;landmark=p}
 }
 if(landmark)return landmark.name
 const [u,v]=south.back(x,z)
 const [c,d]=fish.back(x,z)
 const road=ridge.sample(x,z)
 if(road&&road.d>-6.1&&road.d<5.4)return '高三部 · 北门坡道'
 if(x< -287&&z< -102){const [a,b]=northGate.back(x,z);if(a<23&&b> -10)return b>6?'东山路 · 北校门':a< -2.5?'北门门卫室':'北校门'
 if(a<18&&b< -11)return b< -20?'立石后的林间小径':'北门立石'}
 if(x< -261&&x> -302&&z<28&&z> -116)return '高三部 · 北门坡道'
 if(c> -26&&c<20.4&&d> -12.121&&d<30.277)return c< -14.28?'高三部 · 银杏园':'高三部 · 鱼池'
 if(x< -15.55&&x> -39.78&&z>47.96&&z<59.61)return '天道酬勤石'
 if(x>13.4&&x<25.39&&z>147.14&&z<152.27)return x<19.67?'智苑 · 推拉门':'智苑 · 池边平路'
 if(z>56.22&&z<193&&x>1.43&&x<29.81&&Math.abs(x-(9+Math.max(z-131,0)*.241))<5.62)return '林荫坡道'
 if(x<-271)return '北侧校门'
 if(x> -201&&x< -192&&z>15&&z<26)return '高三部 · 侧入口'
 if(x> -159&&x< -144&&z>9.84&&z<36.72)return '高三部 · 正入口'
 if(x> -151&&x< -138.31&&z> -51.57&&z< -39.94)return '高三部 · 球场入口'
 if(x> -195&&x< -179.71&&z< -24.03&&z> -29.39)return x< -190?'秋实园 · 楼上小卖部':'秋实园 · 外楼梯'
 if(x> -200&&x< -155.23&&z> -38.33&&z<16.29)return '秋实园 · 高三食堂'
 if(x<-140)return z< -94||z< -45&&x< -232?'高三教学楼':z>17?'高三部 · 入口道路':'北区教学广场'
 if(x< -119.8&&x> -139.8&&z< -75&&z> -110.6)return '楼间网球场'
 if(Math.abs(x-garage.mid)<1.1&&z>40.8&&z<48.4)return '体育中心地下车库'
 if(inLot(x,z))return z<35.5&&onPortal(x)?'地下车库 · 入口止步':'体育中心 · 车库前场'
 if(x>=lotWest&&x<=lotEast&&z>=rimZ(x)&&z<rimZ(x)+8.4)return '体育中心 · 车库旁坡道'
 if(x> -88.07&&x< -84.656&&z>34.932&&z<47.731)return '跑道边台阶'
 if(x<-88.7&&z<34&&z>-75)return z< -40?'体育中心 · 羽毛球场':'体育中心 · 屋顶篮球场'
 if(z<-74&&x<-49)return '北区教学楼'
 if(z<-51&&x>-67&&x<47)return '田径场 · 看台'
 if(z<58&&x<105)return Math.abs(x)<53&&Math.abs(z)<34?'足球场':'蓝色跑道'
 const [a,b]=gym.back(x,z)
 if((a< -24.658&&a> -27.06&&b>=-22.03&&b<19.24)||(a< -18.89&&a>=-24.658&&b>16.598&&b<33.93))return '原体育馆 · 林间小道'
 if(a< -18.084&&a> -24.658&&b>=-24.39&&b<=16.598)return '原体育馆 · 乒乓球馆'
 if(a< -23.99&&a> -30.21&&b>=-25.2&&b<40)return '体育馆侧道'
 if(a>18.66&&a<23.51&&b>=-33&&b<37.8)return '原体育馆 · 玻璃连廊'
 if(a< -11.347&&a> -23.81&&b>47.29&&b<61.394)return '智苑 · 小鱼塘'
 if(a>=-17.66&&a<=26.63&&b>36&&b<=80)return '原体育馆 · 智苑'
 if(z<149&&x>18&&x<63)return '原体育馆'
 const [alley,front]=turn.back(x,z)
 if(alley>1&&alley<47.39&&front>-1.2&&front<23.72)return alley>30?'旧楼公告栏':'坡下旧楼'
 if(u<-103||x<39)return '林荫坡道'
 if(u> -80.4&&u< -54.071&&v>-25.37&&v<23.316)return '楼间小花园'
 if(v>94&&u<-20)return '南校门'
 if(v>77&&u>-23&&u<31)return '园中水池'
 if(u<29&&u>-26&&v>38&&v<77)return '雕塑广场'
 if(u<-51&&v>19)return '弧形楼前'
 if(u<-29&&v>24)return '尖顶楼'
 if(v>82.15&&v<88.93&&u>30&&u<65)return '春华园 · 出口楼梯'
 if(u>72)return '南区生活区'
 if(v>41&&u>30)return '南区食堂'
 if(u>53&&u<70&&v>-23&&v<6)return '生活区小卖部'
 if(v<-22)return '科技楼'
 return '南区教学广场'
}
export const tour=[
 ['南校门',at(-32.15,128,-1.411),at(-32.68,118,-1.27),at(-34,100,3.16)],
 // Keep the travelling camera on the plaza side of the tree seat at (9.94, 68.97).
 ['雕塑广场',at(16.5,61.4,5.46),at(4.35,67.3,3.48),at(4.35,57.65,3.63)],
 ['教学广场',at(15,25,6),at(-13,22,4),at(-10,-37,12)],
 ['尖顶与圆顶',at(28,136,66),at(-12,124,55),at(-21,16,8)],
 ['山间体育馆',[24,20,185],[38,14,176],[41,2,119]],
 ['穿过林荫坡道',[9.27,-5.85,118],[8.61,-3.385,94],[9.68,-.06,62],56],
 ['天道酬勤',[-13.826,1.874,55.26],[-21.117,1.767,55.87],[-34.612,1.757,51.826],43,[trackStone[0],1.31,trackStone[1]]],
 ['蓝色跑道',[80,6,34],[60,5,40],[-54,4,-17]],
 ['彩色看台',[-10,3,-19],[9,3,-19],[0,6.4,-59]],
 ['体育中心',[-35,5,26],[-47,3,19],[-92,6,-12]],
 ['屋顶球场',[-95,35,45],[-121,29,44],[-116,12,-35]],
 ['北区教学广场',[-183,14,-43],[-207,14,-44],[-210,20,-109]],
 ['高三部鱼池',poolAt(8.443,2.108,2.532),poolAt(2.942,5.101,2.013),poolAt(.151,-6.601,2.446),48],
 ['题石与倒影',poolAt(1.205,5.067,2.088),poolAt(.141,5.034,1.556),poolAt(-3.138,-4.201,1.211),29],
 ['运动区全景',[-80,86,183],[-32,77,171],[-55,23,0]],
 ['南北校区全景',[260,273,325],[300,285,240],[-13,8,58]],
 ['林下水景',at(-9.8,91,2.23),at(-10.8,87.5,2.74),at(7,86.5,1.72)]
]
export const northAngle=Math.atan2(-.968,-.251)
// Keep the feet at the same safe landing. Centre the lettering that
// would otherwise fall outside a phone's narrow horizontal field of view.
stops[3].closeUp=[...south(-59.53,56.57),8.382,55]
stops[9].closeUp=[...south(30.58,64.54),3.585,48]
stops[47].closeUp=[...trackStone,1.31,43.4]
stops[55].closeUp=[-143.92,-46.1,2.1,54]
stops[57].closeUp=[-170.677,-24.848,3.31,61.6]
// Even at 16:9, leave some room on the right for the door of 秋实园.
function reframe(p,aspect){
 if(!p?.closeUp)return p
 const [a,b,h,lens]=p.closeUp
 const wide=smooth(.83,p===stops[57]?2.52:1.56,aspect)
 if(wide===1)return p
 return {...p,a:mix(a,p.a,wide),b:mix(b,p.b,wide),h:mix(h,p.h,wide),lens:aspect<=1.14?lens:p.lens}
}
const eye=eyeHeight, pitchLimit=1.53
export function createNavigator(camera,onchange){
 const s={mode:'orbit',x:0,y:1.66,z:0,yaw:0,pitch:0,fov:58,look:[0,0,0],distance:140,step:0,progress:0,paused:false,home:true,route:-1,walked:0,speed:1}
 const keys=new Set(),stick={x:0,y:0,lift:0},history=[]
 const preferences={...walkDefaults}
 let interrupted=null
 const walker=walking(s,keys,stick,preferences,move)
 function clear(){keys.clear();stick.x=stick.y=stick.lift=0;walker.stop();stick.cancel?.()}
 function aim(eyePos,target){
  const [x,y,z]=eyePos,dx=target[0]-x,dy=target[1]-y,dz=target[2]-z
  Object.assign(s,{x,y,z,yaw:Math.atan2(dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz)),distance:Math.hypot(dx,dy,dz),look:target.slice()})
 }
 function home(){
  clear();interrupted=null;s.mode='orbit';s.home=true;s.route=-1;s.lift=camera.aspect<1.08?0:.24
  if(camera.aspect<1.08){aim([98,135,207],[-61,12,-10]);s.fov=56}
  else {aim([-35.8,113.5,235.2],[-64.49,6,0]);s.fov=clamp(43*1.778/camera.aspect,42.64,59)}
  onchange?.(s)
 }
 function changeMode(mode){s.mode=mode;if(mode!=='tour')s.route=-1;s.home=false;clear();onchange?.(s)}
 function land(x,z,dir,tilt=0,limit=9){
  const pos=safePoint(x,z,limit)
  if(!pos)return false
  ;[s.x,s.z]=pos;s.y=levelAt(s.x,s.z)+eye;s.yaw=dir??s.yaw;s.pitch=tilt;s.fov=preferences.fov
  walker.reset()
  interrupted=null
  history.length=0;history.push(pos)
  changeMode('walk');return true
 }
 function visit(i){
  const stop=typeof i==='number'?stops[i]:i
  let p=reframe(stop,camera.aspect)
  if(p===stops[0]&&camera.aspect<.92)p=point('南校门',...entry(0,Math.min(37,15.9/camera.aspect)),...entry(),4.55)
  if(p===stops[28]&&camera.aspect<1.05){
    // Portrait framing includes the pier, the main gap and enough street
    // to walk in, instead of facing a cropped inscription.
    p=point('北校门',...northGate(4.119,15.034),...northGate(-.86,.156),6.006,'',61.8)
  }
  if(p===stops[75]&&camera.aspect<.78){
    // Leave both jambs in view on a phone, while facing straight down the lane.
    const distance=clamp(5.85/camera.aspect,8.1,14.72)
    p=point(p.name,garage.mid,garage.front+distance,garage.mid,24.64,1.45,'',62)
  }
  if(!p)return false
  const xy=safePoint(p.x,p.z,9)
  if(!xy)return false
  const [x,z]=xy
  const ok=land(x,z,Math.atan2(p.a-x,z-p.b),Math.atan2(p.h-eye+(p.name==='南校门'?gateLevel-levelAt(x,z):0),Math.hypot(p.a-x,p.b-z)))
  if(ok&&p.lens){
   s.fov=camera.aspect>1.14?p.lens:Math.min(78,p.lens*1.41)
   // Fit both jambs and the countdown from one position, even on a tall phone.
   if(stop===stops[55])s.fov=clamp(360/Math.PI*Math.atan(.414/camera.aspect),s.fov,96)
  }
  return ok
 }
 function back(){
  if(s.mode!=='walk'||history.length<2)return false
  const idx=Math.max(0,history.length-6)
  ;[s.x,s.z]=history[idx];history.splice(idx+1);s.y=levelAt(s.x,s.z)+eye;clear();walker.reset();return true
 }
 function guide(i=0){
  interrupted=null
  s.route=-1;s.step=(i+tour.length)%tour.length;s.progress=0;s.paused=false;s.fov=camera.aspect<1?67:55
  updateShot(0);changeMode('tour')
 }
 function follow(i=0){
  interrupted=null
  s.route=(i+trails.length)%trails.length;s.progress=0;s.paused=false;s.fov=camera.aspect<1?77:64
  updateShot(0);changeMode('tour')
 }
 function updateShot(dt){
  dt*=s.speed
  if(s.route>=0){
    const path=trails[s.route]
    if(!s.paused)s.progress=Math.min(1,s.progress+dt/path.duration)
    ;[s.x,s.y,s.z,s.yaw,s.pitch,s.walked]=path.pose(s.progress)
    if(s.progress>=1&&!s.paused){s.paused=true;onchange?.(s)}
    return
  }
  if(!s.paused)s.progress+=dt/10.5
  if(s.progress>=1){guide(s.step+1);return}
  const [,a,b,c,lens,focus]=tour[s.step],k=smooth(0,1,s.progress)
  if(lens)s.fov=camera.aspect>1?lens:Math.min(76,lens*1.416)
  const pos=a.map((v,j)=>mix(v,b[j],k))
  if(focus){
    const wide=smooth(.97,2.3,camera.aspect)
    aim(pos,focus.map((v,j)=>mix(v,c[j],wide)))
  }else aim(pos,c)
 }
 function toggleTour(){
  if(s.mode!=='tour'){
   if(!interrupted)return guide()
   const saved=interrupted
   interrupted=null
   Object.assign(s,saved,{paused:false})
   updateShot(0);changeMode('tour')
   return
  }
  if(s.paused&&s.progress===1)s.progress=0
  s.paused=!s.paused
  onchange?.(s)
 }
 function mode(m){
  if(m==='tour')return toggleTour()
  if(m===s.mode)return
  const resume=s.mode==='tour'?tourState():interrupted
  if(m==='walk'){
   if(s.home)return visit(0)
   const [x,z]=s.mode==='orbit'?[s.look[0],s.look[2]]:[s.x,s.z]
   // Switching from the air can start above a wide roof. A map pin still requires an exact safe point.
   if(!land(x,z,s.yaw,0,400))return false
  }else if(m==='orbit'){
   s.lift=0
   if(s.y-levelAt(s.x,s.z)<20){
    s.look=[s.x,levelAt(s.x,s.z)+5,s.z];s.distance=126;s.pitch=-.65
   }else{
    s.pitch=clamp(s.pitch,-1.53,-.24)
    const d=clamp((s.y-levelAt(s.x,s.z)-3)/-Math.sin(s.pitch),40,320),t=d*Math.cos(s.pitch)
    s.look=[clamp(s.x+t*Math.sin(s.yaw),-343,260),s.y+d*Math.sin(s.pitch),clamp(s.z-t*Math.cos(s.yaw),-160,315)];s.distance=d
   }
   s.fov=53;changeMode(m)
  }else {if(s.mode==='orbit')s.pitch+=s.lift*smooth(52,246,s.distance);s.fov=64;changeMode('fly')}
  interrupted=resume
  return true
 }
 function manual(){
  if(s.mode==='tour'){
    // Keep the key that interrupted the tour down until its real keyup.
    const pressed=[...keys]
    mode('fly')
    for(const key of pressed)keys.add(key)
  }
  s.home=false
 }
 function turn(dx,dy){
  manual()
  const orbit=s.mode==='orbit'
  s.yaw+=dx;s.pitch=clamp(s.pitch+dy,-pitchLimit,orbit?-.105-s.lift*smooth(52,246,s.distance):pitchLimit)
 }
 function move(x,z){
  const steps=Math.ceil(Math.hypot(x,z)/.115)
  for(let i=0;i<steps;i++){
    const a=s.x+x/steps,b=s.z+z/steps,y=levelAt(s.x,s.z)
    if(walkable(a,b,y)){s.x=a;s.z=b}
    else if(walkable(a,s.z,y))s.x=a
    else if(walkable(s.x,b,y))s.z=b
    else break
  }
  const [a,b]=history.at(-1)||[s.x,s.z]
  if(Math.hypot(s.x-a,s.z-b)>.62){history.push([s.x,s.z]);if(history.length>100)history.shift()}
 }
 function shift(right,forward,up=0){
  manual()
  let c=Math.cos(s.yaw),k=Math.sin(s.yaw),a=c*right+k*forward,b=k*right-c*forward
  if(s.mode==='orbit'){
   s.look[0]=clamp(s.look[0]+a,-345,270);s.look[2]=clamp(s.look[2]+b,-164,320)
   s.look[1]=levelAt(s.look[0],s.look[2])+6
  }else if(s.mode==='walk')move(a,b)
  else {
   const steps=Math.max(1,Math.ceil(Math.hypot(a,b,up)/.18))
   for(let j=0;j<steps;j++){
    const x=clamp(s.x+a/steps,-350,335),z=clamp(s.z+b/steps,-225,376)
    const y=clamp(s.y+up/steps,levelAt(x,z)+.96,560)
    const wall=obstacle(x,z,y-eye,.14)
    if(wall?.type!=='building'&&wall?.type!=='link'&&wall?.type!=='garage'&&wall?.type!=='garage-wall'){s.x=x;s.z=z;s.y=y}
    else if(up>0)s.y=Math.min(560,s.y+up/steps)
    else break
   }
  }
 }
 function zoom(delta){
  manual()
  if(s.mode==='orbit'){s.distance=clamp(s.distance*Math.exp(delta),24,784);s.pitch=Math.min(s.pitch,-.105-s.lift*smooth(52,246,s.distance))}
  else if(s.mode==='fly')shift(0,-delta*36*Math.cos(s.pitch),-delta*36*Math.sin(s.pitch))
  else walker.zoom(s.fov+delta*35)
 }
 function update(dt){
  const axis=(a,b)=>+keys.has(a)-keys.has(b)
  if(s.mode==='tour')updateShot(dt)
  const dx=axis('ArrowRight','ArrowLeft'),dy=axis('ArrowUp','ArrowDown')
  if(dx||dy)turn(dt*dx*1.5,dt*dy*1.1)
  let x=axis('KeyD','KeyA')+stick.x,z=axis('KeyW','KeyS')+stick.y,y=axis('KeyE','KeyQ')+stick.lift
  const boost=keys.has('ShiftLeft')||keys.has('ShiftRight')
  if(s.mode==='walk')walker.tick(dt,x,z,boost)
  else if(x||y||z){
   const speed=s.mode==='orbit'?s.distance*.47:18
   const d=(boost?2.24:1)*speed*dt/Math.max(1,Math.hypot(x,z))
   shift(x*d,z*d,y*d)
  }
  if(s.mode==='orbit'){
   const d=s.distance*Math.cos(s.pitch)
   s.x=s.look[0]-d*Math.sin(s.yaw);s.z=s.look[2]+d*Math.cos(s.yaw)
   s.y=s.look[1]-s.distance*Math.sin(s.pitch)
   const floor=levelAt(s.x,s.z)+2.5
   let min=floor
   for(let i=0;i<3;i++){
    const wall=obstacle(s.x,s.z,min-eye,.44)
    if(!wall||wall.type!=='building'&&wall.type!=='link')break
    min=Math.max(min,wall.y1+3)
   }
   s.y=Math.max(s.y,min)
  }
  camera.position.set(s.x,s.y,s.z)
  camera.rotation.set(s.pitch+(s.mode==='orbit'?s.lift*smooth(52,246,s.distance):0),-s.yaw,0,'YXZ')
  let near=clamp((s.y-levelAt(s.x,s.z))*.014,.115,1.6)
  if(camera.near!==near||s.fov!==camera.fov){camera.fov=s.fov;camera.near=near;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld()
 }
 function view(from,to,fov=55){interrupted=null;aim(from,to);s.fov=fov;changeMode('fly');update(0)}
 // A tour bookmark is independent of the short footstep trail (R).
 function tourState(source=s){
  const {route,step,progress,speed,fov}=source
  return {route,step,progress:progress===1?0:progress,speed,fov}
 }
 function snapshot(){
  return {pose:{...s,look:s.look.slice()},interrupted,
    steps:s.mode==='walk'?history.slice():[],zoomed:s.mode==='walk'&&walker.zoomed()}
 }
 function validTour(p){
  return p&&Number.isInteger(p.route)&&p.route>=-1&&p.route<trails.length&&
   Number.isInteger(p.step)&&!!tour[p.step]&&Number.isFinite(p.progress)&&p.progress>=0&&p.progress<=1&&
   [1,1.5,2,.75].includes(p.speed)&&Number.isFinite(p.fov)&&p.fov>=1&&p.fov<=110
 }
 function restore(saved){
  const p=saved?.pose,steps=saved?.steps??[]
  // Allow for the longest orbit arm, including cameras outside the campus.
  const inside=n=>Number.isFinite(n)&&Math.abs(n)<=1800
  const tuple=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(inside)
  if(!validTour(p)||!['walk','fly','tour','orbit'].includes(p.mode)||
     ![p.x,p.y,p.z,p.pitch,p.distance,p.lift??0].every(inside)||!Number.isFinite(p.yaw)||
     !tuple(p.look,3)||typeof p.home!=='boolean'||(p.home&&p.mode!=='orbit')||
     (saved.interrupted!=null&&!validTour(saved.interrupted))||
     !Array.isArray(steps)||steps.length>100||steps.some(pos=>!tuple(pos,2))||
     (p.mode==='walk'&&!walkable(p.x,p.z)))return false
  clear()
  if(p.home){home();s.speed=p.speed;return true}
  const {mode,x,y,z,fov,yaw,pitch,distance,lift,route,step,speed,progress}=p
  Object.assign(s,{mode,x,y,z,fov,yaw,pitch,distance,lift,route,step,speed,progress,
    home:false,paused:false,look:p.look.slice()})
  interrupted=saved.interrupted?tourState(saved.interrupted):null
  history.length=0
  if(p.mode==='tour')s.paused=true
  if(p.mode==='walk'){
   walker.reset();s.y=levelAt(p.x,p.z)+eye
   if(saved.zoomed===true)walker.zoom(p.fov)
   history.push(...steps)
  }
  update(0);onchange?.(s)
  return true
 }
 return {s,keys,stick,walker,preferences,clear,home,mode,land,visit,back,guide,follow,trails,turn,shift,zoom,update,view,
   snapshot,restore,toggleTour,canBack:()=>s.mode==='walk'&&history.length>1,canResume:()=>!!interrupted}
}

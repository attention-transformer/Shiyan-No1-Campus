"""Cross-view checks, based on manual observations at display resolution.
Use uv run --with scipy --python 3.12 python qa/align.py. No external images are fetched.
Plan-frame priors from 2025 publicity drawing, no cadastral measurements.
Pinhole + roll and radial correction on oblique photos, panoramic alternative on the wide view.
Automatically robustify points that are cropped/occluded. Coordinates in metres in the current local frame.
"""
from math import sin,cos,atan,atan2,hypot,sqrt,pi
from scipy.optimize import least_squares
import numpy as np,sys,json
def camera(c,datum,p):
 X,Y,Z,a,b,r,f,k=c
 w,h,kind=datum
 x,y,z=p[0]-X,p[1]-Y,p[2]-Z
 h0=x*sin(a)-z*cos(a)
 d=h0*cos(b)+y*sin(b)
 R=x*cos(a)+z*sin(a)
 T=h0*sin(b)-y*cos(b)
 if kind==1:
  v=T/hypot(R,d);u=atan2(R,d)
 elif kind==2:
  v=atan2(T,hypot(R,d));u=atan2(R,d)
 else:u,v=R/d,T/d
 s=f*(1+k*(u*u+v*v))
 return np.array([w/2+s*(u*cos(r)-v*sin(r)),h/2+s*(v*cos(r)+u*sin(r))])
A=(1000,562.5,0)
B=(1500,583,1)
C=(890,1374,0)
cam0=[
 ([-42,100,242,-.08,-.164,-.01,744,0],[52,30,56,.21,.3,.043,158,.044]),
 ([-193,88,288,.534,-.208,0,765,0],[124,50,110,.62,.33,.08,290,.045]),
 ([228,113,246,-.625,-.47,.075,870,-.075],[78,58,84,.52,.6,.25,300,.159])]
# Structure priors are independent of the image residuals, not certified measurements.
priors={
 'south':([147,198,.51,-13.8],[4.4,5,.047,2.7]),
 'gym':([43,99,.025,33.4,60.6,16],[4.1,4.1,.022,2.1,2.2,1.6]),
 'knoll':([-48,42,109],[7,8,8]),
 'post':([119,-2,42],[5.6,6,6]),
 'roof':([-88.7,-140,-75,33.5,10.4],[1.6,2.1,1.4,1.6,1.1]),
 'stands':([0,54,-51.5,-67,12.5],[1.8,1.6,1.28,1.8,1.2])}
start,errors=[],[]
for u,v in cam0+list(priors.values()):start.extend(u);errors.extend(v)
start,errors=np.array(start),np.array(errors)
def decode(x):
 c=x[:24].reshape((3,8))
 j=24;pars={}
 for key,(b,_) in priors.items():pars[key]=x[j:j+len(b)];j+=len(b)
 return c,pars
def landmarks(pars):
 # Name, XYZ and reference marks as (u,v, uncertainty in display pixels).
 items=[]
 def lm(name,p,i=None,j=None,k=None):
  items.append((name,p,i,j,k))
 lm('mid',[0,0,0],(688,478,2.2))
 lm('pitch L',[-52.5,0,-34],(554.4,434,2.5),None,(319,515,7))
 lm('pitch R',[52.5,0,-34],(811,438,2.8),None,(499,560,7))
 lm('pitch +',[52.5,0,34],(872.3,529,3.2),None,(423,627,8))
 lm('mid F',[0,0,-34],(680,436,3.1))
 lm('mid N',[0,0,34],(699,528,3.8))
 lm('mid W',[-52.5,0,0],(535,476,3.5),None,(263,544,10))
 lm('mid E',[52.5,0,0],(839.4,481,3.5),None,(466,590,9))
 lm('bend L',[-88.5,0,0],(431,477,4.1))
 lm('bend R',[88.5,0,0],(953,483,3.3))
 lm('centerline 1',[-9.15,0,0],(667,477,2.8))
 lm('centerline 2',[9.15,0,0],(711,478,2.8))
 x,w,z,b,h=pars['stands']
 lm('stand upper L',[x-w,h,b],(534,383,3.2),(555,399,3.9))
 lm('stand upper R',[x+w,h,b],(775,389,3.2),(734,373,3.9))
 lm('stand foot L',[x-w,0,z],(530,416,4.2),(565,433,4))
 lm('stand foot R',[x+w,0,z],(785,421,4.2),(753,389,4))
 lm('dais',[x+4.,15.,z+1.1],(676,380,3),(675,377,4.2))
 x,t,z,j,h=pars['roof']
 lm('roof SW',[x,h,j],(394,487,4.5))
 lm('roof NW',[t,h,j],(235,476,4.2))
 lm('roof SE',[x,h,z],(478,377,3.1),(508,402,4.2))
 lm('roof NE',[t,h,z],(355,376,3),(396,410,3.5))
 lm('gym 2',[x,h,0],(432,437,6))
 lm('northF1',[-103,35.9,-76],(424,312,4),(438,344,5),(247,401,5))
 lm('northF2',[-56,35.9,-76],(549,315,4),(550,341,5),(344,406,6))
 lm('north L',[-242,35,-57],(134,318,6),(160,344,6),(57,384,7))
 lm('north back',[-241,35,-114],(220,299,6),(191,337,7),(121,355,8))
 lm('north wing',[-140.1,35.7,-54.7],(356,337,5),(402,366,6),(181,407,6))
 lm('canteen',[-180,30,-5],(191,383,6),(296,411,7),(76,442,6))
 lm('red crown',pars['knoll'],(425,494,3.2),(873,384,3.6),(32,530,6))
 xt,zt,ht=pars['post'];lm('tower',[xt,ht,zt],None,(952,298,7),(583,519,8))
 x,z,a,w,d,h=pars['gym']
 for s,t,i,j,l in [(-1,-1,(810,535,4),(932,395,4),(319,609,6)),(-1,1,None,(1044,428,6),(200,690,6)),(1,-1,(956,535,8),(998,385,6),(413,636,6)),(1,1,None,(1076,400,4),(304,726,6))]:
  lm('old gym '+str((s,t)),[x+cos(a)*w*s/2-sin(a)*d*t/2,h,z+sin(a)*w*s/2+cos(a)*d*t/2],i,j,l)
 x,z,a,h=pars['south']
 def S(name,u,v,t,b,c):lm(name,[x+u*cos(a)-v*sin(a),h+t,z+u*sin(a)+v*cos(a)],None,b,c)
 S('dome',-15.738,-32.419,27.9,(1157,346,5),(645,884,8))
 S('spire',-43.3,30.88,35.75,(1206,348,7),(303,854,7))
 S('B SW',-95.62,60.94,24.1,(1227,421,6),(71,821,9))
 S('B NW',-95.62,-22.22,24.1,(1088,380,6),(349,745,10))
 S('B SE',-82.12,60.94,24.1,(1237,426,6),(77,858,8))
 S('B NE',-82.12,-22.22,24.1,(1101,389,7),(377,777,8))
 S('A SE',-35.4,27.8,20.1,None,(337,903,10))
 S('A NE',-35.4,-40.84,20.1,None,(580,832,10))
 S('tech end',35.8,-33.27,19.9,(1205,353,9),(830,1027,10))
 return items
def residual(x,show=False):
 cam,pars=decode(x)
 ret=list((x-start)/errors)
 allpts=[[],[],[]]
 for name,p,*marks in landmarks(pars):
  line=[]
  for i,(c,datum,q) in enumerate(zip(cam,(A,B,C),marks)):
   if q is None:line.append('   -    ');continue
   delta=camera(c,datum,p)-q[:2]
   allpts[i].append(delta)
   line.append('%4.0f%4.0f'%tuple(delta));ret.extend(delta/q[2])
  if show==2:print('%15s'%name,*line)
 if show:print('RMS / median px',[tuple(round(float(t),2) for t in [np.sqrt(np.mean(np.sum(np.square(a),axis=1))),np.median(np.linalg.norm(a,axis=1))]) for a in allpts])
 return ret
if __name__=='__main__':
 if len(sys.argv)>1:B=(1500,583,int(sys.argv[1]))
 if len(sys.argv)>2:C=(890,1374,int(sys.argv[2]))
 fit=least_squares(residual,start,loss='soft_l1',f_scale=1.5,max_nfev=260)
 cams,par=decode(fit.x)
 print('cost',fit.cost)
 for m in cams:print('cam',np.round(m,5))
 for k,v in par.items():print(k,np.round(v,3))
 residual(fit.x,2 if 'log' in sys.argv else 1)

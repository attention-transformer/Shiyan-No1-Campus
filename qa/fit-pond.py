"""A relative perspective match to the D63 1080 x 672 campus photograph.
Soft correspondences, neither a survey nor a fixed focal-length solution.
Limestone courses from M2614. Improve positions of the paired flights by
minimising the reprojection error of the planter in an independent view.
"""
import numpy as np,math
from math import sin,cos
def fit(fun,x,steps=120):
 x=np.array(x,dtype=float)
 ln=1.
 for _ in range(steps):
  val=fun(x);d=len(x)
  jac=np.array([(fun(x+e)-val)*100000 for e in np.eye(d)*1e-5]).T
  p=x-np.linalg.solve(jac.T@jac+np.eye(d)*ln,jac.T@val)
  if np.linalg.norm(fun(p))<np.linalg.norm(val):
   x=p;ln=max(.000000001,ln*.35)
  else:ln=min(1e7,ln*7)
 return x
# x = u,v,height,horizontal/vertical angles in radians,focal length (px)
def project(x,data):
 u,v,h,a,b,f=x[:6]
 p=np.array(data)
 X=p[:,0]-u
 Y=p[:,2]-h
 Z=v-p[:,1]
 z=Z*cos(a)+X*sin(a)
 w=z*cos(b)+Y*sin(b)
 return np.stack([540+f*(X*cos(a)-Z*sin(a))/w,336-f*(Y*cos(b)-z*sin(b))/w],1)
obs=[
 [1.046,-2.64,1.305,214,451,9], # inscription
 [1.53,-1.162,.698,199,503,14],
 [5.486,-7.67,5.335,340,206,14],
 [5.05,-7.34,4.981,311,229,18],
 [6.76,-7.43,4.97,375,246,14],
 [6.76,-6.83,3.887,408,299,12],
 [10.032,-7.97,4.99,545,235,17],
 [10.39,-7.94,4.4,554,263,15],
 [13.38,-3.63,.967,681,452,18],
 [14.746,-3.23,.683,721,484,27],
 [16.52,-3.62,2.45,853,411,24],
 [17.225,-.984,2.406,957,411,27],
]
# Actual front edge of the bed, not its centreline. Dogleg left to right.
def bed(x):
 u,v,dx,dz,ex,ez,w=x[6:]
 a=np.array([u,v]);b=a+[dx,dz];c=b+[ex,ez];k=a+[0,-w]
 def R(pt,h,col,row,d):
  return [*pt,h,col,row,d]
 return [
  R(k,.801,251,556,11),R(k,.374,251,594,9),
  R(a,.804,483,562,9),R(a,.07,485,649,9),
  R(b,.808,557,554,16),R(c,.804,917,517,8),R(c,0,917,573,9),
  R(a+np.array([.87,-w*.5]),1.24,432,478,18),
  R(a+(c-a)*.46-[0,w*.5],1.24,597,471,15),
  R(a+(c-a)*.846-[0,w*.5],1.24,792,467,19),
 ]
x0=[-5.673,23.3,1.66,.42,.052,1660,-4.687,15.166,1.867,-1.715,5.24,-3.013,1.68]
sd=[8,9,.177,.33,.22,525,2.31,2.4,1.,1.,2.,2.,.67]
def residual(x,withbed=True):
 pts=np.array(obs+(bed(x) if withbed else []))
 smooth=(x-x0)/sd
 diff=(project(x,pts)-pts[:,3:5])/pts[:,5:6]
 return np.concatenate([smooth,diff.ravel()])
def show(x):
 print('fit',np.round(x,3),'fov',round(math.degrees(2*math.atan(336/x[5])),2))
 data=np.array(obs+bed(x))
 print('reprojection errors by landmark')
 print(np.round(project(x,data)-data[:,3:5]).astype(int).T)
 print('simulated wall/rail pixel locations')
 pts=np.array([[u,-11.21-.95*u,6.31] for u in range(1,22,4)])
 print(np.round(project(x,pts)).astype(int).T)
if __name__=='__main__':
 for fun in [lambda x:residual(x,False),lambda x:residual(x),lambda x:residual(np.r_[x[:6],x0[6:]])]:
  show(fit(fun,x0))

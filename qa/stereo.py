"""Relative calibration for the pond. Film frame coordinates are in the
original 1440x810 image. Repeated stones identify corresponding points,
not necessarily their exact centres. No survey control is available.
Run with uv run --offline --with scipy --python 3.12 python qa/stereo.py.
"""
import numpy as np
from scipy.optimize import least_squares
from math import sin,cos,atan2,pi
from align import camera
A=[-135.12240,43.39060,-86.50490,-1.65360,-.49710,-.010800,1005.99780,.01130]
B=[-109.82110,59.52850,-89.98890,-1.67710,-.51390,-.031600,890.27620,.00950]
# M2614, D63, 78.42 s, 81.15 s, expected h from terrace (metres)
ties=[
 [330,747,216,452,225,228,341,267,.98],
 [929,231,347,209,272,154,376,209,5.21],
 [1093,430,409,299,291,171,388,221,3.62],
 [1527,292,541,235,342,139,430,196,4.94],
 [1720,459,600,311,335,174,428,226,3.11],
 [640,371,263,280,244,180,354,230,4.42],
 [1870,785,693,454,331,209,429,250,.83],
 [838,280,311,227,265,163,368,217,4.93],
 [1192,307,435,241,306,153,401,206,4.61],
 [1928,603,671,379,339,189,434,236,2.12],
]
def proj(c,pts,w,h):
 x,z,H,theta,pitch,f=c
 a,b,d=pts.T
 m=(a-x)*sin(theta)+(z-b)*cos(theta)
 p=m*cos(pitch)+(d-H)*sin(pitch)
 return np.stack([w/2+f*((a-x)*cos(theta)-(z-b)*sin(theta))/p,h/2+f*(m*sin(pitch)-(d-H)*cos(pitch))/p],1)
def aerial(c,f,pts):
 return np.array([camera(c,[f,f*.5625,0],[-244+v,h,-31-u])*(1440/f) for u,v,h in pts])
def solve():
 # Camera coordinates, base of photo front, angle of wall, extension of
 # courses backwards with y, growth in scale per pixel off vertical axis.
 q=np.array([8.,11.,1.56,-.49,.021,2050, -1.,20.,1.64,-.1,.037,1350, 3.,-6.,-.623,.32,.0081,1.19])
 sd=np.array([10,6,.25,.31,.051,784, 10.,9.,.21,.45,.086,685.,3.4,3.5,.234,.244,.00142,.229])
 data=np.array(ties)
 def surface(p,warp):
  u,v,a,deep,s,h=p[12:18]
  r=(data[:,0]-1093)*s*(1.+.039*(data[:,7]*0+data[:,8]-3))
  y=(747-data[:,1])*s+h
  pts=np.stack([u+r*cos(a)+(y-h)*deep*sin(a),v+r*sin(a)-(y-h)*deep*cos(a),y],1)
  return pts+warp
 def bundle(x):
  p=x[:18];warp=x[18:].reshape(-1,3)
  pts=surface(p,warp)
  d=(proj(p[:6],pts,2250,1497)-data[:,:2])/13
  e=(proj(p[6:12],pts,1080,672)-data[:,2:4])/6
  a=(aerial(A,1184,pts)-data[:,4:6])/[6.,6.]
  b=(aerial(B,1056,pts)-data[:,6:8])/[6.,6.]
  offset=(p-q)/sd
  # In M2614 people around 1.7 m tall project to about 710 pixels at
  # the lip of the top tread. This constrains the otherwise free horizon.
  vertical=(749+p[4]*p[5]+(p[2]-.378)*414-1260)/32
  # The heights of the wall are estimated. A portion must be visible
  # above the uppermost course, as in both ground photos.
  wall=np.array([[i,-11.22-.94*i,6.32] for i in [-3,10,19]])
  fa=proj(p[:6],wall,2250,1497)
  fb=proj(p[6:12],wall,1080,672)
  lineA=(fa[:,1]-220-.004*(fa[:,0]-650))/52
  lineB=(fb[:,1]-185-.038*(fb[:,0]-310))/27
  sill=proj(p[:6],np.array([[3.25,1.158,.77],[8.737,-1.46,.77]]),2250,1497)
  edge=proj(p[:6],np.array([[3.311,9.757,.378],[10.73,5.662,.378]]),2250,1497)
  stair=proj(p[6:12],np.array([[-4.677,15.672,.8],[2.42,10.881,.8],[-4.65,15.686,.04]]),1080,672)
  # A road-edge guard and the exercise frame on the other side of the pool
  # also constrain the orientation. Their heights remain uncertain.
  right=proj(p[6:12],np.array([[14.71,-6.74,2.15],[14.71,-6.74,.41]]),1080,672)
  return np.r_[d.ravel(),e.ravel(),a.ravel(),b.ravel(),offset,vertical,lineA,lineB,(warp/[.58,.58,.213]).ravel(),
   (sill[:,1]-895)/32,(edge[:,1]-1320)/109,((stair-[[483,562],[917,517],[485,646]])/[106,22]).ravel(),
   ((right-[[850,410],[850,482]])/[92,31]).ravel(), (p[7]-23.)/3.8,(p[8]-1.662)/.135,
   np.minimum(0,pts[:,1]+11.21+pts[:,0]*.94-1.28)/.238]
 best=None
 for t in [-.64,-.21]:
  p=q.copy()
  p[3]=t;p[9]=t+.114;p[0]=3-18*sin(t);p[6]=3-23*sin(t+.114)
  res=least_squares(bundle,np.r_[p,np.zeros(len(ties)*3)],loss='soft_l1',f_scale=2.,x_scale='jac',max_nfev=160)
  if best is None or best.cost>res.cost:best=res
 p=best.x[:18]
 pts=surface(p,best.x[18:].reshape(-1,3))
 print('camera, elevations',p.round(4))
 print('point xyz, height relative to wall (negative = intrudes into lane)')
 for pt in pts:print(pt.round(2),round((pt[0]*.94+pt[1]+11.22)*.728,2))
 for cam,w,h in [(p[:6],2250,1497),(p[6:12],1080,672)]:
  wall=np.array([[i,-11.22-.94*i,6.32] for i in [-3,10,19]])
  print('rail',np.round(proj(cam,wall,w,h)).astype(int).T)
 print('residuals on two photographs')
 for vec in [proj(p[:6],pts,2250,1497)-data[:,:2],proj(p[6:12],pts,1080,672)-data[:,2:4]]:
  print(np.round(vec).astype(int).T)
 def floor(c,w,h,px,py,H):
  return least_squares(lambda pt: proj(c,np.array([[*pt,H]]),w,h)[0]-[px,py],c[[0,1]]+[0,-8]).x
 print('D63 planter/steps/ladder')
 for u,v,H in [(250,553,.801),(483,562,.801),(921,517,.801),(853,411,2.435),(213,510,.773),(695,489,.773)]:
  print(u,v,floor(p[6:12],1080,672,u,v,H).round(3))
 print('M2614 top step, water, end')
 for u,v,H in [(311,1317,.378),(1982,1317,.378),(332,891,.78),(1916,891,.78),(2108,823,1.12)]:
  print(u,v,floor(p[:6],2250,1497,u,v,H).round(3))
 return p,pts
if __name__=='__main__':solve()

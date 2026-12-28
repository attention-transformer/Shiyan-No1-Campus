"""Reconstruct camera poses from hand-identified points on the old web model.
All coordinates are model-relative. This never estimates surveyed positions.
"""
import numpy as np, math, json
from scipy.optimize import least_squares
from math import sin,cos,radians,degrees
def solve(points,initial,size,center=None,lim=90):
 world=np.array([p[:3] for p in points]);obs=np.array([p[3:5] for p in points])
 w,h=size
 def axes(arg):
  x,y,z,th,ph,f=arg[:6]
  a=radians(th);b=radians(ph)
  return np.array([[cos(a),0,sin(a)],[-sin(a)*sin(b),cos(b),cos(a)*sin(b)],[sin(a)*cos(b),sin(b),-cos(a)*cos(b)]])
 def uv(arg,world=world):
  x,y,z,th,ph,f=arg[:6]
  p=(world-[x,y,z])@axes(arg).T
  cen=arg[6:] if len(arg)>6 else (center or (w*.5,h*.5))
  return p[:,:2]*[f,-f]/np.maximum(.1,p[:,2:3])+cen
 def func(arg):
  err=(uv(arg)-obs).ravel()
  if len(arg)>6:err=np.r_[err,(arg[6:]-[w/2,h/2])/lim]
  return err
 res=least_squares(func,initial,x_scale="jac",max_nfev=4000,loss='soft_l1',f_scale=4)
 arg=res.x;x,y,z,th,ph,f=arg[:6]
 print('fit',np.round(arg,3).tolist(),round(np.sqrt(np.mean((uv(arg)-obs)**2)),2),'px')
 print('errors',np.round(uv(arg)-obs,0).astype(int).tolist())
 def intersect(u,v,i,value):
  cx,cy=arg[6:] if len(arg)>6 else (center or (w*.5,h*.5))
  d=np.array([(u-cx)/f,(cy-v)/f,1])@axes(arg)
  return arg[:3]+d*((value-arg[i])/d[i])
 x0=arg[:3];x1=x0+axes(arg)[2]*18
 view=[np.round(x0,4).tolist(),np.round(x1,4).tolist(),round(2*degrees(math.atan(h*.5/f)),4)]
 print('camera',view)
 return arg,intersect,lambda pts:uv(arg,np.array(pts)).round(2),view
def photo2():
 u2=lambda x,y,z,i,j:(-148.32+x,10.4+y,-53.225+z,i,j)
 p=[u2(-1.306,4.846,4.609,109,127),u2(5.406,4.846,4.609,416,153),u2(-1.034,0,4.58,126,381),u2(5.12,0,4.58,407,364),
  u2(.334,3.979,4.44,197,177),u2(4.07,3.979,4.44,362,186),u2(.334,.081,4.44,197,373),u2(4.07,.081,4.44,362,361),
  u2(-1.306,4.846,-.174,68,158)]
 arg,ix,uv,v=solve(p,[-153,12.075,-37,30,0,633,486,301],(972,602))
 print('gate',ix(683,284,0,-139.62))
 print(uv([[-139.62,10.4,-74.5+i*93.5/26] for i in range(5,14)]))
if __name__=='__main__':photo2()


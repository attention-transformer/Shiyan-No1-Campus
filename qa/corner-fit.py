"""Estimate the road / car park layout relative to the pitch, in metres.
Image points in the 2026 school film 5020653 at 80.50s, (121,369) crop
origin. Ground-plane projection only, with a nominal 105 x 68 m pitch.
Use for getting the order and spacing right, not for absolute elevations.
"""
import numpy as np
# Reference points: far goal line, near penalty line, middle and touch.
pairs=[
 [-52.5,34,522,13],[-52.5,-34,905,60],
 [0,0,609,206.8],[0,34,375,158.7],[0,-34,878,253],
 [36,20.16,331,345],[36,-20.16,710,425],
 [42.195,36.5,182,357],[42.195,46.26,72,361],
 [9.15,0,579,241],[-9.15,0,638,174],
]
def project(M,x):
 v=(M@np.r_[x,1])
 return v[:2]/v[2]
def solve(pairs):
 A=[];B=[]
 for x,z,u,v in pairs:
  A.extend([[x,z,1,0,0,0,-u*x,-u*z],[0,0,0,x,z,1,-v*x,-v*z]])
  B.extend([u,v])
 A,B=map(np.array,(A,B))
 weights=np.ones(len(B))
 for _ in range(18):
  a=np.linalg.lstsq(A*weights[:,None],B*weights,rcond=None)[0]
  M=np.r_[a,1].reshape(3,3)
  residual=np.array([project(M,[x,z])-[u,v] for x,z,u,v in pairs])
  weights=np.repeat(1/np.sqrt(1+(np.linalg.norm(residual,axis=1)/3)**2),2)
 return M,residual
if __name__=='__main__':
 M,e=solve(pairs)
 print("control residual (px)",e.round(2))
 K=np.linalg.inv(M)
 for k,pix in [
   ('hatching',[[126,145],[146,198],[272,99]]),
   ('parking',[[178,223],[344,74],[350,54],[203,231],[363,71]]),
   ('slope',[[67,132],[134,123],[200,105],[292,54],[344,11]]),
   ('centre',[[178,205],[229,161],[296,98],[345,53]]),
   ('track fence',[[128,295],[303,135],[369,71]]),
   ('stairs',[[120,268],[103,267],[40,207]])
 ]:print(k,np.array([project(K,p) for p in pix]).round(2).tolist())

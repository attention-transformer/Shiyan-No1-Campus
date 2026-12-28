"""Two frames of 4531185 with joint ground ties. The roof, garden and
circular emblem remain independent of the ground, each with soft priors."""
from pond_fit import *
from math import hypot
p=[[-127.4,39.2,-84.4,-1.607,-.488,-.004,880.,0],[-102.,57.7,-84.4,-1.605,-.456,0.,790,0]]
sizes=[(1184,666,0),(1056,594,0)]
def ties():
 # local coordinates, image 78.42, image 81.15, sigma
 return [
 ([-243.64,0,-52.35],[378,218],[383,211],5),
 ([-243.64,0,-108.62],[868,223],[728,219],8),
 ([-243.64,11.57,-52.35],[368,116],[378,144],5),
 ([-243.64,19.29,-52.35],[360,41],[376,91],6),
 ([-243.64,20.64,-108.62],[892,31],[740,81],6),
 ([-244.05,24.05,-52.35],None,[376,53],4),
 ([-244.05,24.05,-108.6],None,[742,55],5),
 ([-206.4,0,-112.32],[978,409],[782,345],15),
 ([-206.4,20.71,-112.32],[1002,100],[798,157],16),
 ([-155.5,25.73,-54.7],None,[61,409],30),
 ([-155.5,25.73,-89.9],None,[565,417],25),
 ([-235.47,0,-52.44],[356,262],[360,250],21),
 ([-235.47,0,-96.22],[707,267],[608,255],20)
 ]
def project2(c,idx,pt):return camera(c,sizes[idx],pt)
def rev(c,i,pt,h=0):
 return least_squares(lambda x: project2(c,i,[x[0],h,x[1]])-pt,[-243,-37]).x
def fit(verbose=True):
 klist=list(far)
 init=np.r_[p[0],p[1],[-199.3,-69.45,6.92,6.92]]
 for k in klist[:-2]:init=np.r_[init,rev(p[0],0,near[k])]
 weights=[19,10,13,.125,.12,.016,128,.032,22,12,14,.125,.12,.016,120,.032,3.5,4.5,.536,.536]+[120.]*(len(init)-20)
 def residual(x):
  a,b=x[:8],x[8:16]
  err=[]
  def add(pt,u,v,e):
   if u is not None:err.extend((project2(a,0,pt)-u)/e)
   if v is not None:err.extend((project2(b,1,pt)-v)/e)
  for row in ties():add(*row)
  for i,k in enumerate(klist[:-2]):
   xx,z=x[20+2*i:22+2*i]
   add([xx,0,z],near[k],far[k],5 if k!='far south' else 10)
  cx,cz,dx,dz=x[16:20]
  for i in range(4):
   add([cx+dx*2*(-1 if i<2 else 1),0,cz+dz*2*(1 if not i%2 else -1)],near['tile'+str(i+1)],far.get('tile'+str(i+1)),6)
  return np.r_[err,(a[6]/sizes[0][0]-b[6]/sizes[1][0])/.017,(a[3]-b[3])/.025,(a[2]-b[2]) /2.8,(a[7]-b[7])/.013,(dx-dz)/.229,(x-init)/weights]
 op=least_squares(residual,init,loss='soft_l1',x_scale=weights,f_scale=1.83)
 a,b=op.x[:8],op.x[8:16]
 if verbose:
  print('78',a.round(4),'81',b.round(4),'grid',op.x[16:20].round(3))
  print('anchor residuals')
  for pt,u,v,e in ties():
   print((project2(a,0,pt)-u).round(1) if u else '-',(project2(b,1,pt)-v).round(1) if v else '-')
  for k in klist:
   print(k,rev(a,0,near[k]).round(2),rev(b,1,far[k]).round(2))
  for h in range(3,9):
   print('spire',h,rev(a,0,[234,125],h).round(2),rev(b,1,[287,151],h).round(2))
 return a,b,op.x[16:20]
if __name__=='__main__':fit()

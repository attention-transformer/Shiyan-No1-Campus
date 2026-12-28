"""Rectification of the high-school senior quadrangle. All widths in
the provisional campus frame. Official film 4531185 times in seconds.
Use independent frames and reveal the disagreement, not a survey claim.
"""
import numpy as np
from math import pi,sin,cos
from scipy.optimize import least_squares
from align import camera
def solve(size,p,controls,verbose):
 w,h=size
 def transform(c,a):return camera(c,[w,h,0],a)
 def residual(c):
  obs=np.concatenate([(transform(c,xyz)-xy)/err for xyz,xy,err in controls])
  pri=(c-p)/[16,12,18,.17,.19,.027,w*.27,.067]
  return np.r_[obs,pri]
 op=least_squares(residual,p,loss='soft_l1',f_scale=1.7,x_scale='jac')
 c=op.x
 if verbose:
  print('solution',c.round(4))
  print('residuals at frame size',np.round([transform(c,xyz)-xy for xyz,xy,e in controls],2))
 def reverse(u,v,y=0):
  target=np.array([u,v])
  return least_squares(lambda q: transform(c,[q[0],y,q[1]])-target,[-241,-39]).x
 return c,reverse
# An oblique frame with the left edge of the pond and the gridded square.
def closer(verbose=False):
 pts=[
  ([-244.25,0,-52.4],[378,219],4),([-244.25,0,-108.7],[867,224],10),
  ([-244.25,11.57,-52.4],[369,119],5),([-244.25,19.28,-52.4],[360,44],7),
  ([-244.25,11.57,-108.7],[884,121],6),([-244.25,19.28,-108.7],[894,44],7),
  ([-206.2,0,-112.7],[983,408],10),([-206.2,20.4,-112.7],[1000,99],10),
  ([-203.48,0,-94.58],[748,466],8),
  ([-233.71,0,-56.63],[267,258],5),([-233.71,0,-94.65],[707,267],7),
 ]
 return solve((1184,666),np.array([-120,49,-65,-1.55,-.5,0.,870,0]),pts,verbose)
def upper(verbose=False):
 pts=[
  ([-244.25,0,-52.4],[384,213],5),([-244.25,0,-108.7],[734,217],9),
  ([-244.25,23.95,-52.4],[376,51],4),([-244.25,23.91,-108.7],[743,54],6),
  ([-206.2,0,-112.7],[773,337],11),([-206.2,20.42,-112.7],[795,160],8),
  ([-233.71,0,-56.65],[314,250],7),([-233.71,0,-94.65],[608,256],9),
  ([-154.71,26.06,-53.41],[56,410],12),([-154.71,26.06,-85.5],[565,415],20),
  ([-197.88,14.8,-22.48],[56,192],10)
 ]
 return solve((1056,594),np.array([-103,52,-65,-1.50,-.46,0.,790,0]),pts,verbose)
near={'left':[77,211],'lip':[112,228],'willow':[173,192],'crest base':[247,180],'bay':[238,203],'right':[304,198],'broad tree':[337,215],'far south':[39,266],'red bed':[200,264],'cars':[80,284],'tile1':[307,345],'tile2':[603,345],'tile3':[191,552],'tile4':[580,552]}
far={'left':[179,211],'lip':[208,226],'willow':[241,201],'crest base':[295,187],'bay':[277,209],'right':[335,203],'broad tree':[353,210],'far south':[152,262],'red bed':[274,253],'cars':[198,269],'tile1':[351,306],'tile2':[541,310]}
if __name__=='__main__':
 a,p=closer(True);b,q=upper(True)
 for k in near:
   x=p(*near[k])
   print(k,x.round(2),q(*far[k]).round(2) if k in far else '-')
 for y in range(2,8):
   print('height',y,p(234,125,y).round(2),q(287,151,y).round(2))

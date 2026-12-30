"""Local reference geometry check. Outputs only masked perimeter differences outside the repository."""
import cv2 as cv,numpy as np,json,os,sys
from pathlib import Path
out=Path(os.environ.get('QA_OUTPUT','work')).resolve()
if Path(__file__).resolve().parent.name=='tests' and out.is_relative_to(Path(__file__).resolve().parents[1]):raise ValueError('Use QA_OUTPUT outside checkout')
boxes=json.loads((out/'layout.json').read_text())['dash']
expected=[[16,178,356,34],[16,281,398,81],[16,393,398,82],[16,499,398,81],[16,604,398,131],[16,748,398,84],[20,849,390,62]]
actual=[[boxes[2][0],boxes[2][1]+5,boxes[2][2]-42,boxes[2][3]-10],*boxes[4:]]
def match(rows):
 return len(rows)==len(expected) and (np.abs(np.subtract(expected,rows))<=[2,2,3,3]).all()
def valid(a):
 if a is None or a.shape!=(2796,1290,3) or a.std()<5:raise ValueError('missing or blank reference')
def compare(ref,shot,mask):
 valid(ref);valid(shot)
 if mask.mean()<.06:raise ValueError('insufficient overlap')
 return cv.absdiff(ref,shot)*mask[:,:,None]
def must_reject(f):
 try:f()
 except ValueError:return
 raise AssertionError('invalid input accepted')
def load(path):
 if not path or not Path(path).is_file():raise ValueError('missing reference')
 stream=cv.VideoCapture(path)
 # VFR sequence, frame 314 at PTS 6.618333 s in supplied recording
 for j in range(315):
  if not stream.grab():raise ValueError('incomplete reference')
 ref=stream.retrieve()[1];stream.release();valid(ref)
 return ref
must_reject(lambda:load(None))
ref=load(os.environ.get('RECORDING'))
shot=cv.imread(str(out/'dash.png'))
valid(shot)
mask=np.zeros(ref.shape[:2],np.uint8)
for x,y,w,h in expected:
 # Fixed perimeter-only mask, avoiding text, glyphs, amounts and system chrome
 for l,t,r,b in [(x-4,y-4,x+w+4,y+5),(x-4,y+h-5,x+w+4,y+h+4),(x-4,y,x+6,y+h),(x+w-6,y,x+w+4,y+h)]:
  mask[t*3:b*3,l*3:r*3]=1
mask[902*3:]=0
must_reject(lambda:compare(ref,shot,mask*0))
must_reject(lambda:valid(np.zeros_like(ref)))
shifted=np.array(actual);shifted[1,1]+=9
assert not match(shifted)
diff=compare(ref,shot,mask)
# Save masked diagnostic products only, never raw reference frames
heat=cv.applyColorMap(cv.convertScaleAbs(diff.mean(2),alpha=6),cv.COLORMAP_INFERNO)
cv.imwrite(str(out/'heat.png'),heat*mask[:,:,None])
overlay=np.zeros_like(ref)
for k,a in enumerate([ref,shot]):
 edge=cv.Canny(cv.cvtColor(a,cv.COLOR_BGR2GRAY),8,22)
 overlay[:,:,k+1]=edge*mask
cv.imwrite(str(out/'edges.png'),overlay)
print('comparable percent',round(100*mask.mean(),3),'per-channel MAE',round(diff[mask==1].mean(),3),'deltas',np.subtract(actual,expected).tolist())
print('negative controls passed, geometry matches',match(actual))
assert match(actual)

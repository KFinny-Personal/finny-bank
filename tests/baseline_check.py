"""Compare clean, synthetic baseline with new captures made by layout.py."""
from PIL import Image,ImageChops
from pathlib import Path
import json,os
base=Path(__file__).parent/'baseline'
out=Path(os.getenv('QA_OUTPUT','work'))
assert json.loads((base/'layout.json').read_text())==json.loads((out/'layout.json').read_text())
for key in ['open','dash','expand','account','item','portfolio']:
 a,b=[Image.open(folder/(key+'.png')).convert('RGB') for folder in [base,out]]
 assert a.size==b.size==(1290,2796)
 assert not ImageChops.difference(a,b).getbbox(), key+' changed, review before accepting'
 print(key,'identical')

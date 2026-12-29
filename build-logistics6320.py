# Reproducible reference factories. Original Lab is retained verbatim.
exec(open('build-logistics.py').read().split('plants=[]')[0])
class Revised(Plant):
 def __init__(self,*args):
  super().__init__(*args);self.extra={}
 def feed(self,*args,values=None,**kw):
  i=super().feed(*args,**kw)
  if values:self.sources[i]['values']=values
  return i
 def hub(self,*args,**kw):
  attrs={k:kw.pop(k) for k in ['rule','position','deadline'] if k in kw}
  i=super().hub(*args,**kw);self.customers[i].update(attrs);return i
 def export(self,index):
  return {**super().export(index),'revision':3,**self.extra}
plants=[]
def new(*args):
 p=Revised(*args);plants.append(p);return p
values=[2,-3,5,7,-4,9,11]

# Contract 5: grade before processing. S2 supplies independent inspection references.
p=new('Signed material sorting','S1 delivers an irregular mixture of positive and negative numbered pieces. Square every positive piece for D1 and cube every negative piece for D2. S2 supplies zeros for inspection only; deliver all 60 S1 pieces per window.','The routing decision depends on the original piece, not on its place in the sequence. A sign comparison can control a Switch.')
p.feed(-2,0,values=[2,-3,-5,7,9,8,-4,-1,6,-2]);p.feed(-1,-3,1,values=[0])
p.put(-1,0,'split');p.put(-1,-1,'belt',3);p.put(-1,-2,'belt',0)
p.put(0,-2,'compare',1,mode=2);p.belt(0,-1,1);p.put(0,0,'belt',0)
# Align the short data path with the longer inspection path.
p.cells=[c for c in p.cells if (c['x'],c['y']) not in [(0,-1),(0,0)]]
p.put(0,-1,'belt');p.belt(1,-1,0,3);p.put(4,-1,'belt',1)
p.put(0,0,'belt',1);p.put(0,1,'belt',1);p.belt(0,2,0,3);p.put(3,2,'belt',3);p.put(3,1,'belt',3);p.put(3,0,'belt',0);p.put(4,0,'switch');p.put(5,0,'sq');p.hub(6,0,30,[0],rule='sq');p.customers[-1]['grade']='positive'
p.put(4,1,'cube',1);p.hub(4,2,30,[0],rule='cube');p.customers[-1]['grade']='negative'
p.cells=[c for c in p.cells if c['id']!='feed' or c['lane']==0]+[dict(id='feed',x=0,y=-3,dir=1,lane=1,res='S2')]
p.extra['lead']='Inspect the unprocessed shipment. Its original sign, not its sequence position, determines the destination.'
p.extra['regimes']=[dict(name='New material mix',sourceValues=[[-7,2,4,8,-9,-3,-5,6,-1,3],[0]])]
# Contract 7: simultaneous bursts, then staggered deliveries, at unchanged average load.
p=new('Burst consolidation','Process every shipment from two suppliers into squares on one full-rate customer line. Both suppliers deliver 30 pieces in a burst, then stop for 30 ticks. In the next shift the bursts alternate. Preserve both origins at 30 each; deliver every piece within 35 ticks of emission.','Average throughput is not peak throughput. Store freight when both suppliers are active, then drain the reserve while they are idle.')
burst='1'*30+'0'*30
p.feed(-1,0,pattern=burst,values=values);p.feed(0,-2,1,pattern=burst,values=[4,-2,6,9]);p.put(0,-1,'buffer',1,mode=3);p.put(0,0,'priorityMerger');p.put(1,0,'sq');p.hub(2,0,60,[0,1],rule='sq',minimum={0:30,1:30},deadline=35)
p.extra['lead']='The two supplies can arrive simultaneously at twice the downstream service rate. Compare peak storage demand and maximum shipment age.'
p.extra['regimes']=[dict(name='Staggered deliveries',sources=[burst,'0'*30+'1'*30])]
indices=[4,6]
data=[p.export(i) for i,p in zip(indices,plants)]
Path('src/logistics6320-data.ts').write_text('import type {LogisticsSpec} from "./logistics";\nexport const logistics6320Data:LogisticsSpec[]='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';\n')
Path('logistics6320-witnesses.ts').write_text('import type {Cell} from "./src/game";\nexport const logistics6320Witnesses:Cell[][]='+json.dumps([p.cells for p in plants],separators=(',',':'))+';\n')

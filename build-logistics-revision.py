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
  return {**super().export(index),'revision':2,**self.extra}
plants=[]
def new(*args):
 p=Revised(*args);plants.append(p);return p
values=[2,-3,5,7,-4,9,11]
# Distributor: only one introductory exercise.
p=new('Balanced dispatch','Deliver 30 unique shipments to each customer from one supply.','Divide, do not duplicate, the incoming stream.')
p.feed(-1,0);p.put(0,0,'distributor');p.hub(1,0,30);p.hub(0,1,30)
p=new('Parallel square presses','Square every changing input. Each processor takes two ticks; sustain 60 finished items at a single depot.','Run two presses in parallel, divide the work and reunite the finished freight.')
p.extra['cycle']=2;p.feed(-1,0,values=values);p.put(0,0,'distributor');p.put(1,0,'sq');p.put(2,0,'merger');p.put(0,1,'sq',0);p.put(1,1,'belt',0);p.put(2,1,'belt',3);p.hub(3,0,60,rule='sq')
p=new('Alternating treatments','Even-index shipments must be squared; odd-index shipments cubed. Both customers require 30 / 60 ticks.','Round-robin dispatch preserves the sequence parity. Treat each branch separately.')
p.feed(-1,0,values=values);p.put(0,0,'distributor');p.put(1,0,'sq');p.hub(2,0,30,rule='sq',position=[2,0]);p.put(0,1,'cube',1);p.hub(0,2,30,rule='cube',position=[2,1])
# Priority: distinct supplier regimes, then math production + provenance.
p=new('Premium freight','Preserve all 45 premium shipments and use 15 reserve shipments per 60 ticks. Both sources compete for one depot.','Give the premium source rear-input priority.')
p.feed(-1,0,pattern='1110');p.feed(0,-1,1);p.put(0,0,'priorityMerger');p.hub(1,0,60,minimum={0:45,1:15})
p=new('Shared reserve pool','Keep two independent premium production lines at full rate, drawing only the missing freight from one common reserve. The premium supply rates swap in the second regime.','Let local priorities preserve each premium source, and let the shared reserve follow backpressure.')
p.feed(-1,0);p.feed(1,1,3,pattern='1110');p.feed(-1,2,0,pattern='110');p.put(0,0,'overflow');p.put(1,0,'priorityMerger',3);p.put(0,1,'belt',1);p.put(0,2,'priorityMerger');p.hub(1,-1,60,[0,1],minimum={0:15,1:45});p.hub(1,2,60,[0,2],minimum={0:20,2:40})
p.extra['regimes']=[dict(name='Shift change',sources=['1','110','1110'],customers=[dict(minimum={0:20,1:40}),dict(minimum={0:15,2:45})])]
p=new('Premium machining','Transform premium and reserve freight into squares. One processor takes two ticks. All 45 premium items must survive, even at full load.','Choose the preferred source before balancing the load across independent presses.')
p.extra['cycle']=2;p.feed(-2,0,pattern='1110',values=values);p.feed(-1,-1,1,values=[4,6,8,10]);p.put(-1,0,'priorityMerger');p.put(0,0,'distributor');p.put(1,0,'sq');p.put(2,0,'merger');p.put(0,1,'sq');p.put(1,1,'belt');p.put(2,1,'belt',3);p.hub(3,0,60,minimum={0:45,1:15},rule='sq')
# Overflow: adaptive service and adaptive processor bottleneck.
p=new('Surplus dispatch','Keep the 20-item service fully supplied and deliver all remaining freight to the other customer.','A full primary inlet must redirect the next shipment to the surplus outlet.')
p.feed(-1,0);p.put(0,0,'overflow');p.hub(1,0,20,pattern='100');p.hub(0,1,40)
p=new('Three-stage demand cascade','Saturate the first two customers in order, and deliver all excess to the third. Two demand schedules vary independently; certify the same unchanged factory in every regime.','Cascade two overflow valves so the second customer receives only what the first cannot accept.')
p.feed(-1,0);p.put(0,0,'overflow');p.hub(1,0,20,pattern='100');p.put(0,1,'overflow',1);p.hub(0,2,15,pattern='1000');p.hub(-1,1,25)
p.extra['regimes']=[dict(name='First customer busy',customers=[dict(pattern='110',quota=40),dict(pattern='100000',quota=10),dict(quota=10)]),dict(name='Second customer busy',customers=[dict(pattern='100000',quota=10),dict(pattern='110',quota=40),dict(quota=10)])]
p=new('Heat-limited processing','The primary line squares freight at one item per three ticks. Secondary demand takes the unchanged surplus. During a cooling upgrade the same plant must adapt to one item per two ticks.','Let the processor throttle the primary line; route unused cargo around it.')
p.extra['cycle']=3;p.feed(-1,0,values=values);p.put(0,0,'overflow');p.put(1,0,'sq');p.hub(2,0,20,rule='sq');p.hub(0,1,40)
p.extra['regimes']=[dict(name='Cooling restored',cycle=2,customers=[dict(quota=30),dict(quota=30)])]
# Tunnels: no duplicated barriers.
p=new('Protected passage','A protected strip bisects the site. Move real freight beneath it at full throughput.','Use aligned underground endpoints across the strip; they cost zero machines.')
p.bounds=[-3,-2,3,2];p.walls=[[0,-2,0,2]];p.feed(-2,0);p.tunnel(-1,0,0,2);p.hub(2,0,60)
p=new('Express freight','The floor is open, but every shipment must arrive within three ticks of emission. Deliver 60 per window.','A tunnel reduces transport time across a long span; a normal belt is too slow.')
p.feed(-1,0);p.tunnel(0,0,0,10);p.hub(11,0,60,deadline=3)
p=new('Adaptive underground plant','Prioritize premium supply and carry the combined trunk under protected land. Keep the primary square press saturated; divide the surplus equally between cubed freight and unchanged freight. Certify the same factory after a cooling upgrade.','Arbitrate before tunnelling, divert the surplus from the limited press, then share it between the two remaining customers.')
p.bounds=[-4,-3,17,5];p.walls=[[0,-3,8,5]];p.extra['cycle']=3
p.feed(-3,0,pattern='1110',values=values);p.feed(-2,-1,1,values=[4,6,8,10]);p.put(-2,0,'priorityMerger');p.tunnel(-1,0,0,10)
p.put(10,0,'overflow');p.put(11,0,'sq');p.hub(12,0,20,rule='sq',minimum={0:15})
p.put(10,1,'distributor',1);p.put(10,2,'cube',1);p.hub(10,3,20,rule='cube',minimum={0:15});p.hub(9,1,20,minimum={0:15})
p.extra['regimes']=[dict(name='Cooling restored',cycle=2,customers=[dict(quota=30,minimum={0:15}),dict(quota=15,minimum={0:15}),dict(quota=15,minimum={0:15})])]
data=[p.export(i) for i,p in enumerate(plants)]
Path('src/logistics-revision-data.ts').write_text('import type {LogisticsSpec} from "./logistics";\nexport const logisticsRevisionData:LogisticsSpec[]='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';\n')
Path('logistics-revision-witnesses.ts').write_text('import type {Cell} from "./src/game";\nexport const logisticsRevisionWitnesses:Cell[][]='+json.dumps([p.cells for p in plants],separators=(',',':'))+';\n')

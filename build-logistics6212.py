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
# 1–3: routing by load, processing capacity, and shipment identity.
p=new('Three finishers','Process one changing supply into squares, cubes and reciprocals. Each customer needs 20 distinct pieces every 60 ticks.','Divide the supply without copying any original shipment.')
p.feed(-1,0,values=values);p.put(0,0,'distributor');p.put(1,0,'sq');p.hub(2,0,20,rule='sq');p.put(0,1,'cube',1);p.hub(0,2,20,rule='cube');p.put(0,-1,'inv',3);p.hub(0,-2,20,rule='inv')
p=new('Compound machining fleet','Raise every numbered piece to its sixth power. Processors accept one item every three ticks; deliver all 60 finished pieces to one depot.','Build parallel production lines and combine their finished output.')
p.extra['cycle']=3;p.feed(-1,0,values=values);p.put(0,0,'distributor');p.put(1,0,'sq');p.put(2,0,'cube');p.put(3,0,'merger');p.hub(4,0,60,rule='sixth')
for y in [1,-1]:
 p.put(0,y,'sq');p.put(1,y,'cube');p.belt(2,y,0);p.belt(3,y,3 if y==1 else 1)
p=new('Four-position production schedule','For every four consecutive shipments, square positions 0 and 2, cube position 1, and deliver the reciprocal square of position 3. Preserve the shipment identities.','Work with the position in the supply sequence rather than its numerical value.')
p.feed(-1,0,values=values);p.put(0,0,'distributor');p.put(1,0,'sq');p.hub(2,0,30,rule='sq',position=[2,0]);p.put(0,1,'distributor',1);p.put(0,2,'cube',1);p.hub(0,3,15,rule='cube',position=[4,1]);p.put(-1,1,'sq',2);p.put(-2,1,'inv',2);p.hub(-3,1,15,rule='invSq',position=[4,3])
# 4–6: provenance, reserve sharing, and production under changing supply.
p=new('Three-grade finishing plant','Keep two finishers supplied: 30 squares and 30 reciprocals. Preserve the two preferred sources before drawing on emergency stock. Their schedules change in the second shift.','Arbitrate the supplier priorities before splitting the two treatments.')
p.feed(-1,0,pattern='1100',values=values);p.feed(0,-1,1,pattern='0010',values=[4,6,8,10]);p.feed(0,1,3,values=[3,8,-2,6]);p.put(0,0,'priorityMerger');p.put(1,0,'distributor');p.put(2,0,'sq');p.hub(3,0,30,rule='sq',minimum={0:15,1:15});p.put(1,1,'inv',1);p.hub(1,2,30,rule='inv',minimum={0:15,2:15})
p.extra['regimes']=[dict(name='Premium shift',sources=['1110','0001','1'],customers=[dict(minimum={0:30}),dict(minimum={0:15,1:15})])]
p=new('Shared reserve finishing','Keep two independent finishers at full load. Use one common reserve only to fill gaps in the premium supplies, whose rates swap between shifts.','Local supplier priorities and shared reserve backpressure must work together.')
p.feed(-1,0,values=values);p.feed(1,1,3,pattern='1110',values=[4,-2,6]);p.feed(-1,2,0,pattern='110',values=[7,-3,5]);p.put(0,0,'overflow');p.put(1,0,'priorityMerger',3);p.put(0,1,'belt',1);p.put(0,2,'priorityMerger');p.put(1,-1,'sq',3);p.hub(1,-2,60,[0,1],minimum={0:15,1:45},rule='sq');p.put(1,2,'cube');p.hub(2,2,60,[0,2],minimum={0:20,2:40},rule='cube')
p.extra['regimes']=[dict(name='Shift change',sources=['1','110','1110'],customers=[dict(minimum={0:20,1:40}),dict(minimum={0:15,2:45})])]
p=new('Reserve-to-production fleet','D1 needs 60 unchanged pieces including every S1 shipment. D2 must turn all unused S2 stock into sixth powers. The supply priority changes with the next shift; each processor accepts one piece per two ticks.','Preserve priority deliveries while redirecting the reserve into parallel finishing lines.')
p.extra['cycle']=2;p.feed(-1,0,pattern='1110',values=values);p.feed(0,-2,1,values=[4,-2,6,9]);p.put(0,-1,'overflow',1);p.put(0,0,'priorityMerger');p.hub(1,0,60,minimum={0:45,1:15});p.put(-1,-1,'distributor',2);p.put(-2,-1,'sq',1);p.put(-2,0,'cube',2);p.belt(-3,0,2);p.belt(-4,0,3);p.put(-4,-1,'merger',2);p.hub(-5,-1,45,[1],rule='sixth');p.put(-1,-2,'sq',2);p.put(-2,-2,'cube',2);p.belt(-3,-2,2);p.belt(-4,-2,1)
p.extra['regimes']=[dict(name='Full premium supply',sources=['1','1'],customers=[dict(minimum={0:60}),dict(quota=60)],minTotal=120)]
# 7–9: changing bottlenecks, changing demand, and reserve allocation.
p=new('Cooling allocation','Keep the square line saturated, then share all remaining pieces equally between the cube and reciprocal lines. The cooling upgrade changes the common processor cycle from three ticks to two.','Use backpressure to determine the primary flow, then balance whatever remains.')
p.extra['cycle']=3;p.feed(-1,0,values=values);p.put(0,0,'overflow');p.put(1,0,'sq');p.hub(2,0,20,rule='sq');p.put(0,1,'distributor',1);p.put(0,2,'cube',1);p.hub(0,3,20,rule='cube');p.put(-1,1,'inv',2);p.hub(-2,1,20,rule='inv')
p.extra['regimes']=[dict(name='Cooling restored',cycle=2,customers=[dict(quota=30),dict(quota=15),dict(quota=15)])]
p=new('Flexible product cascade','Saturate customers in order: squares, cubes, then reciprocals. Their demand changes independently; certify the same network in all three regimes without wasting any numbered freight.','Route unused freight to the next service instead of fixing a branching ratio.')
p.feed(-1,0,values=values);p.put(0,0,'overflow');p.put(1,0,'sq');p.hub(2,0,20,pattern='100',rule='sq');p.put(0,1,'overflow',1);p.put(0,2,'cube',1);p.hub(0,3,15,pattern='1000',rule='cube');p.put(-1,1,'inv',2);p.hub(-2,1,25,rule='inv')
p.extra['regimes']=[dict(name='First customer busy',customers=[dict(pattern='110',quota=40),dict(pattern='100000',quota=10),dict(quota=10)]),dict(name='Second customer busy',customers=[dict(pattern='100000',quota=10),dict(pattern='110',quota=40),dict(quota=10)])]
p=new('Adaptive reserve bottleneck','Saturate the square customer using S1 only. The reciprocal customer must absorb all remaining S1 freight, every S2 shipment and only the missing quantity from S3. Demand varies across three regimes.','Combine a variable surplus with a preferred intermittent source and a last-resort reserve.')
p.feed(-1,0,values=values);p.feed(3,0,1,pattern='1000',values=[4,6,-3]);p.feed(3,2,3,values=[8,2,-5]);p.put(0,0,'overflow');p.put(1,0,'sq');p.hub(2,0,30,[0],pattern='10',rule='sq');p.belt(0,1,0,3);p.put(3,1,'priorityMerger');p.put(4,1,'inv');p.hub(5,1,60,minimum={0:30,1:15,2:15},rule='inv')
p.extra['regimes']=[dict(name='Reduced demand',customers=[dict(pattern='100',quota=20),dict(minimum={0:40,1:15,2:5})],minTotal=80),dict(name='Peak demand',customers=[dict(pattern='110',quota=40),dict(minimum={0:20,1:15,2:25})],minTotal=100)]
# 10–12: tunnels are free, but the useful work is not.
p=new('Crossed finishing galleries','Two independent supplies must cross protected ground. Process each into two different finished products, retain their origins and deliver each shipment within seven ticks.','Plan independent short routes through the protected district before the finishing operations.')
p.bounds=[-6,-6,7,7];p.walls=[[-2,-2,2,2]];p.feed(-6,0,values=values);p.feed(0,-6,1,values=[3,-5,4,8]);p.tunnel(-5,0,0,9);p.tunnel(0,-5,1,9);p.put(5,0,'distributor');p.put(6,0,'sq');p.hub(7,0,30,[0],rule='sq',deadline=7);p.put(5,1,'cube',1);p.hub(5,2,30,[0],rule='cube',deadline=7);p.put(0,5,'distributor',1);p.put(0,6,'inv',1);p.hub(0,7,30,[1],rule='inv',deadline=7);p.put(-1,5,'sq',2);p.put(-2,5,'inv',2);p.hub(-3,5,30,[1],rule='invSq',deadline=7)
p=new('Express two-speed plant','Deliver 40 sixth-power pieces within ten ticks of emission and 20 unchanged pieces without a deadline. Processors accept one item every three ticks. The industrial floor is open.','Keep the expensive finishing fleet at full load and minimize the time spent transporting the urgent output.')
p.extra['cycle']=3;p.feed(-1,0,values=values);p.put(0,0,'distributor');p.put(1,0,'sq');p.put(2,0,'cube');p.put(3,0,'merger');p.put(0,1,'sq');p.put(1,1,'cube');p.belt(2,1,0);p.belt(3,1,3);p.tunnel(4,0,0,10);p.hub(15,0,40,rule='sixth',deadline=10);p.belt(0,-1,0,15);p.hub(15,-1,20)
p=new('Adaptive underground refinery','Prioritize premium supply and carry the combined trunk under protected ground. Saturate the square press; divide surplus between sixth powers and reciprocals. Certify the same refinery after a cooling upgrade.','Arbitrate before tunnelling, divert unused freight and finish the two remaining products.')
p.bounds=[-4,-3,17,5];p.walls=[[0,-3,8,5]];p.extra['cycle']=3
p.feed(-3,0,pattern='1110',values=values);p.feed(-2,-1,1,values=[4,6,8,10]);p.put(-2,0,'priorityMerger');p.tunnel(-1,0,0,10);p.put(10,0,'overflow');p.put(11,0,'sq');p.hub(12,0,20,rule='sq',minimum={0:15});p.put(10,1,'distributor',1);p.put(10,2,'cube',1);p.put(10,3,'sq',1);p.hub(10,4,20,rule='sixth',minimum={0:15});p.put(9,1,'inv',1);p.hub(9,2,20,rule='inv',minimum={0:15})
p.extra['regimes']=[dict(name='Cooling restored',cycle=2,customers=[dict(quota=30,minimum={0:15}),dict(quota=15,minimum={0:15}),dict(quota=15,minimum={0:15})])]
data=[p.export(i) for i,p in enumerate(plants)]
Path('src/logistics6212-data.ts').write_text('import type {LogisticsSpec} from "./logistics";\nexport const logistics6212Data:LogisticsSpec[]='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';\n')
Path('logistics6212-witnesses.ts').write_text('import type {Cell} from "./src/game";\nexport const logistics6212Witnesses:Cell[][]='+json.dumps([p.cells for p in plants],separators=(',',':'))+';\n')

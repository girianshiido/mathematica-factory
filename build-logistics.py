# Construct physically wired freight reference layouts. Only fixed sites and
# contract requirements are exported into the app; references remain test data.
import json
from pathlib import Path
dx=[1,0,-1,0];dy=[0,1,0,-1]
def at(x,y,d,n=1):return (x+n*dx[d],y+n*dy[d])
class Plant:
 def __init__(self,name,brief,hint):
  self.name=name;self.brief=brief;self.hint=hint;self.cells=[];self.sources=[];self.customers=[];self.bounds=None;self.walls=[];self.minTotal=None
 def put(self,x,y,id,d=0,**more):
  assert (x,y) not in [(c['x'],c['y']) for c in self.cells],(self.name,x,y,id)
  self.cells.append(dict(x=x,y=y,id=id,dir=d,**more))
 def feed(self,x,y,d=0,pattern='1'):
  i=len(self.sources);self.sources.append(dict(pattern=pattern,value=i+1));self.put(x,y,'feed',d,lane=i,res='S'+str(i+1));return i
 def hub(self,x,y,quota,allowed=None,pattern='1',minimum=None):
  i=len(self.customers);self.customers.append(dict(pattern=pattern,quota=quota,allowed=allowed if allowed is not None else list(range(len(self.sources))),**({'minimum':minimum} if minimum else {})));self.put(x,y,'hub',lane=i);return i
 def belt(self,x,y,d,n=1):
  for i in range(n):self.put(*at(x,y,d,i),'belt',d)
 def tree(self,x,y,d,children,flow,allowed=None,minimum=None):
  # children are nested lists of 2 or 3 branches, or 0 for a depot.
  self.put(x,y,'distributor',d)
  for branch,delta in zip(children,[0,1,3]):
   e=(d+delta)%4;rate=flow/len(children)
   if branch==0:self.hub(*at(x,y,e),int(rate),allowed,minimum=minimum)
   else:
    # Far enough for downstream radial layouts not to interfere.
    depth=lambda b:0 if b==0 else 1+max(map(depth,b))
    n=3**depth(branch)+1
    self.belt(*at(x,y,e),e,n-1)
    self.tree(*at(x,y,e,n),e,branch,rate,allowed,minimum)
 def tunnel(self,x,y,d,dist):
  self.put(x,y,'tunnelIn',d);self.put(*at(x,y,d,dist),'tunnelOut',d)
 def wall(self,x1,x2,y1,y2):
  self.walls.append([x1,y1,x2,y2])
 def export(self,index):
  fixed=[c for c in self.cells if c['id'] in ['feed','hub']]
  cost=sum(c['id'] not in ['belt','cross','hub','feed','tunnelIn','tunnelOut'] for c in self.cells)
  return dict(index=index,name=self.name,brief=self.brief,hint=self.hint,par=cost,terminals=fixed,sources=self.sources,customers=self.customers,footprint=len(self.cells),minTotal=self.minTotal or sum(c['quota'] for c in self.customers),**({'bounds':self.bounds,'walls':self.walls} if self.bounds else {}))
plants=[]
def new(name,brief,hint):
 p=Plant(name,brief,hint);plants.append(p);return p
# 1–8: increasing network topologies, constrained by unique original freight
for name,tree,brief in [
 ('Equal dispatch',[0,0],'Serve two customers equally from one full-rate supply.'),
 ('Three-way exchange',[0,0,0],'Share a supply among three equal customers without copying cargo.'),
 ('Four terminals',[[0,0],[0,0]],'Build a balanced four-way network.'),
 ('Asymmetric branches',[[0,0],[0,0,0]],'Two customers need 15 crates; three need 10.'),
 ('Six assembly lines',[[0,0],[0,0],[0,0]],'Feed six independent customers at equal rates.'),
 ('Octagonal distribution',[[[0,0],[0,0]],[[0,0],[0,0]]],'Reach eight customers through a three-stage network.'),
 ('Nine districts',[[0,0,0],[0,0,0],[0,0,0]],'Distribute one finite stream to nine customers.'),
]:
 p=new(name,brief,'A Distributor divides original cargo rather than copying it. Cascade different branching ratios to meet each quota.')
 p.feed(-1,0);p.tree(0,0,0,tree,60);p.minTotal=60
p=new('Interleaved megafactory','Combine two half-rate suppliers, serve 27 customers and deliver all 60 original crates per window. Every customer must receive both origins.','Merge both streams and build a three-stage ternary distribution tree. An odd number of channels preserves alternating origins.')
p.feed(-2,0,0,'10');p.feed(-1,-1,1,'01');p.put(-1,0,'merger');p.tree(0,0,0,[[[0,0,0],[0,0,0],[0,0,0]],[[0,0,0],[0,0,0],[0,0,0]],[[0,0,0],[0,0,0],[0,0,0]]],60,minimum={0:1,1:1});p.minTotal=60
# 9–16: priority and fallback. Primary supplies are genuinely intermittent.
def pri(name,pattern,secondary='1',third=None):
 p=new(name,'Run the trunk at full rate; meet the minimum deliveries from preferred suppliers in every window.','Give the high-priority supply the rear inlet. Use the other inlets only when the preferred line has no cargo.')
 p.feed(-1,0,0,pattern);p.feed(0,-1,1,secondary)
 if third:p.feed(0,1,3,third)
 p.put(0,0,'priorityMerger');return p
p=pri('Hot standby','1110');p.hub(1,0,60,minimum={0:45,1:15})
p=pri('Frequent outages','110');p.hub(1,0,60,minimum={0:40,1:20})
p=pri('Three-tier supply','1100','1000','1');p.hub(1,0,60,minimum={0:30,1:15,2:15})
p=pri('Balanced priority trunk','11110');p.tree(1,0,0,[0,0],60,minimum={0:24,1:6})
p=pri('Priority refinery','1110');p.put(1,0,'overflow');p.hub(2,0,20,pattern='100',minimum={0:12});p.hub(1,1,40,minimum={0:25})
p=pri('Priority three-way exchange','1110');p.tree(1,0,0,[0,0,0],60,minimum={0:15,1:5})
p=pri('Dual reserve network','1100','1000','1');p.brief='Feed nine customers from three suppliers; every customer must receive at least three primary crates and one from each reserve.';p.tree(1,0,0,[[0,0,0],[0,0,0],[0,0,0]],60,minimum={0:3,1:1,2:1});p.minTotal=60
p=new('Cascading reserve','Serve a continuous trunk using three supplies with overlapping availability, while retaining primary deliveries.','First combine the intermittent suppliers; give the resulting stream priority over emergency freight.')
p.feed(-2,0,0,'110');p.feed(-1,-1,1,'100000');p.put(-1,0,'merger');p.feed(0,-1,1,'1');p.put(0,0,'priorityMerger');p.put(1,0,'overflow');p.hub(2,0,20,pattern='100',minimum={0:10,1:10});p.tree(1,1,1,[0,0,0],40,minimum={0:10,2:3});p.minTotal=60;p.brief='Merge intermittent primary sources, prioritize them over emergency freight, then serve a throttled depot and three surplus customers.';p.hint='Combine primary streams, prioritize that trunk, divert surplus, then balance the excess branch.'
# 17–24: unequal service capacity and surplus routing
def ov(name,pattern,quota):
 p=new(name,'Keep the restricted customer saturated and send all excess freight to the other customer.','Feed the Overflow valve from behind. Its front goes to the restricted customer, its clockwise outlet receives surplus.')
 p.feed(-1,0);p.put(0,0,'overflow');p.hub(1,0,quota,pattern=pattern);return p
p=ov('Overflow startup','100',20);p.hub(0,1,40)
p=ov('Narrow service network','1000',15);p.tree(0,1,1,[0,0,0],45)
p=new('High-demand processing bank','Keep two throttled primary customers saturated and send excess to a third customer.','Join the primary branch to a Distributor; the two restricted depots consume 20 crates each.')
p.feed(-1,0);p.put(0,0,'overflow');p.put(1,0,'distributor');p.hub(2,0,20,pattern='100');p.hub(1,1,20,pattern='100');p.hub(0,1,20)
p=ov('Three customer cascade','1000',15);p.put(0,1,'overflow',1);p.hub(0,2,15,pattern='1000');p.hub(-1,1,30)
p=ov('Unequal cascade','100000',10);p.brief='Saturate three serial restricted customers (10, 15, 15) and route the final 20 crates to a fourth depot.';p.put(0,1,'overflow',1);p.hub(0,2,15,pattern='1000');p.put(-1,1,'belt',2);p.put(-2,1,'overflow',2);p.hub(-3,1,15,pattern='1000');p.hub(-2,0,20)
p=new('Combined surplus supply','Combine two half-rate lines and saturate the slow depot; deliver all excess to the other depot.','Merge the supplies, then divert overflow from the slow customer.')
p.feed(-2,0,0,'10');p.feed(-1,-1,1,'01');p.put(-1,0,'merger');p.put(0,0,'overflow');p.hub(1,0,20,pattern='100');p.hub(0,1,40)
p=pri('Service guarantee and surplus','1110');p.brief='Combine intermittent primary and reserve supplies. Keep the low-capacity line full and distribute surplus.';p.hint='Use preferred-inlet arbitration followed by backpressure routing.';p.put(1,0,'overflow');p.hub(2,0,15,pattern='1000');p.hub(1,1,45,minimum={0:30})
p=pri('Surplus distribution network','1110','100000','1');p.brief='Protect the primary supply; saturate a restricted customer and balance the surplus across six independent production lines.';p.hint='Prioritize the trunk, divert the surplus and cascade three-way then two-way distribution.';p.put(1,0,'overflow');p.hub(2,0,20,pattern='100',minimum={0:12});p.belt(1,1,1,3);p.tree(1,4,1,[[0,0],[0,0],[0,0]],40,minimum={0:3});p.minTotal=60
# 25–32: protected strips spanning a bounded site. Free endpoints, no surface bypass.
def site(name,brief,hint,bounds,walls):
 p=new(name,brief,hint);p.bounds=bounds;p.walls=walls;return p
p=site('Protected passage','Deliver freight across a protected surface. The two endpoints are free in the machine count.','Place aligned underground endpoints on opposite sides of the protected strip.',[-3,-2,3,2],[[0,-2,0,2]])
p.feed(-2,0);p.tunnel(-1,0,0,2);p.hub(2,0,60)
p=site('Twin service corridors','Carry two independent cargo streams through a protected strip to their assigned depots.','Use distinct aligned portal pairs; transport must retain the origin of each cargo.',[-3,-3,3,3],[[0,-3,0,3]])
for y,i in [(-2,0),(2,1)]:p.feed(-2,y)
for y,i in [(-2,0),(2,1)]:p.tunnel(-1,y,0,2);p.hub(2,y,60,[i])
p=site('Long underground span','Bridge a ten-tile forbidden zone in a single underground passage.','An entrance can connect to an aligned exit at most twelve tiles away.',[-3,-2,12,2],[[0,-2,9,2]])
p.feed(-2,0);p.tunnel(-1,0,0,11);p.hub(11,0,60)
p=site('Two protected districts','Pass through two protected districts with intermediate surface access.','The full distance exceeds the maximum tunnel length. Chain two underground links.',[-3,-2,18,2],[[0,-2,5,2],[9,-2,15,2]])
p.feed(-2,0);p.tunnel(-1,0,0,7);p.belt(7,0,0);p.tunnel(8,0,0,8);p.hub(17,0,60)
p=site('Underground exchange','Send one stream across the barrier and divide it among three customers beyond the wall.','Carry the trunk below the protected land, then distribute it.',[-3,-3,5,3],[[0,-3,0,3]])
p.feed(-2,0);p.tunnel(-1,0,0,2);p.tree(2,0,0,[0,0,0],60)
p=site('Emergency supply conduit','Prefer the intermittent supply, use the reserve during gaps and carry the combined trunk under protected land.','Place a Priority merger before the entrance.',[-5,-3,4,3],[[0,-3,1,3]])
p.feed(-3,0,0,'1110');p.feed(-2,-1,1,'1');p.put(-2,0,'priorityMerger');p.tunnel(-1,0,0,3);p.hub(3,0,60,minimum={0:45,1:15})
p=site('Surplus below the wall','Keep a slow customer saturated on the source side; send all surplus through a tunnel to the other district.','An Overflow valve sends its preferred stream toward the slow customer; turn the surplus line to the tunnel entrance.',[-4,-3,4,4],[[0,-3,0,4]])
p.feed(-3,0);p.put(-2,0,'overflow');p.hub(-1,0,20,pattern='100');p.put(-2,1,'belt',0);p.tunnel(-1,1,0,2);p.hub(2,1,40)
p=site('Subsurface industrial interchange','Serve six customers across two protected districts from one finite supply.','Split the supply into three branches, carry the long-distance trunk below two walls, then split each branch again.',[-4,-5,19,5],[[0,-5,5,5],[9,-5,15,5]])
p.feed(-3,0);p.put(-2,0,'distributor')
# front supplies distant district, side branches two customers on source side.
p.tunnel(-1,0,0,7);p.belt(7,0,0);p.tunnel(8,0,0,8);p.tree(17,0,0,[0,0],20)
p.tree(-2,1,1,[0,0],20);p.tree(-2,-1,3,[0,0],20)
assert len(plants)==32
data=[p.export(i) for i,p in enumerate(plants)]
Path('src/logistics-data.ts').write_text('// Generated by build-logistics.py. Fixed terminals and contract constraints only.\nimport type {LogisticsSpec} from "./logistics";\nexport const logisticsData:LogisticsSpec[]='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';\n')
Path('logistics-witnesses.ts').write_text('// Generated by build-logistics.py; physical reference layouts for testing only.\nimport type {Cell} from "./src/game";\nexport const logisticsWitnesses:Cell[][]='+json.dumps([p.cells for p in plants],separators=(',',':'))+';\n')

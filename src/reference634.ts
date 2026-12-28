import type {Mission} from './game';

// Achieved, no-research machine budgets and optional engineering bounds.
// Physical reference layouts and alternative independent floors live only in
// test fixtures. Contracts, quotas, timing, slot IDs and hints are unchanged.
export type Calibration634={machines:number;compact?:number;sources?:number};
export const reference634:Readonly<Record<number,Calibration634>>={"4":{"machines":10},"24":{"machines":19,"compact":323,"sources":3},"27":{"machines":62,"compact":1050},"28":{"machines":70,"compact":1203},"29":{"machines":118,"sources":16},"30":{"machines":151,"compact":3081,"sources":24},"31":{"machines":192,"sources":27},"59":{"machines":45,"compact":881,"sources":6},"60":{"machines":77,"compact":1337},"61":{"machines":111,"sources":17},"63":{"machines":189,"compact":4305,"sources":24},"91":{"machines":31,"sources":5},"93":{"machines":73,"compact":1110},"94":{"machines":84,"sources":17},"95":{"machines":114,"compact":2126},"124":{"machines":43,"sources":10},"125":{"machines":75,"compact":1411},"126":{"machines":110,"sources":19},"158":{"machines":103,"compact":1973,"sources":27},"187":{"machines":37,"compact":474},"188":{"machines":39,"compact":571},"189":{"machines":52,"compact":709},"190":{"machines":70,"compact":960},"219":{"machines":44,"compact":610},"220":{"machines":55,"sources":10},"221":{"machines":75,"compact":1343,"sources":9},"222":{"machines":122,"sources":15}};
const cache=new WeakMap<Mission,Mission>(),targets=new WeakMap<Mission,Calibration634>();
export function calibrated634(i:number,m:Mission):Mission{
 const c=reference634[i];if(!c)return m;
 let next=cache.get(m);
 if(!next){next={...m,par:c.machines,twoStar:Math.ceil(c.machines*1.25)};cache.set(m,next);targets.set(next,c);}
 return next;
}
export function calibration634(m:Mission){return targets.get(m);}

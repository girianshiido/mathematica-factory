import type {Mission} from './game';
// Optional, independently commissioned engineering bounds. The player never
// receives the test-only witness layouts. No quota, score or research changes.
export type Distinction639={compact?:number;sources?:number;reserve?:number[]};
export const reference639:Readonly<Record<number,Distinction639>>={"24":{"compact":208},"25":{"compact":439},"26":{"compact":1044},"27":{"compact":794},"28":{"compact":1151},"29":{"compact":2010},"31":{"compact":4044},"56":{"compact":225},"57":{"compact":283},"58":{"compact":385},"59":{"compact":771},"60":{"compact":1233},"61":{"compact":1737,"sources":15},"62":{"compact":2295},"63":{"compact":4066},"88":{"compact":79},"89":{"compact":108},"90":{"compact":144},"91":{"compact":403},"92":{"compact":583},"93":{"compact":989},"94":{"compact":1285},"95":{"compact":1980},"120":{"compact":96},"121":{"compact":161},"122":{"compact":319},"123":{"compact":355},"124":{"compact":730},"125":{"compact":1225},"127":{"sources":35},"152":{"compact":106},"153":{"compact":203},"154":{"compact":264},"155":{"compact":526},"156":{"compact":806},"157":{"compact":1321},"158":{"compact":1836},"159":{"compact":2980},"184":{"compact":120},"185":{"compact":194},"186":{"compact":270},"187":{"compact":353,"reserve":[25,25,25,15,25]},"188":{"compact":469,"reserve":[25,25,25,25,15,25]},"190":{"compact":835},"191":{"compact":1271},"216":{"compact":91},"217":{"compact":172},"218":{"compact":336},"219":{"compact":524},"220":{"compact":793},"221":{"compact":1237},"222":{"compact":2214},"223":{"compact":2626}};
const cache=new WeakMap<Mission,Mission>(),targets=new WeakMap<Mission,Distinction639>(),prior=new WeakMap<Mission,Mission>();
export function calibrated639(i:number,m:Mission):Mission{
 const c=reference639[i];if(!c||!m.foundry||m.foundry.pilot)return m;
 let next=cache.get(m);
 if(!next){next={...m};cache.set(m,next);targets.set(next,c);prior.set(next,m);}
 return next;
}
export function calibration639(m:Mission){return targets.get(m);}
export function preDistinctionRegime(m:Mission){return prior.get(m)??m;}

import type {Mission} from './game';

// Current, physically verified reference targets. The underlying orders, slot
// IDs, production demands and historical reference banks remain unchanged.
// A missing field retains the previous bound. These are achievable bounds,
// not proofs of mathematical optimality.
export type Calibration632={machines?:number;compact?:number;sources?:number};
export const reference632:Readonly<Record<number,Calibration632>>={"16":{"compact":22,"machines":14},"17":{"compact":407},"18":{"compact":547},"19":{"compact":718},"21":{"compact":1662},"22":{"compact":1807},"23":{"compact":2038},"48":{"compact":19,"machines":10,"sources":2},"49":{"compact":230},"50":{"compact":305},"51":{"compact":333},"52":{"compact":439},"53":{"compact":567},"54":{"compact":676},"55":{"compact":923},"68":{"machines":8},"80":{"compact":18},"81":{"compact":414},"82":{"compact":322},"83":{"compact":330},"84":{"compact":720},"85":{"compact":952},"86":{"compact":1489},"87":{"compact":2724},"100":{"machines":8},"111":{"machines":13},"112":{"compact":18,"sources":2},"113":{"compact":176},"114":{"compact":202},"115":{"compact":370},"116":{"compact":722},"117":{"compact":837},"118":{"compact":1450},"119":{"compact":1866},"144":{"compact":24},"148":{"compact":851},"149":{"compact":1589},"150":{"compact":2343},"151":{"compact":2517},"194":{"machines":2},"196":{"machines":7},"200":{"machines":9},"201":{"machines":7},"205":{"machines":7},"206":{"machines":10},"207":{"machines":18},"210":{"machines":10},"211":{"machines":10},"213":{"machines":10},"214":{"machines":10}};

const cache=new WeakMap<Mission,Mission>();
const targets=new WeakMap<Mission,Calibration632>();
export function calibrated632(i:number,m:Mission):Mission{
  const c=reference632[i];if(!c)return m;
  let next=cache.get(m);
  if(!next){
    next={...m,...(c.machines!==undefined?{par:c.machines,twoStar:Math.ceil(c.machines*1.25)}:{})};
    cache.set(m,next);targets.set(next,c);
  }
  return next;
}
export function calibration632(m:Mission){return targets.get(m);}

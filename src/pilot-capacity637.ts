import type {Mission} from './game';
import {capacityPars637} from './pilot-capacity637-pars';

// Same products, slots and depot positions; the industrial regime changes.
// Explicit stamping prevents old untimed measurements from certifying the
// new regime without a new test. Prior certificates remain access evidence.
export const pilotCapacityVersion=637;
export function isCapacityPilot(m:Mission){
  return !!m.foundry?.pilot&&m.industrial?.balanceVersion===pilotCapacityVersion;
}
const cache=new WeakMap<Mission,Mission>();
export function capacityPilot637(i:number,m:Mission):Mission{
  const c=capacityPars637[i];if(!c||!m.foundry?.pilot)return m;
  let next=cache.get(m);if(next)return next;
  const previous=capacityPars637[i-1]?.q??[];
  const added=c.q.length-previous.length;
  const raised=c.q.flatMap((n,j)=>j<previous.length&&n>previous[j]?[j]:[]);
  // Keep the mathematical product identities and their individual hints. The
  // phase brief describes the actual commercial change, not the construction.
  const brief=m.foundry.stage===0?'Commission both customers under timed machining. Every depot must sustain its own required rate.':
    !added?'No new customer. Increase capacity on the existing floor without losing established deliveries.':
    'Connect '+added+' new customer'+(added===1?'':'s')+' to the existing plant'+(raised.length?' and increase the specified upstream quotas.':'.');
  next={...m,processing:1,par:c.machines,twoStar:Math.ceil(c.machines*1.25),
    industrial:{...m.industrial!,quotas:[...c.q],reserve:[...c.reserve],previousQuotas:[...m.industrial!.quotas],balanceVersion:pilotCapacityVersion},
    foundry:{...m.foundry,brief,raised},hint:brief,lead:brief};
  cache.set(m,next);return next;
}

export function preCapacityRegime(m:Mission):Mission{
  if(!isCapacityPilot(m))return m;
  // Previous optional trial and commissioning records are still replayable.
  return {...m,processing:undefined,industrial:{...m.industrial!,quotas:[...m.industrial!.previousQuotas!],previousQuotas:undefined,balanceVersion:undefined}};
}

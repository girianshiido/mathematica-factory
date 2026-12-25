import type { Mission } from './game';
import {optimizedPars} from './optimization-pars';
export function calibrated<T extends Mission>(m:T,key:string):T{
  const par=optimizedPars[key];if(par===undefined||par>m.par)return m;
  return {...m,par,optimizationKey:key};
}

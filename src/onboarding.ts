// Initial campaign-only equipment licences. Saves created before 6.4 keep
// their previous access; Labs, industry, daily and Sandbox retain their rosters.
export const foundationLicences:Readonly<Record<string,number>>={
  mul:1,sub:2,split:3,cross:4,quo:5,mod:5,test:6,filter:6,sum:7,register:7,distributor:7,priorityMerger:8,overflow:8,
};
export function foundationToolAllowed(id:string,guided:boolean,wins:number){
  return !guided||wins>=(foundationLicences[id==='compare'?'test':id]??0);
}
export function foundationUnlocks(wins:number){
  return Object.keys(foundationLicences).filter(k=>foundationLicences[k]===wins);
}
export function foundationProgress(records:readonly (number|undefined)[]){
  let n=0;while(n<8&&records[n]!==undefined)n++;return n;
}

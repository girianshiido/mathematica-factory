import type {Mission} from './game';
import {num} from './math';
import {signalExchangePars} from './signal-exchange-pars';
const A=(n:number)=>(n%7)**2+1;
const B=(n:number)=>(n%5)**2+50;
const M=(n:number)=>n%3===0?B(n/3):A(n-Math.floor(n/3));
const lane=(name:string,goal:string,period:number,f:(n:number)=>number,lead:string,hint:string):Mission=>({
  name,d:5,goal,cycle:Array.from({length:period},(_,i)=>num(f(i+1))),count:20,par:0,test:()=>false,lead,hint
});
const lanes=[
  lane('Clock A','aₙ = (n mod 7)² + 1',7,A,'This is a residue clock with a quadratic transform.','Count from 1, reduce modulo 7, square and add 1.'),
  lane('Clock A telemetry','aₙ² · aₙ = (n mod 7)² + 1',7,n=>A(n)**2,'Reuse the clock A stream.','Square the values from the original A clock.'),
  lane('Clock B','bₙ = (n mod 5)² + 50',5,B,'Use a clock with a different period and a disjoint value range.','Count from 1, reduce modulo 5, square and add 50.'),
  lane('Clock B telemetry','2bₙ · bₙ = (n mod 5)² + 50',5,n=>2*B(n),'Reuse the clock B stream.','Double the values from the original B clock.'),
  lane('Scheduled export','u = a₁, a₂, b₁, a₃, a₄, b₂, …',105,M,'The schedule advances A twice, then B once. Each underlying clock has its own cursor.','With output index n, let k = floor(n/3). If n mod 3 = 0 choose bₖ; otherwise choose aₙ₋ₖ. The alternative is to combine two independently advancing streams under the same schedule.'),
  lane('Export checksum','uₙ mod 3 · u = a₁, a₂, b₁, a₃, a₄, b₂, …',105,n=>M(n)%3,'Reuse the scheduled export stream after it has been assembled.','Compute the remainder of each output of the scheduled export when divided by 3.'),
];
// Two continuous customers for each independent clock plus two exports of
// the asymmetric 2:1 mixture. Standard indexed arithmetic is always valid.
export const signalExchange:Mission={
  name:'Synchronous signal exchange',d:5,goal:'6 continuous, ordered production lines',lanes,count:20,
  par:signalExchangePars.machines,processing:1,industrial:{index:11,quotas:[15,15,8,8,25,25],reserve:[18,18,9,9,27,27],balanceVersion:61},
  signalExchange:true,test:()=>false,
  hint:'Deliver all six periodic products, including the asymmetric 2:1 export, continuously in exact order. The A and B telemetry contracts have independent clocks.'
};

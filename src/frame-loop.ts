// The next callback must be armed independently of optional render work.
// An exception must never permanently stop repainting and simulation ticks.
export function startFrameLoop(
  schedule:(callback:(now:number)=>void)=>unknown,
  frame:(now:number)=>void,
  fault:(error:unknown,now:number)=>void,
){
  const tick=(now:number)=>{
    schedule(tick);
    try{frame(now);}
    catch(error){fault(error,now);}
  };
  schedule(tick);
}

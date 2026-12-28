import type {Node} from './game';

// Pure presentation data: the selected snapshot and the live inlet queue
// are deliberately separate. An unsuccessful attempt never reuses a
// previous successful value. Queue devices have independent enqueue/release
// readings, explicitly labelled by the inspector.
export function machineReading(n:Node,ports:readonly number[]){
  const calculation=n.calculation;
  const previous=calculation?.inputs??n.receivedPorts;
  return {
    inputs:ports.map(d=>previous?.get(d)),
    waiting:ports.map(d=>n.input.get(d)),
    result:calculation?calculation.result:n.last,
    outputs:calculation?calculation.outputs:n.lastOutputs,
    error:calculation?.error,
    note:calculation?.note,
    attempted:!!calculation||!!previous?.size||!!n.last,
  };
}

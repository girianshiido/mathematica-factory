"""Pack physically verified pilot layouts into test-only JSON-shaped TS records.
Run build-capacity637.ts (bundled with esbuild) for each world first.
"""
import json
from pathlib import Path
pars = {}
for d in range(5):
    raw=json.loads(Path(f"/tmp/mf637-world-{d}.json").read_text())
    assert len(raw)==8
    proofs={}
    for i,rec in raw.items():
        pars[i]={k:rec[k] for k in ("q","reserve","machines","compact","sources")}
        plans=[]
        roles={}
        for role in ("best","compactPlan","supplyPlan","isolated","reservePlan"):
            plan=rec[role]
            if plan not in plans:plans.append(plan)
            roles[role]=plans.index(plan)
        proofs[i]={**roles,"plans":plans}
    Path(f"capacity637-witnesses-{d}.ts").write_text(
        "import type {pack} from './src/plans';\n"
        "export type CapacityWitness637={best:number;compactPlan:number;supplyPlan:number;isolated:number;reservePlan:number;plans:ReturnType<typeof pack>[]};\n"
        f"export const capacityWitnesses{d}:Record<number,CapacityWitness637>="+json.dumps(proofs,separators=(",",":"))+";\n")
Path("src/pilot-capacity637-pars.ts").write_text(
    "// Measured from ordinary-machine witness layouts; not global minima.\n"
    "export type CapacityPar637={q:number[];reserve:number[];machines:number;compact:number;sources:number};\n"
    "export const capacityPars637:Readonly<Record<number,CapacityPar637>>="+json.dumps(pars,separators=(",",":"))+";\n")

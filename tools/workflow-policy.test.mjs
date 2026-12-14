import { readFileSync } from 'node:fs';
import { route, pathFor, checkTransition } from './workflow-policy.mjs';
const config=JSON.parse(readFileSync(new URL('../config/workflow.json',import.meta.url),'utf8'));
const lanes=JSON.parse(readFileSync(new URL('../config/lanes.json',import.meta.url),'utf8'));
const fail=(code,details={})=>({ok:false,code,...details});
function runTests(config,lanes){
  const base={issue_id:"DBX-1",repository:"jihuayu/kova-dbx",lane:"dbx-contract",profile:"full",kind:"code",delivery:"lane",current_state:"Modeling",policy_revision:"p1",contract_revision:"c1",issue_revision:"i1",owner:"author",admission:{approved:true},subjects:Object.fromEntries([...new Set(Object.values(config.required_evidence).flat())].map(k=>[k,"subject-"+k]))};
  function req(g,to,extra={}){return {from:g.current_state,to,profile:g.profile,policy_revision:g.policy_revision,contract_revision:g.contract_revision,issue_revision:g.issue_revision,...extra};}
  function receipt(g,kind,over={}){return {kind,outcome:"passed",issue_id:g.issue_id,repository:g.repository,target:route(lanes,g).target,policy_revision:g.policy_revision,contract_revision:g.contract_revision,subject_revision:g.subjects[kind],receipt_id:"r-"+kind,producer_id:"reviewer",...over};}
  function evidence(g,from,to){const ks=[...(config.required_evidence[from]??[])];if(to==="In Lane")ks.push("landing_receipt");if(to==="Done")ks.push("delivery_receipt");if(to==="Done"&&g.kind==="code"&&from==="In Review")ks.push("landing_receipt");return [...new Set(ks)].map(k=>receipt(g,k));}
  function check(g,to,rs,extra){return checkTransition(config,lanes,g,req(g,to,extra),rs??[]);}
  const cases=[];
  function expect(name,actual,code){const ok=actual.code===code;if(!ok)throw new Error(name+": expected "+code+" got "+JSON.stringify(actual));cases.push(name);}
  for(const profile of ["fast","standard","full"]){
    let g={...base,profile};const path=pathFor(config,g).path;
    for(let i=0;i<path.length-1;i++){g={...g,current_state:path[i]};expect(profile+" "+path[i]+" -> "+path[i+1],check(g,path[i+1],evidence(g,path[i],path[i+1])),"advance");}
  }
  let g={...base};
  expect("cannot skip modeling",check(g,"Verification",[]),"stage_skip");
  expect("cannot exit modeling without receipts",check(g,"Implementation",[]),"missing_or_stale_evidence");
  let rs=evidence(g,"Modeling","Implementation");
  expect("stale contract",check(g,"Implementation",rs.map(r=>({...r,contract_revision:"old"}))),"missing_or_stale_evidence");
  expect("wrong lane",check(g,"Implementation",rs.map(r=>({...r,target:"lane/dbx-core"}))),"missing_or_stale_evidence");
  expect("wrong artifact",check(g,"Implementation",rs.map(r=>({...r,subject_revision:"old"}))),"missing_or_stale_evidence");
  expect("failed oracle",check(g,"Implementation",rs.map(r=>r.kind==="independent_oracle"?{...r,outcome:"failed"}:r)),"missing_or_stale_evidence");
  expect("self-authored oracle",check(g,"Implementation",rs.map(r=>({...r,producer_id:"author"}))),"missing_or_stale_evidence");
  expect("stale request",check(g,"Implementation",rs,{issue_revision:"old"}),"stale_request");
  expect("cannot downgrade profile",check(g,"Implementation",rs,{profile:"fast"}),"profile_change_requires_new_snapshot");
  expect("rollback needs reason",check(g,"Design",[]),"rollback_not_authorized");
  expect("rollback design",check(g,"Design",[],{reason:"contract flaw"}),"rollback");
  expect("pause with preserved stage",check(g,"Needs Human",[],{decision_ref:"decision-1",resume_state:"Modeling"}),"pause");
  expect("pause missing stage",check(g,"Needs Human",[],{decision_ref:"decision-1"}),"missing_decision_or_resume_state");
  g={...base,current_state:"Needs Human",resume_state:"Modeling",decision_ref:"decision-1",recovery_authorized:true};
  expect("resume request",check(g,"Resume",[],{decision_ref:"decision-1"}),"resume_requested");
  g={...g,current_state:"Resume",recovery_revalidated:true};
  expect("resume exact original stage",check(g,"Modeling",[]),"resume_stage");
  expect("resume cannot skip stage",check(g,"Implementation",[]),"invalid_resume");
  g={...base,current_state:"Todo",admission:{approved:false}};
  expect("todo not admissible",check(g,"Ready",[]),"admission_missing");
  g={...base,current_state:"In Review"};
  expect("review is not landing",check(g,"In Lane",[receipt(g,"independent_review")]),"missing_or_stale_evidence");
  g={...base,current_state:"In Review",delivery:"direct"};
  expect("direct code requires actual landing",check(g,"Done",[receipt(g,"independent_review"),receipt(g,"delivery_receipt")]),"missing_or_stale_evidence");
  g={...base,current_state:"In Lane"};
  expect("landed rollback needs corrective plan",check(g,"Implementation",[],{reason:"defect"}),"landed_change_requires_reconciliation");
  for(const [kind,profile] of [["research","full"],["design","standard"],["acceptance","standard"]]){
    g={...base,kind,profile,delivery:"direct"};const p=pathFor(config,g).path;
    for(let i=0;i<p.length-1;i++){g={...g,current_state:p[i]};expect(kind+" "+p[i]+" -> "+p[i+1],check(g,p[i+1],evidence(g,p[i],p[i+1])),"advance");}
  }
  if(route(lanes,{...base,lane:"dbx-integration"}).target!==lanes.integration_branch)throw Error("integration route");
  cases.push("integration route");
  expect("wrong repo",check({...base,repository:"other/repo"},"Implementation",[]),"wrong_repository");
  expect("unknown lane",check({...base,lane:"missing"},"Implementation",[]),"unknown_lane");
  return cases;
}
const cases=runTests(config,lanes);
for(const name of cases) console.log('PASS',name);
console.log(cases.length+' checks passed');

// Pure pilot policy. Structural checks only; authenticate the snapshot and evidence externally.
function fail(code, details={}) {return {ok:false,code,...details};}

function route(lanes, goal) {
  if (!goal || !/^DBX-[1-9]\d*$/.test(goal.issue_id??"")) return fail("invalid_issue");
  if (goal.repository!==lanes.repository) return fail("wrong_repository");
  const target=goal.lane==="dbx-integration"?lanes.integration_branch:lanes.lanes.find(x=>x.id===goal.lane)?.branch;
  if (!target) return fail("unknown_lane");
  return {ok:true,branch:lanes.feature_branch_pattern.replace("{issue_id}",goal.issue_id),target};
}

function pathFor(config, goal) {
  const profile=config.profiles[goal.profile];
  if (!Array.isArray(profile)) return fail("unknown_profile");
  const kind=goal.kind;
  if (kind==="research") {
    if (goal.profile!=="full"||goal.delivery!=="direct") return fail("research_plan_requires_full_direct");
    return {ok:true,path:["Ready","Research","Verification","In Review","Done"]};
  }
  if (kind==="design") {
    if (goal.profile==="fast"||goal.delivery!=="direct") return fail("invalid_design_plan");
    return {ok:true,path:profile.slice(0,profile.indexOf("Design")+1).concat(["In Review","Done"])};
  }
  if (kind!=="code"&&kind!=="acceptance") return fail("unknown_kind");
  if (kind==="acceptance") {
    if (goal.delivery!=="direct") return fail("invalid_acceptance_plan");
    return {ok:true,path:["Ready","Verification","In Review","Done"]};
  }
  const tail=config.delivery[goal.delivery];
  if (!Array.isArray(tail)||!["lane","direct"].includes(goal.delivery)) return fail("invalid_delivery");
  return {ok:true,path:profile.concat(tail.slice(1))};
}

function checkTransition(config, lanes, goal, request, receipts) {
  // Structural validation against an accepted snapshot and externally authenticated receipts.
  // This function does not authenticate people, check signatures, read Git or mutate Linear.
  const routing=route(lanes,goal); if(!routing.ok)return routing;
  const plan=pathFor(config,goal); if(!plan.ok)return plan;
  const {path}=plan;
  if(!goal.policy_revision||!goal.contract_revision||!goal.issue_revision||!goal.owner||!goal.subjects||typeof goal.subjects!=="object")return fail("missing_accepted_snapshot");
  const {from,to}=request??{};
  if(from!==goal.current_state)return fail("stale_state");
  if(request.policy_revision!==goal.policy_revision||request.issue_revision!==goal.issue_revision||request.contract_revision!==goal.contract_revision)return fail("stale_request");
  if(request.profile!==goal.profile)return fail("profile_change_requires_new_snapshot");
  if(!Array.isArray(receipts))return fail("invalid_receipts");
  const interrupted=["Needs Human","Resume"];
  const isPlanning=["Triage","Backlog","Todo"].includes(from);
  if(isPlanning) {
    const allowed={Triage:["Backlog","Todo"],Backlog:["Todo"],Todo:["Backlog","Ready"]};
    if(!allowed[from]?.includes(to))return fail("invalid_planning_transition");
    if(to==="Ready"&&goal.admission?.approved!==true)return fail("admission_missing");
    return {ok:true,code:"planning_transition",target:routing.target};
  }
  if(to==="Needs Human"&&path.includes(from)&&from!=="Done"){
    if(!request.decision_ref||request.resume_state!==from)return fail("missing_decision_or_resume_state");
    return {ok:true,code:"pause",resume_state:from,target:routing.target};
  }
  if(from==="Needs Human"&&to==="Resume"){
    if(!path.includes(goal.resume_state)||goal.resume_state==="Done"||!request.decision_ref||request.decision_ref!==goal.decision_ref||goal.recovery_authorized!==true)return fail("recovery_not_authorized");
    return {ok:true,code:"resume_requested",resume_state:goal.resume_state,target:routing.target};
  }
  if(from==="Resume"){
    if(to!==goal.resume_state||!path.includes(to)||to==="Done"||goal.recovery_authorized!==true||goal.recovery_revalidated!==true)return fail("invalid_resume");
    return {ok:true,code:"resume_stage",target:routing.target};
  }
  if(interrupted.includes(to)||from===config.legacy_started_state)return fail("explicit_reconciliation_required");
  const a=path.indexOf(from),b=path.indexOf(to);
  if(a<0||b<0||from==="Done")return fail("invalid_stage");
  if(b<a){
    const allowed=config.rollback[from]??(from==="In Review"||from==="In Lane"?["Research","Design","Modeling","Implementation","Verification"]:[]);
    if(!allowed.includes(to)||!request.reason?.trim())return fail("rollback_not_authorized");
    // In Lane has already landed: a corrective issue/revert or accepted new plan is necessary.
    if(from==="In Lane")return fail("landed_change_requires_reconciliation");
    return {ok:true,code:"rollback",target:routing.target,invalidate_from:to,invalidated_stages:path.slice(b)};
  }
  if(b!==a+1)return fail("stage_skip");
  if(from==="Ready"&&goal.admission?.approved!==true)return fail("admission_missing");
  const required=[...(config.required_evidence[from]??[])];
  if(to==="In Lane")required.push("landing_receipt");
  if(to==="Done")required.push("delivery_receipt");
  if(to==="Done"&&goal.kind==="code"&&from==="In Review")required.push("landing_receipt");
  for(const kind of new Set(required)){
    const subject=goal.subjects[kind];
    if(typeof subject!=="string"||!subject.trim())return fail("missing_subject",{kind});
    const matched=receipts.some(r=>r&&r.kind===kind&&r.outcome==="passed"&&
      r.issue_id===goal.issue_id&&r.repository===goal.repository&&r.target===routing.target&&
      r.policy_revision===goal.policy_revision&&r.contract_revision===goal.contract_revision&&
      r.subject_revision===subject&&typeof r.receipt_id==="string"&&r.receipt_id.trim()&&
      typeof r.producer_id==="string"&&r.producer_id.trim()&&
      (!["independent_review","independent_oracle","verification_receipt","accepted_design"].includes(kind)||r.producer_id!==goal.owner));
    if(!matched)return fail("missing_or_stale_evidence",{kind});
  }
  return {ok:true,code:"advance",target:routing.target};
}

export { route, pathFor, checkTransition };

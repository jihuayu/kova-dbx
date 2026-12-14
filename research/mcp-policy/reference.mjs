// DBX-48: application policy reference only; no MCP transport or client conformance.
import assert from 'node:assert/strict';
const tools=new Set(['query.start','query.result','query.cancel','mutation.propose']);
const table=new Map(), auth=new Map();let next=0;
function grant(principal,scopes){const old=auth.get(principal);auth.set(principal,{epoch:(old?.epoch??0)+1,scopes:new Set(scopes)});}
function call(principal,tool,args,now){
  const a=auth.get(principal);
  const denied=()=>({ok:false,error:'denied'});
  if(!a||!tools.has(tool)||!a.scopes.has(tool))return denied();
  if(tool==='query.start'){
    if(args.fixture!=='read-only'||!Number.isSafeInteger(now))return denied();
    if(table.size>=4)return {ok:false,error:'capacity'};
    const id=String(++next);table.set(id,{principal,epoch:a.epoch,expires:now+10,canceled:false});return {ok:true,handle:id};
  }
  if(tool==='mutation.propose')return {ok:true,state:'awaiting_approval'};
  const h=table.get(args.handle);
  if(!h||h.principal!==principal||h.epoch!==a.epoch||now>=h.expires)return denied();
  if(tool==='query.cancel'){h.canceled=true;return {ok:true,state:'cancel_requested'};}
  if(h.canceled)return {ok:false,error:'cancellation_pending'};
  if(!Number.isSafeInteger(args.limit)||args.limit<1||args.limit>2)return {ok:false,error:'budget'};
  return {ok:true,rows:[['9007199254740993']].slice(0,args.limit)};
}
grant('a',[...tools]);grant('b',[...tools]);
const h=call('a','query.start',{fixture:'read-only'},0).handle;
assert.equal(call('a','query.result',{handle:h,limit:1},1).rows[0][0],'9007199254740993');
assert.equal(call('b','query.result',{handle:h,limit:1},1).error,'denied');
assert.equal(call('a','query.result',{handle:h,limit:3},1).error,'budget');
assert.equal(call('a','query.result',{handle:h,limit:1},10).error,'denied');
assert.equal(call('a','query.start',{fixture:'write'},1).error,'denied');
assert.equal(call('a','mutation.approve',{},1).error,'denied');
assert.equal(call('a','mutation.propose',{},1).state,'awaiting_approval');
assert.equal(call('a','query.cancel',{handle:h},2).state,'cancel_requested');
assert.equal(call('a','query.result',{handle:h,limit:1},2).error,'cancellation_pending');
grant('a',[...tools]);assert.equal(call('a','query.result',{handle:h,limit:1},3).error,'denied');
for(let i=0;i<3;i++)assert.equal(call('a','query.start',{fixture:'read-only'},3).ok,true);
assert.equal(call('a','query.start',{fixture:'read-only'},3).error,'capacity');
console.log('PASS application policy: owner, epoch, expiry, permission, approval separation, cancel request, result and handle limits');

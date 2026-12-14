import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

function canonical(ir){
  if(!ir||ir.schema_version!==1||ir.service!=="probe"||!Array.isArray(ir.methods))throw Error("unsupported service");
  const ids=new Set(),names=new Set();
  const methods=ir.methods.map(m=>{
    if(!Number.isSafeInteger(m.id)||m.id<1||ids.has(m.id)||names.has(m.name))throw Error("duplicate or invalid id");
    if(!["get","add"].includes(m.name)||m.input!=="i64"||m.output!=="i64"||m.effect!=="pure"||m.permission!=="read")throw Error("unsupported method contract");
    const expected=m.name==="add"?["Denied","Overflow"]:["Denied"];
    if(!Array.isArray(m.errors)||JSON.stringify([...m.errors].sort())!==JSON.stringify(expected))throw Error("unsupported error contract");
    ids.add(m.id);names.add(m.name);
    return {id:m.id,name:m.name,input:m.input,output:m.output,effect:m.effect,permission:m.permission,errors:expected};
  }).sort((a,b)=>a.id-b.id);
  return {schema_version:1,service:"probe",methods};
}

function compatible(old,next){
  const before=canonical(old),after=canonical(next);
  return before.methods.every(m=>JSON.stringify(m)===JSON.stringify(after.methods.find(n=>n.id===m.id)));
}

function generate(ir){
  const c=canonical(ir);
  return c.methods.map(m=>`// Service method ${m.id}, ${m.effect}, permission: ${m.permission}\npub fn direct_${m.name}(ctx: CallContext, value: i64) -> Result[i64, RpcError] {\n    if !ctx.read_allowed { return Err(RpcError.Denied) }\n    return core_${m.name}(value)\n}\n`).join("\n");
}

const ir=JSON.parse(readFileSync(new URL('./service-ir.json',import.meta.url),'utf8'));
assert.equal(generate(ir),generate({...ir,methods:[...ir.methods].reverse()}));
assert.throws(()=>generate({...ir,methods:[ir.methods[0],ir.methods[0]]}));
assert.throws(()=>generate({...ir,methods:[{...ir.methods[0],input:'String'}]}));
assert.equal(compatible(ir,{...ir,methods:[{...ir.methods[0],id:3},ir.methods[1]]}),false);
assert.equal(compatible(ir,{...ir,methods:[ir.methods[1]]}),false);
assert.equal(compatible(ir,{...ir,methods:[...ir.methods].reverse()}),true);
const core=readFileSync(new URL('./core.kova.part',import.meta.url),'utf8');
const test=readFileSync(new URL('./fixture.kova.part',import.meta.url),'utf8');
if(process.argv.length!==3)throw Error('usage: node generate_direct.mjs OUTPUT.kova');
writeFileSync(process.argv[2],core+'\n'+generate(ir)+'\n'+test);
console.log('DBX-46 deterministic generation and compatibility checks PASS');

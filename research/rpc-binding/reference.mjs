// DBX-46: Node reference experiment, not a Kova binding or production RPC stack.
import assert from 'node:assert/strict';
import http from 'node:http';
const ir={version:1,methods:[{id:2,name:'get',input:'i64',output:'i64'},{id:1,name:'add',input:'i64',output:'i64'}]};
function generate(ir){
  const methods=[...ir.methods].sort((a,b)=>a.id-b.id);
  if(new Set(methods.map(m=>m.id)).size!==methods.length||new Set(methods.map(m=>m.name)).size!==methods.length)throw Error('duplicate');
  if(methods.some(m=>!Number.isSafeInteger(m.id)||m.id<1||!['add','get'].includes(m.name)||m.input!=='i64'||m.output!=='i64'))throw Error('unsupported');
  return JSON.stringify({version:ir.version,methods});
}
const contract=JSON.parse(generate(ir));
const lo=-(1n<<63n),hi=(1n<<63n)-1n;
function check(v){if(typeof v!=='bigint'||v<lo||v>hi)throw Error('invalid i64');return v;}
function decode(s){if(typeof s!=='string'||!/^(-?[1-9][0-9]*|0)$/.test(s)||s.length>20)throw Error('invalid i64');return check(BigInt(s));}
const core={add:(v)=>check(check(v)+1n),get:check};
const native=Object.fromEntries(contract.methods.map(m=>[m.name,(v)=>core[m.name](v)]));
const server=http.createServer(async(req,res)=>{
  function respond(status,body){res.writeHead(status,{'content-type':'application/json'});res.end(JSON.stringify(body));}
  if(req.method!=='POST'||req.url!=='/rpc')return respond(404,{error:'not found'});
  if(req.headers['x-contract-version']!=='1')return respond(409,{error:'version'});
  if(req.headers['x-test-principal']!=='fixture')return respond(403,{error:'denied'});
  try{
    let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>256){respond(413,{error:'budget'});return;}chunks.push(chunk);}
    const body=JSON.parse(Buffer.concat(chunks).toString());
    const method=contract.methods.find(m=>m.id===body.id);
    if(!method)return respond(404,{error:'method'});
    respond(200,{value:core[method.name](decode(body.arg)).toString()});
  }catch{respond(400,{error:'invalid argument'});}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
  const url=`http://127.0.0.1:${server.address().port}/rpc`;
  async function post(body,headers={}){const res=await fetch(url,{method:'POST',headers:{'content-type':'application/json','x-contract-version':'1','x-test-principal':'fixture',...headers},body:JSON.stringify(body)});return {status:res.status,body:await res.json()};}
  const remote=Object.fromEntries(contract.methods.map(m=>[m.name,async(v)=>{const r=await post({id:m.id,arg:check(v).toString()});if(r.status!==200)throw Error(r.body.error);return decode(r.body.value);} ]));
  assert.equal(generate(ir),generate({...ir,methods:[...ir.methods].reverse()}));
  assert.throws(()=>generate({...ir,methods:[ir.methods[0],ir.methods[0]]}));
  for(const v of [lo,-9007199254740993n,0n,9007199254740993n,hi-1n]){assert.equal(await remote.get(v),native.get(v));assert.equal(await remote.add(v),native.add(v));}
  assert.equal(await remote.get(hi),hi);assert.throws(()=>native.add(hi));await assert.rejects(()=>remote.add(hi));
  assert.equal((await post({id:1,arg:'0'},{'x-contract-version':'2'})).status,409);
  assert.equal((await post({id:1,arg:'0'},{'x-test-principal':'other'})).status,403);
  assert.equal((await post({id:99,arg:'0'})).status,404);
  for(const arg of [0,'01','-0','9223372036854775808'])assert.equal((await post({id:2,arg})).status,400);
  assert.equal((await post({id:2,arg:'1'.repeat(300)})).status,413);
  console.log('PASS deterministic generation, exact i64 direct/HTTP parity, overflow, version, permission, unknown method, invalid encoding, body budget');
}finally{await new Promise(resolve=>server.close(resolve));}

// DBX-50: host-side accounting model, not x.script, a sandbox, or a VM fuel implementation.
import assert from 'node:assert/strict';
class Realm {
  constructor(){this.epoch=1;this.enabled=true;this.cpu=8;this.bytes=32;this.calls=2;this.pending=new Map();this.next=0;}
  admit(epoch,cap,bytes){
    if(!this.enabled||epoch!==this.epoch)return 'stale';
    if(cap!=='format')return 'denied';
    if(!Number.isSafeInteger(bytes)||bytes<0||bytes>this.bytes||this.calls===0)return 'budget';
    this.calls--;this.bytes-=bytes;const id=++this.next;this.pending.set(id,{epoch,bytes});return id;
  }
  burn(n){if(!this.enabled||!Number.isSafeInteger(n)||n<0||n>this.cpu)return false;this.cpu-=n;return true;}
  finish(id,epoch){const ticket=this.pending.get(id);if(!ticket||ticket.epoch!==epoch)return 'unknown';this.pending.delete(id);this.bytes+=ticket.bytes;return this.enabled&&epoch===this.epoch?'published':'cleanup_only';}
  disable(){this.enabled=false;this.epoch++;return this.pending.size?'restart_required':'quiet';}
}
let r=new Realm();assert.equal(r.burn(8),true);assert.equal(r.burn(1),false);assert.equal(r.burn(-1),false);
assert.equal(r.admit(1,'net',1),'denied');assert.equal(r.admit(1,'format',33),'budget');
let a=r.admit(1,'format',20);assert.equal(r.admit(1,'format',20),'budget');
let b=r.admit(1,'format',12);assert.equal(r.admit(1,'format',0),'budget');
assert.equal(r.finish(a,2),'unknown');assert.equal(r.finish(a,1),'published');assert.equal(r.finish(a,1),'unknown');
assert.equal(r.disable(),'restart_required');assert.equal(r.admit(1,'format',1),'stale');assert.equal(r.finish(b,1),'cleanup_only');assert.equal(r.bytes,32);
console.log('PASS reference host ledger: separate fuel/call/byte counters, denied capability, duplicate and wrong-generation completion, disable and late cleanup');

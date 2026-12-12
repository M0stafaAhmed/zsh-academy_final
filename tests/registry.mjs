import assert from 'node:assert/strict';
import {createRegistryHandler} from '../server/registry.mjs';
let rows=[],etag=0;const store={read:async()=>({rows:structuredClone(rows),etag}),write:async(next,expected)=>{if(expected!==etag)return false;rows=structuredClone(next);etag++;return true}};
const origin='https://preview.example.test',key='test-only-owner-key-not-a-real-secret-1234',clock=()=>new Date('2026-12-12T00:00:00Z');
const handler=createRegistryHandler({store,origin,environment:'preview',adminKey:key,clock,makeId:()=> 'a'.repeat(32)});
const input={consent:true,reference:'ZSH-QA-ABCDE-ABCDE-ABCDE-ABCDE',name:'Sample QA',policy:'ZSH-COMPLETION-1',qa:true,lessons:18,exercises:18,levels:7,results:Array.from({length:7},(_,id)=>({id,correct:3,total:4}))};
const post=(h,v)=>h(new Request(origin+'/api/certificates',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(v)}));
assert.equal((await post(handler,{...input,consent:false})).status,400);
assert.equal((await post(handler,{...input,results:input.results.map(r=>({...r,correct:2}))})).status,400);
assert.equal((await post(handler,{...input,qa:false})).status,400);
const production=createRegistryHandler({store,origin,environment:'production',adminKey:key,clock});
assert.equal((await post(production,input)).status,400);
const result=await post(handler,input);assert.equal(result.status,201);const data=await result.json();assert.equal(data.lookupUrl,origin+'/verify/?id='+'a'.repeat(32));assert.equal(data.record.average,75);assert.equal(rows.length,1);
assert.equal((await post(handler,input)).status,201);assert.equal(rows.length,1);
assert.equal((await post(handler,{...input,name:'Another sample'})).status,409);
const get=(query,headers={})=>handler(new Request(origin+'/api/certificates?'+query,{headers}));
assert.equal((await get('admin=1')).status,401);assert.equal((await get('admin=1',{Authorization:'Bearer wrong'})).status,401);
assert.equal((await get('id='+'b'.repeat(32))).status,404);
const found=await (await get('id='+'a'.repeat(32))).json();assert.equal(found.record.name,'Sample QA');assert.equal(rows[0].lookups,1);
const stats=await (await get('admin=1',{Authorization:'Bearer '+key})).json();assert.equal(stats.total,1);assert.equal(stats.lookups,1);assert.equal(stats.average,75);
console.log('PASS registry: consent, score bounds, QA isolation, stable lookup, idempotency, conflict, private admin, counter');

// Test authentication policy independently in an empty registry, without real credentials.
const emptyStore={read:async()=>({rows:[],etag:null}),write:async()=>{throw Error('Admin read must not write')}};
async function adminStatus(environment,configured,presented=configured){const h=createRegistryHandler({store:emptyStore,origin,environment,adminKey:configured,clock});return (await h(new Request(origin+'/api/certificates?admin=1',{headers:presented===undefined?{}:{Authorization:'Bearer '+presented}}))).status;}
for(const length of [0,1,11,12,13,16,31,32,33,64,256]){const value='x'.repeat(length);assert.equal(await adminStatus('production',value),length>=12&&length<=32?200:401);assert.equal(await adminStatus('preview',value),length>=32&&length<=256?200:401);}
for(const value of ['Aa1!@#$%^&*?','Abc def!1234','abcdefghijkL','123456789012']){assert.equal(await adminStatus('production',value),200);assert.equal(await adminStatus('production',value,'wrong-key-1234'),401);}
assert.equal(await adminStatus('production',undefined),401);assert.equal(await adminStatus('preview',undefined),401);
console.log('PASS admin credential policy: production 12–32 printable ASCII, preview 32–256, wrong and absent credentials rejected');

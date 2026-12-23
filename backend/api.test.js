import {test,after,before} from 'node:test';import assert from 'node:assert/strict';import {server} from './server.js';import cfg from './src/config.js';let app,base;
before(async()=>{app=server();await new Promise(r=>app.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${app.address().port}`});after(()=>new Promise(r=>app.close(r)));
async function call(path,method='GET',body,token){const r=await fetch(base+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`}:{ }),...(method==='POST'?{'Content-Type':'application/json'}:{})},...(method==='POST'?{body:JSON.stringify(body)}:{})});return {status:r.status,data:r.status===204?null:await r.json()}}
async function login(name){let r=await call('/auth/login','POST',{username:name,password:'demo-pass'});assert.equal(r.status,200);return r.data.token}
test('sessions, roles, ownership, validation, and domain conflicts',async()=>{
 let alice=await login('alice'),bob=await login('bob'),viewer=await login('viewer');assert.equal((await call('/auth/me')).status,401);assert.equal((await call('/auth/me','GET',null,alice)).data.role,'editor');
 let data=cfg.type==='loans'?{itemId:'i1'}:cfg.type==='orders'?{itemId:'i1',quantity:1}:cfg.type==='issues'?{title:'Lamp',description:'Broken',location:'Room'}:{title:'Request',description:'Details'};
 for (const itemId of ['', '   ', 42, null]) { const bad={...data,itemId}; assert.equal((await call('/'+cfg.base,'POST',bad,alice)).status,400); }
 assert.equal((await call('/'+cfg.base,'POST',data,viewer)).status,403);assert.equal((await call('/'+cfg.base,'POST',{},alice)).status,400);
 let made=await call('/'+cfg.base,'POST',data,alice);assert.equal(made.status,201);const id=made.data.id;assert.equal((await call('/'+cfg.base+'/'+id,'GET',null,bob)).status,404);assert.equal((await call('/'+cfg.base+'/missing','GET',null,bob)).status,404);
 if(cfg.type==='loans'){assert.equal((await call('/loans','POST',data,bob)).status,409);assert.equal((await call('/loans/'+id+'/return','POST',{},alice)).status,200);assert.equal((await call('/loans/'+id+'/return','POST',{},alice)).status,409);assert.equal((await call('/loans','POST',data,bob)).status,201)}
 if(cfg.type==='orders'){assert.equal((await call('/orders','POST',{itemId:'i1',quantity:2},bob)).status,409);assert.equal((await call('/items','GET',null,alice)).data[0].stock,1);assert.equal(made.data.unitPrice,4500)}
 if(cfg.type==='approvals'){let t=await login('approver');assert.equal((await call('/requests/'+id+'/decision','POST',{outcome:'approved',comment:'OK'},t)).status,200);assert.equal((await call('/requests/'+id+'/decision','POST',{outcome:'rejected',comment:'No'},t)).status,409);assert.equal((await call('/requests/'+id,'GET',null,alice)).data.decision.comment,'OK')}
 if(cfg.type==='issues'){let t=await login('technician');assert.equal((await call('/issues/'+id+'/status','POST',{status:'resolved'},t)).status,409);assert.equal((await call('/issues/'+id+'/status','POST',{status:'in_progress'},t)).status,200);assert.equal((await call('/issues/'+id+'/notes','POST',{text:'Working'},t)).status,201);assert.equal((await call('/issues/'+id,'GET',null,alice)).data.notes[0].text,'Working')}
 assert.equal((await call('/auth/logout','POST',{},alice)).status,204);assert.equal((await call('/auth/me','GET',null,alice)).status,401);
});
test('simultaneous competing operations have one winner',async()=>{
 let app2=server();await new Promise(r=>app2.listen(0,'127.0.0.1',r));let prev=base;base=`http://127.0.0.1:${app2.address().port}`;
 try {let a=await login('alice'),b=await login('bob');let results;
 if(cfg.type==='loans') results=await Promise.all([call('/loans','POST',{itemId:'i1'},a),call('/loans','POST',{itemId:'i1'},b)]);
 if(cfg.type==='orders') results=await Promise.all([call('/orders','POST',{itemId:'i1',quantity:2},a),call('/orders','POST',{itemId:'i1',quantity:2},b)]);
 if(cfg.type==='approvals'){let t=await login('approver');results=await Promise.all([call('/requests/a1/decision','POST',{outcome:'approved',comment:'Yes'},t),call('/requests/a1/decision','POST',{outcome:'rejected',comment:'No'},t)])}
 if(cfg.type==='issues'){let t=await login('technician');results=await Promise.all([call('/issues/a1/status','POST',{status:'in_progress'},t),call('/issues/a1/status','POST',{status:'in_progress'},t)])}
 assert.deepEqual(results.map(x=>x.status).sort(),cfg.type==='loans'||cfg.type==='orders'?[201,409]:[200,409]);
 } finally {base=prev;await new Promise(r=>app2.close(r))}
});

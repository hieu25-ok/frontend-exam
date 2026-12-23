import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {server} from '../server.js';
import config from '../src/config.js';
import {createStore} from '../src/dao/memory-store.js';
import {createSession} from '../src/abl/session.js';
import createRecord from '../src/abl/create-record-abl.js';
import routes from '../src/api/routes.js';
let app,base;
before(async()=>{app=server();await new Promise(r=>app.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${app.address().port}`});
after(()=>new Promise(r=>app.close(r)));
test('all operations have dedicated endpoint, controller, ABL and validation when needed',()=>{
 assert.ok(routes.length>=8);for(const op of routes){assert.equal(typeof op.controller,'function');if(op.method==='post')assert.ok(op.schema);}
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','src');
 for(const file of fs.readdirSync(path.join(root,'api/endpoints')).filter(x=>x.endsWith('-endpoint.js'))){
  const name=file.replace(/-endpoint\.js$/,'');
  for(const part of [`controller/${name}-controller.js`,`abl/${name}-abl.js`,`documentation/operations/${name}-documentation.js`]) assert.ok(fs.existsSync(path.join(root,part)),part);
  if(['login','logout','create-record','return-loan','decide-request','change-status','add-note'].includes(name)) assert.ok(fs.existsSync(path.join(root,'api/validation',name+'-validation.js')),name);
 }
});
test('application operation enforces role and validates without HTTP',()=>{
 const store=createStore(config.type),session=createSession(store),deps={store,session,type:config.type};
 const editorToken=session.login({username:'alice',password:'demo-pass'}).token;
 const viewerToken=session.login({username:'viewer',password:'demo-pass'}).token;
 const body=config.type==='loans'?{itemId:'i1'}:config.type==='orders'?{itemId:'i1',quantity:1}:config.type==='issues'?{title:'Lamp',description:'',location:'Lab'}:{title:'Request',description:''};
 assert.throws(()=>createRecord(deps,{token:viewerToken,user:{name:'viewer',role:'viewer'},body}),e=>e.status===403);
 assert.throws(()=>createRecord(deps,{token:editorToken,user:{name:'alice',role:'editor'},body:{}}),e=>e.status===400);
 assert.throws(()=>createRecord(deps,{token:'invalid',body}),e=>e.status===401);
 const made=createRecord(deps,{token:editorToken,user:{name:'alice',role:'editor'},body});assert.equal(made.status,201);assert.equal(made.data.ownerId,'alice');
});
test('Swagger and local assets are public and authentication works',async()=>{
 const docs=await fetch(base+'/api-docs/');assert.equal(docs.status,200);const html=await docs.text();assert.match(html,/swagger-ui/);
 for(const path of ['/api-docs/swagger-ui.css','/api-docs/swagger-ui-bundle.js','/api-docs/swagger-ui-init.js'])assert.equal((await fetch(base+path)).status,200,path);
 const spec=await (await fetch(base+'/openapi.json')).json();assert.equal(spec.openapi,'3.0.3');assert.ok(spec.paths['/'+config.base]);assert.equal(spec.components.securitySchemes.bearerAuth.scheme,'bearer');
 const login=await fetch(base+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'alice',password:'demo-pass'})});const {token}=await login.json();assert.ok(token);
 const me=await fetch(base+'/auth/me',{headers:{Authorization:'Bearer '+token}});assert.equal(me.status,200);assert.equal((await me.json()).id,'alice');
});
test('validation and error codes are consistent over HTTP',async()=>{
 const login=await fetch(base+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'alice',password:'demo-pass'})});const {token}=await login.json();
 async function post(body,contentType='application/json'){return fetch(base+'/'+config.base,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':contentType},body});}
 assert.equal((await post('{')).status,400);assert.equal((await post('{}','text/plain')).status,415);
 const bad=await post(JSON.stringify({unknown:true}));assert.equal(bad.status,400);assert.equal((await bad.json()).errorCode,'INVALID_INPUT');
 assert.equal((await fetch(base+'/'+config.base)).status,401);
});

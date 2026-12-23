import express from 'express';
import swaggerUi from 'swagger-ui-express';
import Ajv from 'ajv';
import routes from './routes.js';
import { specification } from '../documentation/openapi.js';
export function createApi(deps,config){
 const app=express(), ajv=new Ajv({allErrors:true});app.disable('x-powered-by');
 app.use((req,res,next)=>{res.set('Access-Control-Allow-Origin','*');res.set('Access-Control-Allow-Headers','Authorization, Content-Type');res.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');res.set('Cache-Control','no-store');if(req.method==='OPTIONS')return res.sendStatus(204);next()});
 const spec=specification(config);app.get('/openapi.json',(req,res)=>res.json(spec));app.use('/api-docs',swaggerUi.serve,swaggerUi.setup(spec,{swaggerOptions:{validatorUrl:null,persistAuthorization:false}}));
 for(const op of routes){const validate=op.schema?ajv.compile(op.schema):null;
  app[op.method](op.path,(req,res,next)=>{try{
   if(Object.keys(req.query).length)throw {status:400,code:'INVALID_INPUT'};
   let body={};if(op.method==='post'){if(!req.is('application/json'))throw {status:415,code:'UNSUPPORTED_MEDIA_TYPE'};return express.text({type:'application/json',limit:'8kb'})(req,res,err=>{if(err)return next(err);try{body=JSON.parse(req.body)}catch{return next({status:400,code:'INVALID_INPUT'})} run(body)});}run(body);
   function run(body){try{let token,user;if(op.policy!=='public'){({token,user}=deps.session.authenticate(req.get('Authorization')));if(op.policy!=='auth'&&user.role!==op.policy)throw {status:403,code:'FORBIDDEN'}}if(validate&&!validate(body))throw {status:400,code:'INVALID_INPUT'};const result=op.controller(deps,{token,user,body,id:req.params.id});if(result.status===204)return res.status(204).end();res.status(result.status).json(result.data)}catch(e){next(e)}}
  }catch(e){next(e)}})
 }
 app.use((req,res,next)=>{try{deps.session.authenticate(req.get('Authorization'));res.status(404).json({errorCode:'NOT_FOUND'})}catch(e){next(e)}});
 app.use((error,req,res,next)=>{if(res.headersSent)return next(error);if(error.type==='entity.too.large')return res.status(413).json({errorCode:'BODY_TOO_LARGE'});const status=error.status||500;res.status(status).json({errorCode:status>=500?'INTERNAL_ERROR':error.code||'INTERNAL_ERROR'})});
 return app;
}

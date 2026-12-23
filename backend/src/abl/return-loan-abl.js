import schema from '../api/validation/return-loan-validation.js';
import { validate } from '../api/validation/validate.js';
import { randomUUID } from 'node:crypto';
import { fail } from '../shared/error.js';
import { visible } from './access.js';
export default function execute({store,session,type},{user,token,body,id}){if(!session)fail(401,'UNAUTHENTICATED');user=session.authenticate('Bearer '+(token||'')).user;if(!user||user.role!=='editor')fail(403,'FORBIDDEN');validate(schema,body);return store.transact(tx=>{const record=visible(tx,id,user,type);if(record.ownerId!==user.name)fail(403,'FORBIDDEN');if(record.status!=='active')fail(409,'ALREADY_RETURNED');record.status='returned';return {status:200,data:record}});}

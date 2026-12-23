import { randomUUID } from 'node:crypto';
import { fail } from '../shared/error.js';
import { visible } from './access.js';
export default function execute({store,session,type},{user,token,body,id}){if(!session)fail(401,'UNAUTHENTICATED');user=session.authenticate('Bearer '+(token||'')).user;return {status:200,data:store.listRecords().filter(r=>r.ownerId===user.name||(type==='approvals'&&user.role==='approver')||(type==='issues'&&user.role==='technician'))};}

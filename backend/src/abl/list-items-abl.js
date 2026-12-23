import { randomUUID } from 'node:crypto';
import { fail } from '../shared/error.js';
import { visible } from './access.js';
export default function execute({store,session,type},{user,token,body,id}){if(!session)fail(401,'UNAUTHENTICATED');user=session.authenticate('Bearer '+(token||'')).user;return {status:200,data:store.listItems().map(item=>type==='loans'?{...item,available:item.total-store.listRecords().filter(r=>r.itemId===item.id&&r.status==='active').length}:item)};}

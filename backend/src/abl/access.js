import { fail } from '../shared/error.js';
export function visible(store,id,user,type){ const r=store.findRecord(id); const specialist=(type==='approvals'&&user.role==='approver')||(type==='issues'&&user.role==='technician'); if(!r||(r.ownerId!==user.name&&!specialist))fail(404,'NOT_FOUND');return r;}

import { randomBytes } from 'node:crypto';
import { fail } from '../shared/error.js';
const users={alice:'editor',bob:'editor',viewer:'viewer',approver:'approver',technician:'technician'};
export function createSession(store){return {
 login(body){if(!Object.hasOwn(users,body.username)||body.password!=='demo-pass')fail(401,'INVALID_CREDENTIALS');const token=randomBytes(32).toString('hex'),expiresAt=new Date(Date.now()+3600000).toISOString();const user={name:body.username,role:users[body.username],expiresAt};store.setSession(token,user);return {token,expiresAt,user:{id:user.name,displayName:user.name,role:user.role}}},
 authenticate(header){const token=(header||'').match(/^Bearer ([a-f0-9]{64})$/)?.[1],user=store.getSession(token);if(!user||Date.parse(user.expiresAt)<=Date.now()){if(token)store.deleteSession(token);fail(401,'UNAUTHENTICATED')}return {token,user}},
 logout(token){store.deleteSession(token)}
};}

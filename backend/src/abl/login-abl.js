import schema from '../api/validation/login-validation.js';
import { validate } from '../api/validation/validate.js';
import { randomUUID } from 'node:crypto';
import { fail } from '../shared/error.js';
import { visible } from './access.js';
export default function execute({store,session,type},{user,token,body,id}){validate(schema,body);return {status:200,data:session.login(body)};}

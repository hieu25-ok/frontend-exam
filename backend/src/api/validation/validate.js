import Ajv from 'ajv';
import { fail } from '../../shared/error.js';
const ajv=new Ajv({allErrors:true});const cache=new WeakMap();
export function validate(schema,value){let check=cache.get(schema);if(!check){check=ajv.compile(schema);cache.set(schema,check)}if(!check(value))fail(400,'INVALID_INPUT');}

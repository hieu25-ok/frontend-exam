import http from 'node:http';
import config from './config.js';
import { createStore } from './dao/memory-store.js';
import { createSession } from './abl/session.js';
import { createApi } from './api/router.js';
export function createServer(){const store=createStore(config.type),session=createSession(store);return http.createServer(createApi({store,session,type:config.type},config));}

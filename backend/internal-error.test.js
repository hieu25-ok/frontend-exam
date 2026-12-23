import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import Ajv from 'ajv';
import routes from './src/api/routes.js';
import { createApi } from './src/api/router.js';

test('unexpected controller and authentication errors match the documented 500 response', async () => {
  const health = routes.find(route => route.path === '/health');
  const original = health.controller;
  const failure = () => { throw Object.assign(new Error('simulated private storage failure'), { code: 'EIO' }); };
  health.controller = failure;
  const app = createApi({ session: { authenticate: failure } });
  const server = http.createServer(app);
  try {
    await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
    const base = `http://127.0.0.1:${server.address().port}`;
    const spec = await (await fetch(base + '/openapi.json')).json();
    for (const path of ['/health', '/auth/me']) {
      const response = await fetch(base + path, { headers: { Authorization: `Bearer ${'a'.repeat(64)}` } });
      const body = await response.json();
      assert.equal(response.status, 500);
      assert.deepEqual(body, { errorCode: 'INTERNAL_ERROR' });
      let schema = spec.paths[path].get.responses['500'].content['application/json'].schema;
      if (schema.$ref) schema = spec.components.schemas[schema.$ref.split('/').at(-1)];
      assert.ok(new Ajv({ strict: false }).validate(schema, body), `500 schema for ${path}`);
    }
  } finally {
    health.controller = original;
    if (server.listening) await new Promise(resolve => server.close(resolve));
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import routes from './src/api/routes.js';
import { specification } from './src/documentation/openapi.js';

test('OpenAPI request schemas and common errors match the API routes', () => {
  const spec = specification();
  for (const route of routes) {
    const path = route.path.replace(':id', '{id}');
    const operation = spec.paths[path]?.[route.method];
    assert.ok(operation, `${route.method} ${path}`);
    if (route.schema) assert.deepEqual(operation.requestBody.content['application/json'].schema, route.schema, path);
    assert.ok(operation.responses['400'], `${path}: query validation`);
    assert.ok(operation.responses['500'], `${path}: internal error`);
    if (route.policy !== 'public') assert.ok(operation.responses['401'], `${path}: authentication`);
    if (route.method === 'post') for (const status of ['413','415']) assert.ok(operation.responses[status], `${path}: ${status}`);
    if (route.policy !== 'public' && route.policy !== 'auth') assert.ok(operation.responses['403'], `${path}: role`);
  }
});

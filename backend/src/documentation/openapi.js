import op1 from './operations/health-documentation.js';
import op2 from './operations/login-documentation.js';
import op3 from './operations/me-documentation.js';
import op4 from './operations/logout-documentation.js';
import op5 from './operations/list-records-documentation.js';
import op6 from './operations/create-record-documentation.js';
import op7 from './operations/get-record-documentation.js';
import op8 from './operations/list-items-documentation.js';
import op9 from './operations/return-loan-documentation.js';
const metadata = {
  "openapi": "3.0.3",
  "info": {
    "title": "Equipment lending API",
    "version": "1.0.0",
    "description": "Local teaching backend. Protected operations require the bearer token from login."
  },
  "servers": [
    {
      "url": "/"
    }
  ],
  "components": {
    "securitySchemes": {
      "bearerAuth": {
        "type": "http",
        "scheme": "bearer"
      }
    },
    "schemas": {
      "Error": {
        "type": "object",
        "required": [
          "errorCode"
        ],
        "properties": {
          "errorCode": {
            "type": "string"
          }
        }
      },
      "User": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          },
          "role": {
            "type": "string"
          }
        }
      },
      "Record": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "itemId": {
            "type": "string"
          },
          "ownerId": {
            "type": "string"
          },
          "status": {
            "type": "string",
            "enum": [
              "active",
              "returned"
            ]
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "Item": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "name": {
            "type": "string",
            "minLength": 1,
            "maxLength": 120
          },
          "description": {
            "type": "string",
            "minLength": 0,
            "maxLength": 1000
          },
          "total": {
            "type": "integer"
          },
          "available": {
            "type": "integer"
          }
        }
      }
    }
  }
};
export function specification(){
  const paths={};
  paths["/health"] ??= {}; paths["/health"]["get"] = op1;
  paths["/auth/login"] ??= {}; paths["/auth/login"]["post"] = op2;
  paths["/auth/me"] ??= {}; paths["/auth/me"]["get"] = op3;
  paths["/auth/logout"] ??= {}; paths["/auth/logout"]["post"] = op4;
  paths["/loans"] ??= {}; paths["/loans"]["get"] = op5;
  paths["/loans"] ??= {}; paths["/loans"]["post"] = op6;
  paths["/loans/{id}"] ??= {}; paths["/loans/{id}"]["get"] = op7;
  paths["/items"] ??= {}; paths["/items"]["get"] = op8;
  paths["/loans/{id}/return"] ??= {}; paths["/loans/{id}/return"]["post"] = op9;
  // Keep error responses aligned with the router and each operation's business rules.
  for (const [path, methods] of Object.entries(paths)) for (const [method, op] of Object.entries(methods)) {
    const post = method === 'post', login = path === '/auth/login';
    const statuses = {400: 'INVALID_INPUT', 500: 'INTERNAL_ERROR'};
    if (path !== '/health') statuses[401] = login ? 'INVALID_CREDENTIALS' : 'UNAUTHENTICATED';
    if (post) { statuses[413] = 'BODY_TOO_LARGE'; statuses[415] = 'UNSUPPORTED_MEDIA_TYPE'; }
    if (post && !login && path !== '/auth/logout') statuses[403] = 'FORBIDDEN';
    if (path.includes('{id}') || (post && (path === '/loans' || path === '/orders'))) statuses[404] = 'NOT_FOUND';
    if (post && path === '/loans') statuses[409] = 'UNAVAILABLE';
    if (post && path === '/orders') statuses[409] = 'INSUFFICIENT_STOCK';
    if (path.endsWith('/return')) statuses[409] = 'ALREADY_RETURNED';
    if (path.endsWith('/decision')) statuses[409] = 'ALREADY_DECIDED';
    if (path.endsWith('/status')) statuses[409] = 'INVALID_TRANSITION';
    const responses = Object.fromEntries(Object.entries(op.responses).filter(([code]) => Number(code) < 400));
    for (const [status, code] of Object.entries(statuses)) responses[status] = {
      description: code,
      content: { 'application/json': { schema: { type: 'object', required: ['errorCode'], properties: { errorCode: { type: 'string', enum: [code] } } } } }
    };
    methods[method] = { ...op, responses };
  }
  return {...metadata,paths};
}

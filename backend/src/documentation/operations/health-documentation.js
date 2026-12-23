export default {
  "summary": "Service health",
  "responses": {
    "200": {
      "description": "Available",
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "example": "ok"
              }
            }
          }
        }
      }
    }
  }
};

export default {
  "type": "object",
  "properties": {
    "itemId": {"type": "string", "minLength": 1, "pattern": "\\S"}
  },
  "required": [
    "itemId"
  ],
  "additionalProperties": false
};

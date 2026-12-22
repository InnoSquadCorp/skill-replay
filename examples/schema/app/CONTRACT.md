# Tool-call validation

Export createValidator(schemas) from validator.mjs. The input is an array of complete schemas with identifiers. Return a synchronous validate(schemaId, payload) function. Return { valid, errors }, with valid a boolean and errors an array of { path, message } objects. Successful validation has no errors. A known-invalid value must produce at least one error. Keep the given payload unmodified.

Use the Draft 2020-12 rules for the schema keywords in schemas.mjs. Only the supplied schemas are in scope, and their references resolve against the given in-memory registry. Do not retrieve documents over a network. A dynamic anchor in an extending schema must apply to applicable recursive descendants. Properties and items evaluated by successful subschemas remain evaluated. For anyOf, combine the annotations of every successful branch. Defaults and coercion are disabled. An unknown schema identifier must throw.

The reference is https://json-schema.org/draft/2020-12/json-schema-core.

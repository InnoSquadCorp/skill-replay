import Ajv2020 from 'ajv/dist/2020.js';

export function createValidator(schemas) {
  const registry = new Ajv2020({ strict: false, allErrors: true, validateFormats: false });
  for (const schema of schemas) registry.addSchema(schema);
  return (schemaId, payload) => {
    const check = registry.getSchema(schemaId);
    if (!check) throw new Error('Unknown schema: ' + schemaId);
    const valid = check(payload);
    const errors = (check.errors ?? []).map(error => ({
      path: error.instancePath,
      message: error.keyword === 'unevaluatedProperties'
        ? 'Unexpected field: ' + error.params.unevaluatedProperty
        : error.message,
    }));
    return { valid, errors };
  };
}

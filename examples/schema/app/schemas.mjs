const base = 'https://example.test/schemas/';
export const ids = Object.fromEntries(['plan-node', 'strict-plan', 'update', 'checkpoint', 'review', 'fields', 'ticket'].map(key => [key, base + key]));
export const schemas = [
  {
    $id: ids['plan-node'], $dynamicAnchor: 'node', type: 'object',
    properties: { label: { type: 'string', minLength: 1 }, children: { type: 'array', items: { $dynamicRef: '#node' } } },
    required: ['label'],
  },
  { $id: ids['strict-plan'], $dynamicAnchor: 'node', $ref: ids['plan-node'], unevaluatedProperties: false },
  {
    $id: ids.update, type: 'object',
    properties: { trace: { type: 'string' } }, required: ['trace'],
    anyOf: [
      { properties: { draft: { type: 'string', minLength: 1 } }, required: ['draft'] },
      { properties: { summary: { type: 'string', minLength: 1 } }, required: ['summary'] },
    ],
    unevaluatedProperties: false,
  },
  {
    $id: ids.checkpoint, type: 'array', minItems: 2,
    prefixItems: [{ const: 'checkpoint' }],
    contains: { type: 'object', properties: { tool: { const: 'review' } }, required: ['tool'] },
    items: { type: 'object', properties: { tool: { const: 'review' } }, required: ['tool'] },
    minContains: 1, maxContains: 2, unevaluatedItems: false,
  },
  {
    $id: ids.review, type: 'object',
    properties: { mode: { enum: ['preview', 'apply'] } }, required: ['mode'],
    if: { properties: { mode: { const: 'preview' } } },
    then: { properties: { reviewer: { type: 'string' } }, required: ['reviewer'] },
    else: { properties: { approved: { const: true } }, required: ['approved'] },
    unevaluatedProperties: false,
  },
  { $id: ids.fields, $defs: { 'group/id~v2': { type: 'string', pattern: '^[A-Z]{2}-[0-9]+$' } } },
  {
    $id: ids.ticket, type: 'object',
    allOf: [
      { properties: { id: { $ref: ids.fields + '#/$defs/group~1id~0v2' } }, required: ['id'] },
      {
        properties: { message: { type: 'string' } }, required: ['message'],
        dependentSchemas: { message: { properties: { audit: { const: true } } } },
      },
    ],
    unevaluatedProperties: false,
  },
];

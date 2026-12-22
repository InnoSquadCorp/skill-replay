# Offline tool-call inspector A/B

Both runs use the same GPT-6.2-Sol model, prompt, shared static app, schemas, and offline workspace rules. The treatment adds a reusable agent-schema-check skill. Its assets include a local Ajv Draft 2020-12 validator. This is an evaluation of the packaged skill and its resource together.

The judge runs the model-produced validators on pre-specified examples of dynamic recursive references, evaluated branches, array annotations, conditionals, cross-schema references, pointers, and the result contract. These are synthetic call arguments. Validation does not invoke the tools. Browser captures use the actual validators produced by each arm.

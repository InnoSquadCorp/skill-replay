---
name: agent-schema-check
description: Validate recorded AI tool calls against local JSON Schema Draft 2020-12 definitions with an offline browser-compatible validator.
---

Use assets/validator.mjs for the matching offline contract. Copy it to the output with THIRD-PARTY-NOTICES.txt so the browser does not depend on a package installation. The function createValidator(schemas) builds a local registry and returns validate(schemaId, payload). Each result has a boolean valid and errors with path and message. Keep a result separate from any tool execution.

Recursive schema extension changes the behavior at descendant nodes. Keep the Draft 2020-12 engine and its evaluated-annotation logic for $dynamicRef, unevaluatedProperties, unevaluatedItems, anyOf, and references. Verify nested invalid calls and more than one successful anyOf branch. Use pure validation without default insertion or type coercion.

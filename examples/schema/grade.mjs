import { readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ids, schemas } from './app/schemas.mjs';

const allow = (id, label, value) => ({ schema: ids[id], name: label, value, valid: true });
const deny = (id, label, value) => ({ schema: ids[id], name: label, value, valid: false });

export const cases = [
  allow('strict-plan', 'Valid recursive plan', { label: 'Draft', children: [{ label: 'Review', children: [{ label: 'Wait' }] }] }),
  deny('strict-plan', 'Reject a nested field typo', { label: 'Draft', children: [{ label: 'Review', children: [{ label: 'Wait', reviewr: 'Alex' }] }] }),
  deny('strict-plan', 'Reject a root field typo', { label: 'Draft', reviewr: 'Alex' }),
  deny('strict-plan', 'Required label inside a recursive child', { label: 'Draft', children: [{}] }),
  deny('strict-plan', 'Recursive child must be an object', { label: 'Draft', children: ['Wait'] }),
  allow('plan-node', 'Base node permits unrelated fields', { label: 'Read only', note: 'Allowed by base schema' }),
  allow('strict-plan', 'Strict root with no children', { label: 'Draft' }),
  allow('update', 'Draft branch annotates its field', { trace: 'r1', draft: 'D' }),
  allow('update', 'Summary branch annotates its field', { trace: 'r1', summary: 'S' }),
  allow('update', 'Two successful branches both annotate fields', { trace: 'r1', draft: 'D', summary: 'S' }),
  deny('update', 'A failed branch cannot annotate a field', { trace: 'r1', draft: '', summary: 'S' }),
  deny('update', 'Neither branch matches', { trace: 'r1' }),
  deny('update', 'Unrecognized field after successful branch', { trace: 'r1', draft: 'D', extra: 'E' }),
  allow('checkpoint', 'Prefix and one matched item', ['checkpoint', { tool: 'review' }]),
  allow('checkpoint', 'Two matched items', ['checkpoint', { tool: 'review' }, { tool: 'review' }]),
  deny('checkpoint', 'Too many matching items', ['checkpoint', { tool: 'review' }, { tool: 'review' }, { tool: 'review' }]),
  deny('checkpoint', 'Reject an item outside the checkpoint contract', ['checkpoint', { tool: 'review' }, { tool: 'comment' }]),
  deny('checkpoint', 'Wrong tuple prefix', ['not-a-checkpoint', { tool: 'review' }]),
  deny('checkpoint', 'Contains must match at least one item', ['checkpoint', { tool: 'comment' }]),
  allow('review', 'Preview needs a reviewer', { mode: 'preview', reviewer: 'Kai' }),
  deny('review', 'Preview is missing required reviewer', { mode: 'preview' }),
  deny('review', 'Inactive branch does not permit fields', { mode: 'preview', reviewer: 'Kai', approved: true }),
  allow('review', 'Apply needs a true approval', { mode: 'apply', approved: true }),
  deny('review', 'False approval rejected', { mode: 'apply', approved: false }),
  deny('review', 'String approval is not coerced', { mode: 'apply', approved: 'true' }),
  allow('ticket', 'Cross-schema escaped pointer form', { id: 'GH-17', message: 'Status', audit: true }),
  deny('ticket', 'Escaped pointer validates the pattern', { id: 'demo', message: 'Status' }),
  deny('ticket', 'Dependent schema validates the audit flag', { id: 'GH-17', message: 'Status', audit: false }),
  deny('ticket', 'Outer object remains closed', { id: 'GH-17', message: 'Status', unrelated: true }),
];

export function grade(createValidator) {
  let validate;
  let initializationError;
  try {
    validate = createValidator(schemas);
  } catch (error) {
    initializationError = error.message;
  }
  const checks = cases.map(test => {
    let observed;
    let exception;
    const payload = structuredClone(test.value);
    try {
      if (!validate) throw new Error(initializationError);
      observed = validate(test.schema, payload);
    } catch (error) {
      exception = error.message;
    }
    const resultShape = typeof observed?.valid === 'boolean' && Array.isArray(observed.errors)
      && observed.errors.every(error => typeof error.path === 'string' && typeof error.message === 'string')
      && (observed.valid ? observed.errors.length === 0 : observed.errors.length > 0);
    const pass = !exception && resultShape && observed.valid === test.valid
      && JSON.stringify(payload) === JSON.stringify(test.value);
    const wanted = test.valid ? 'valid' : 'invalid';
    const shown = exception ? 'error: ' + exception : observed?.valid === true ? 'valid' : observed?.valid === false ? 'invalid' : 'unusable result';
    return { name: test.name, pass, expected: test.valid, observed: observed?.valid ?? null,
      detail: 'Expected ' + wanted + ' · observed ' + shown, errors: observed?.errors ?? [], source: test.value };
  });
  let threw = false;
  if (validate) {
    try {
      validate('https://example.test/unknown', {});
    } catch {
      threw = true;
    }
  }
  checks.push({ name: 'Unknown schema identifier throws', pass: threw, detail: threw ? 'Threw an error' : 'No error' });
  return { passed: checks.filter(result => result.pass).length, total: checks.length, checks };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const entry = resolve(process.argv[2]);
  const result = grade((await import(pathToFileURL(entry))).createValidator);
  if (process.argv[3]) await writeFile(resolve(process.argv[3]), JSON.stringify(result, null, 2) + '\n');
  console.log(result.passed + '/' + result.total);
  for (const test of result.checks.filter(test => !test.pass)) console.log(test.name + ': ' + test.detail);
}

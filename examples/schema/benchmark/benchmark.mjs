import { createValidator } from './validator.mjs';
import { ids, schemas } from './schemas.mjs';

const size = 100_000;
const plans = Array.from({ length: size }, (_, index) => ({
  label: 'Plan ' + index,
  children: [{ label: 'Prepare', children: [
    { label: 'Review' },
    index % 7 === 0 ? { label: 'Hold', unexpected: true } : { label: 'Hold' },
  ] }, { label: 'Wait' }],
}));
const control = document.querySelector('[data-testid="audit"]');
const elapsed = document.querySelector('#elapsed');
const counts = document.querySelector('#counts');
const quality = document.querySelector('#quality');
const afterPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const grouped = new Intl.NumberFormat('en-US');

control.addEventListener('click', async () => {
  control.disabled = true;
  window.auditResult = null;
  elapsed.textContent = 'Validating…';
  counts.textContent = 'Checking every nested tool call';
  quality.textContent = '';
  await afterPaint();
  try {
    const started = performance.now();
    const validate = createValidator(schemas);
    let valid = 0;
    let mismatches = 0;
    for (const [index, payload] of plans.entries()) {
      const result = validate(ids['strict-plan'], payload).valid;
      valid += Number(result === true);
      mismatches += Number(result !== (index % 7 !== 0));
    }
    const ms = performance.now() - started;
    window.auditResult = { ms, size, valid, invalid: size - valid, mismatches };
    elapsed.textContent = ms.toFixed(1) + ' ms';
    counts.textContent = grouped.format(valid) + ' valid  ·  ' + grouped.format(size - valid) + ' invalid';
    quality.textContent = mismatches === 0 ? 'All 100,000 decisions matched expected outcomes'
      : grouped.format(mismatches) + ' decision mismatches';
  } catch (error) {
    window.auditResult = { error: error.message };
    elapsed.textContent = 'Error';
    counts.textContent = error.message;
  } finally {
    control.disabled = false;
  }
});
window.benchmarkReady = true;

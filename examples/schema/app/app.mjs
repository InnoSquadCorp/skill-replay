import { schemas } from './schemas.mjs';
import { samples } from './samples.mjs';
import { createValidator } from './validator.mjs';

const list = document.querySelector('#calls');
const cards = samples.map(sample => {
  const card = document.createElement('section');
  card.className = 'call';
  const title = document.createElement('h2');
  const result = document.createElement('span');
  result.className = 'result';
  const detail = document.createElement('p');
  title.textContent = sample.label;
  result.textContent = 'Ready';
  detail.textContent = JSON.stringify(sample.value);
  card.append(title, result, detail);
  list.append(card);
  return { result, detail };
});

document.querySelector('[data-testid="run"]').addEventListener('click', () => {
  for (const [index, sample] of samples.entries()) {
    const { result, detail } = cards[index];
    try {
      const answer = createValidator(schemas)(sample.schema, sample.value);
      result.textContent = answer.valid ? 'Valid' : 'Invalid';
      result.dataset.valid = String(answer.valid);
      detail.textContent = answer.errors[0]
        ? (answer.errors[0].path || '/') + ' ' + answer.errors[0].message
        : JSON.stringify(sample.value);
    } catch (error) {
      result.textContent = 'Error';
      detail.textContent = error.message;
    }
  }
});

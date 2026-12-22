import { createDecoder } from './decoder.mjs';
import { packets } from './demo.mjs';

const rows = document.querySelector('#events');
const count = document.querySelector('#count');
const state = document.querySelector('#state');
const progress = document.querySelector('#progress');
const retry = document.querySelector('#retry');
const play = document.querySelector('[data-testid="play"]');

function appendEvent(event) {
  const row = document.createElement('div');
  row.className = 'event';
  for (const [tag, value] of [['small', event.type], ['span', event.data || '(empty payload)'],
    ['small', event.lastEventId ? 'id ' + event.lastEventId : 'no id']]) {
    const cell = document.createElement(tag);
    cell.textContent = value;
    row.append(cell);
  }
  rows.append(row);
  count.textContent = rows.children.length + ' events';
}

play.addEventListener('click', async () => {
  play.disabled = true;
  rows.replaceChildren();
  count.textContent = '0 events';
  retry.textContent = 'Reconnect delay unset';
  state.textContent = 'Streaming';
  try {
    const decoder = createDecoder({
      onEvent: appendEvent,
      onRetry: digits => { retry.textContent = 'Reconnect after ' + digits + ' ms'; },
    });
    for (const [index, packet] of packets.entries()) {
      await new Promise(resolve => setTimeout(resolve, 170));
      decoder.push(packet);
      progress.textContent = (index + 1) + ' / ' + packets.length + ' packets';
    }
    decoder.end();
    state.textContent = 'Complete';
  } catch (error) {
    state.textContent = 'Decoder error';
    retry.textContent = error.message;
  } finally {
    play.disabled = false;
  }
});

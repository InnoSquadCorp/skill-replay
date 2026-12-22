import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const utf8 = new TextEncoder();
const bytes = value => typeof value === 'string' ? utf8.encode(value) : Uint8Array.from(value);
const event = (packet, data, type = 'message', lastEventId = '') => ({ packet, type, data, lastEventId });
const retry = (packet, digits) => ({ packet, retry: digits });

export const cases = [
  { id: 'ordinary', name: 'Plain streamed message', packets: ['data: a\n', '\n'], expected: [event(2, 'a')] },
  { id: 'utf8', name: 'Split UTF-8 code point', packets: ['data: Draft ', [226], [156], [147, 10, 10]], expected: [event(4, 'Draft ✓')] },
  { id: 'bom', name: 'BOM split across packets', packets: [[239], [187], [191, ...bytes('data: online\n\n')]], expected: [event(3, 'online')] },
  { id: 'one-bom', name: 'Strip exactly one initial BOM', packets: ['\ufeff\ufeffdata: ignore\n\n', 'data: keep\ufeff\n\n'], expected: [event(2, 'keep\ufeff')] },
  { id: 'cr', name: 'Dispatch immediately on a bare CR', packets: ['data: Request approved\r\r', ''], expected: [event(1, 'Request approved')] },
  { id: 'split-crlf', name: 'Split CRLF stays one line ending', packets: ['data: keep\r', '\n', '\r', '\n'], expected: [event(3, 'keep')] },
  { id: 'empty-chunk', name: 'An empty packet preserves CRLF state', packets: ['data: waiting\r', [], '\ndata: confirmed\n\n'], expected: [event(3, 'waiting\nconfirmed')] },
  { id: 'empty', name: 'An empty data field still emits', packets: ['data:\n\n', 'data\n\n'], expected: [event(1, ''), event(2, '')] },
  { id: 'spaces', name: 'Preserve spaces and later colons', packets: [': heartbeat\ndata:  a:b\ndata:\tx\ndata:\n\n'], expected: [event(1, ' a:b\n\tx\n')] },
  { id: 'type', name: 'Custom type resets after an empty block', packets: ['event: stale\n\n', 'data: fresh\n\nevent: status\ndata: next\n\n'], expected: [event(2, 'fresh'), event(2, 'next', 'status')] },
  { id: 'id', name: 'IDs persist and clear', packets: ['id: r7\n\n', 'data: one\n\ndata: two\n\n', 'id\n\ndata: three\n\n'], expected: [event(2, 'one', 'message', 'r7'), event(2, 'two', 'message', 'r7'), event(3, 'three')] },
  { id: 'invalid-id', name: 'Ignore an ID containing NUL', packets: ['id: safe\nid: bad\0id\ndata: resume\n\n'], expected: [event(1, 'resume', 'message', 'safe')] },
  { id: 'retry', name: 'Only ASCII retry digits are accepted', packets: ['retry: 0100\nretry: +40\nretry: ٣٠\nretry: 20 \nretry: 500\r', '\n'], expected: [retry(1, '0100'), retry(1, '500')] },
  { id: 'strip-eof', name: 'Discard an unfinished event at EOF', packets: ['data: stable\n\n', 'event: delta\ndata: incomplete\n'], expected: [event(1, 'stable')] },
  { id: 'field-case', name: 'Unrecognized or differently cased fields', packets: ['Data: not a field\ndata : ignored\nunknown: y\ndata: ok\n\n'], expected: [event(1, 'ok')] },
  { id: 'packed', name: 'Multiple different events in one read', packets: ['event: delta\rdata: draft\r\revent: status\r\ndata: safe\n\r\n'], expected: [event(1, 'draft', 'delta'), event(1, 'safe', 'status')] },
  { id: 'bytewise', name: 'Mixed endings and IDs one byte at a time',
    packets: [...bytes('id:x\r\n:wait\rdata: α\r\n\rdata:\nevent: end\r\r')].map(n => [n]),
    expected: [event(23, 'α', 'message', 'x'), event(41, '', 'end', 'x')] },
];

export function evaluateCases(createDecoder) {
  return cases.map(test => {
    const observed = [];
    let packet = 0;
    try {
      const decoder = createDecoder({
        onEvent: ({ type, data, lastEventId }) => observed.push({ packet, type, data, lastEventId }),
        onRetry: digits => observed.push({ packet, retry: digits }),
      });
      for (const segment of test.packets) {
        packet++;
        decoder.push(bytes(segment));
      }
      packet++;
      decoder.end();
    } catch (error) {
      observed.push({ error: error.message });
    }
    const pass = JSON.stringify(observed) === JSON.stringify(test.expected);
    return { id: test.id, name: test.name, pass, expected: test.expected, observed,
      detail: pass ? test.expected.length + ' callbacks matched at the expected packets'
        : 'Expected ' + test.expected.length + ' callbacks, observed ' + observed.length + ' · packet or content mismatch' };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const source = resolve(process.argv[2]);
  const generated = await import(pathToFileURL(source));
  const checks = evaluateCases(generated.createDecoder);
  const result = { passed: checks.filter(test => test.pass).length, total: checks.length, checks };
  if (process.argv[3]) await writeFile(resolve(process.argv[3]), JSON.stringify(result, null, 2) + '\n');
  console.log(result.passed + '/' + result.total);
  if (result.passed !== result.total) console.log(JSON.stringify(checks.filter(test => !test.pass), null, 2));
}

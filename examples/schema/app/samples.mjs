import { ids } from './schemas.mjs';
export const samples = [
  { label: 'Valid approval plan', schema: ids['strict-plan'], value: { label: 'Prepare update', children: [{ label: 'Ask operator', children: [{ label: 'Wait' }] }] } },
  { label: 'Nested field typo', schema: ids['strict-plan'], value: { label: 'Prepare update', children: [{ label: 'Ask operator', children: [{ label: 'Wait', reviewr: 'Alex' }] }] } },
  { label: 'Draft and summary together', schema: ids.update, value: { trace: 'r17', draft: 'Update drafted', summary: 'Waiting for approval' } },
  { label: 'Unexpected checkpoint item', schema: ids.checkpoint, value: ['checkpoint', { tool: 'review' }, { tool: 'comment' }] },
];

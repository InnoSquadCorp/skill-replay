import { fileURLToPath } from 'node:url';
import { serveApps } from './capture.mjs';

const root = fileURLToPath(new URL('../docs/', import.meta.url));
const server = await serveApps([{ id: 'play', root }]);
console.log('Skill Replay  ' + server.origin + '/play/index.html');
for (const event of ['SIGINT', 'SIGTERM']) process.once(event, () => server.close());

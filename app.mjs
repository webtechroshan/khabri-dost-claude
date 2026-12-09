// Plain-Node entry for hosts that start the app with `node <file>` (Hostinger Node.js apps).
// Loads tsx so server.ts runs as-is; same as `npm start`.
import { register } from 'tsx/esm/api';

register();
await import('./server.ts');

import { api, style } from 'consumer-a';
globalThis.__keep = { api, style };
console.log('loaded', typeof api.css, typeof style);

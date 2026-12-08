import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const pages = readdirSync(resolve(__dirname, 'tratamientos')).map((s) => [s, resolve(__dirname, 'tratamientos', s, 'index.html')]);

export default {
  server: { host: true, port: 5173 },
  build: { rollupOptions: { input: { main: resolve(__dirname, 'index.html'), ...Object.fromEntries(pages) } } },
};

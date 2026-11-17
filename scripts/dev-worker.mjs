import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
// Accept common preview CLI flags while preserving Wrangler's local runtime.
const forwarded = process.argv.slice(2).filter(arg => arg !== '--strictPort').map(arg => arg === '--host' ? '--ip' : arg);
const child = spawn(process.execPath, [fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url)), 'dev', '--env', 'preview', '--local', ...(forwarded.some(arg => arg === '--port' || arg.startsWith('--port=')) ? [] : ['--port', '3000']), ...forwarded], { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', code => process.exit(code ?? 1));

import { readFile, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const [template, stylesheet, directory] = await Promise.all([
  read('offline/template.html'),
  read('src/styles.css'),
  read('src/providers.ts'),
]);
const css = stylesheet.replace(/^@import\s+url\([^\r\n]+\);\s*/gm, '');
const js = stripTypeScriptTypes(directory).replace(/^export /gm, '');
const html = template
  .replace('/* SHARED_STYLES */', () => css)
  .replace('/* SHARED_DIRECTORY */', () => js);
if (/@import|https?:\/\//i.test(html)) {
  throw new Error('Offline demo must not reference external resources.');
}
await writeFile(new URL('portal-demo.html', root), html);
console.log('Created portal-demo.html. Open it directly in Edge or Chrome; no server or packages required.');

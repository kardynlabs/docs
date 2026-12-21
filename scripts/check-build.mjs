import { parse } from 'parse5';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
const root = resolve('site/.vitepress/dist');
const base = process.env.DOCS_BASE || '/';
const origin = 'https://docs.invalid';
function files(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]); }
function elements(node) { return [node, ...(node.childNodes || []).flatMap(elements), ...(node.content ? elements(node.content) : [])]; }
const html = files(root).filter(f => f.endsWith('.html'));
const cache = new Map(html.map(file => [file, elements(parse(readFileSync(file, 'utf8')))]));
let checked = 0;
for (const [file, nodes] of cache) {
  const pageUrl = new URL(base + relative(root, file).replace(/index\.html$/, '').replace(/\.html$/, ''), origin);
  for (const node of nodes) for (const attr of node.attrs || []) {
    if (!['href', 'src'].includes(attr.name) || /^(https?:|mailto:|data:|javascript:)/i.test(attr.value)) continue;
    const url = new URL(attr.value, pageUrl);
    if (url.origin !== origin) continue;
    if (!url.pathname.startsWith(base)) throw new Error(`${file}: link escaped base: ${attr.value}`);
    const pathname = decodeURIComponent(url.pathname.slice(base.length));
    const path = resolve(root, pathname);
    const target = [path, `${path}.html`, resolve(path, 'index.html')].find(p => existsSync(p) && statSync(p).isFile());
    // A directory exists too, but clean URL requests need its index.html.
    const resolved = cache.has(path) ? path : cache.has(`${path}.html`) ? `${path}.html` : cache.has(resolve(path, 'index.html')) ? resolve(path, 'index.html') : target;
    if (!resolved) throw new Error(`${file}: broken ${attr.name}=${attr.value}`);
    if (url.hash && cache.has(resolved)) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!cache.get(resolved).some(n => n.attrs?.some(a => a.name === 'id' && a.value === id))) throw new Error(`${file}: missing fragment ${attr.value}`);
    }
    checked++;
  }
}
const assets = files(`${root}/assets`);
const search = assets.filter(f => /localSearchIndex/.test(f));
if (!search.length || !search.some(f => readFileSync(f, 'utf8').includes('cooldown'))) throw new Error('Missing searchable local API index');
console.log(`PASS: ${html.length} static pages, ${checked} internal links/resources, heading fragments, base ${base}, and local search index`);

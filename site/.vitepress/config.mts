import { defineConfig } from 'vitepress';
import { readdirSync } from 'node:fs';
const base = process.env.DOCS_BASE || '/';
if (!base.startsWith('/') || !base.endsWith('/')) throw new Error('DOCS_BASE must start and end with /');
const prefix = '/v0.12.0';
export default defineConfig({
  title: 'Kardyn Docs',
  description: 'Build deterministic 2D and 3D games. Developer guides and API for Kardyn v0.12.0.',
  base,
  cleanUrls: true,
  lastUpdated: false,
  head: [['meta', { name: 'theme-color', content: '#172522' }]],
  themeConfig: {
    siteTitle: 'KARDYN / docs',
    nav: [
      { text: 'Learn', link: `${prefix}/guides/quickstart` },
      { text: 'API', link: `${prefix}/api/` },
      { text: 'v0.12.0', items: [{ text: 'v0.12.0 (pinned)', link: `${prefix}/` }, { text: 'Version policy', link: '/versions' }] },
      { text: 'Source', link: 'https://github.com/kardynlabs/kardyn-engine/tree/v0.12.0' }
    ],
    search: { provider: 'local', options: { detailedView: true } },
    outline: { level: [2, 3], label: 'On this page' },
    sidebar: [{ text: 'START BUILDING · v0.12.0', items: [
      { text: 'Overview', link: `${prefix}/` },
      ...[['quickstart','Quickstart'],['installation','Install v0.12.0'],['first-2d','Your first 2D project'],['first-3d','Your first 3D project']].map(([slug,text]) => ({ text, link: `${prefix}/guides/${slug}` }))
    ] }, { text: 'ENGINE & WORKFLOWS', items: [
      ...[['scripting','TypeScript & world APIs'],['lifecycle','Fixed-tick lifecycle'],['inventory','Inventory & equipment'],['abilities','Abilities & effects'],['testing','Headless tests & replay'],['exports','Package & export'],['troubleshooting','Troubleshooting']].map(([slug,text]) => ({ text, link: `${prefix}/guides/${slug}` }))
    ] }, { text: 'API REFERENCE', collapsed: true, items: [
      { text: 'API index', link: `${prefix}/api/` },
      ...readdirSync('site/v0.12.0/api').filter(f => f.endsWith('.md') && f !== 'index.md').map(f => ({ text: f.slice(0,-3), link: `${prefix}/api/${f.slice(0,-3)}` }))
    ] }],
    footer: { message: 'Versioned with the engine. Native behavior first; host limits documented.', copyright: 'Kardyn v0.12.0 developer documentation' }
  }
});

import { defineConfig } from 'vitepress';
import { readdirSync } from 'node:fs';
import { versions, documentedVersions, previews } from '../../scripts/versions.mjs';
const base = process.env.DOCS_BASE || '/';
if (!base.startsWith('/') || !base.endsWith('/')) throw new Error('DOCS_BASE must start and end with /');
const sidebar = Object.fromEntries(documentedVersions.map(({ version, guides }) => {
  const prefix = `/${version}`;
  return [prefix + '/', [
    { text: `START BUILDING · ${version}`, items: [
      { text: 'Overview', link: `${prefix}/` },
      ...[['quickstart', 'Quickstart'], ['installation', `Install ${version}`], ['first-2d', 'Your first 2D project'], ['first-3d', 'Your first 3D project']].map(([slug, text]) => ({ text, link: `${prefix}/guides/${slug}` }))
    ] },
    { text: 'ENGINE & WORKFLOWS', items: [
      ...[...guides, ['scripting', 'TypeScript & world APIs'], ['lifecycle', 'Fixed-tick lifecycle'], ['inventory', 'Inventory & equipment'], ['abilities', 'Abilities & effects'], ['testing', 'Headless tests & replay'], ['exports', 'Package & export'], ['troubleshooting', 'Troubleshooting']].map(([slug, text]) => ({ text, link: `${prefix}/guides/${slug}` }))
    ] },
    { text: 'API REFERENCE', collapsed: true, items: [
      { text: 'API index', link: `${prefix}/api/` },
      ...readdirSync(`site/${version}/api`).filter(f => f.endsWith('.md') && f !== 'index.md').map(f => ({ text: f.slice(0, -3), link: `${prefix}/api/${f.slice(0, -3)}` }))
    ] }
  ]];
}));
export default defineConfig({
  title: 'Kardyn Docs',
  description: 'Build deterministic 2D and 3D games. Developer guides and API for verified Kardyn releases.',
  base,
  cleanUrls: true,
  lastUpdated: false,
  head: [['meta', { name: 'theme-color', content: '#172522' }]],
  themeConfig: {
    siteTitle: 'KARDYN / docs',
    nav: [
      { text: 'Learn', items: [
        { text: 'Released quickstarts', items: versions.map(({ version }) => ({ text: version, link: `/${version}/guides/quickstart` })) },
        ...(previews.length
          ? [{ text: `In development (${previews[0].version})`, items: [{ text: 'Make Signal Drift in 15 minutes', link: '/guide/make-signal-drift' }] }]
          : [{ text: 'Tutorials', items: [{ text: 'Make Signal Drift in 15 minutes', link: `/${versions[0].version}/guides/make-signal-drift` }] }])
      ] },
      { text: 'API', items: versions.map(({ version }) => ({ text: version, link: `/${version}/api/` })) },
      { text: 'Versions', items: [...versions.map(({ version }) => ({ text: version, link: `/${version}/` })), { text: 'Version policy', link: '/versions' }] },
      ...previews.map(({ version }) => ({ text: `${version} preview`, link: `/${version}/` })),
      { text: 'Source', items: versions.map(({ version }) => ({ text: version, link: `https://github.com/kardynlabs/kardyn-engine/tree/${version}` })) }
    ],
    search: { provider: 'local', options: { detailedView: true } },
    outline: { level: [2, 3], label: 'On this page' },
    sidebar,
    footer: { message: 'Versioned with the engine. Native behavior first; host limits documented.', copyright: 'Versioned Kardyn developer documentation' }
  }
});

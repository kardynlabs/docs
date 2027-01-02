import preview from '../../scripts/preview.json';
import { previewNotice } from '../../scripts/preview.mjs';
import { defineConfig } from 'vitepress';
import { readdirSync } from 'node:fs';
import { versions, documentedVersions, previews } from '../../scripts/versions.mjs';
const base = process.env.DOCS_BASE || '/';
if (!base.startsWith('/') || !base.endsWith('/')) throw new Error('DOCS_BASE must start and end with /');
const latestRelease = versions[0];
const roadmapGuide = { text: 'The path to Kardyn 1.0', link: '/guide/road-to-1-0' };
const roadmapReleased = versions.some(({ version }) => version === 'v0.24.0');
const previewGuideLinks = {
  'v0.23.0': { text: 'Third-Person 3D Starter', link: '/guide/third-person-3d-starter' },
  'v0.22.0': { text: 'Signal Drift in a few seconds', link: '/guide/make-signal-drift' },
};
const sidebar = {
  ...Object.fromEntries(documentedVersions.map(({ version, guides }) => {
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
  })),
  '/guide/': [
    { text: roadmapReleased ? 'ROADMAP' : 'IN DEVELOPMENT · v0.24.0', items: [roadmapGuide] },
    ...previews.map(({ version }) => ({
      text: `IN DEVELOPMENT · ${version}`,
      items: [
        { text: `${version} overview`, link: `/${version}/` },
        ...(previewGuideLinks[version] ? [previewGuideLinks[version]] : [])
      ]
    })),
    { text: `LATEST RELEASE · ${latestRelease.version}`, items: [
      { text: 'Overview', link: `/${latestRelease.version}/` },
      { text: `Install ${latestRelease.version}`, link: `/${latestRelease.version}/guides/installation` },
      { text: 'Quickstart', link: `/${latestRelease.version}/guides/quickstart` },
      ...(latestRelease.guides.some(([slug]) => slug === 'third-person-3d-starter')
        ? [{ text: 'Third-Person 3D Starter', link: `/${latestRelease.version}/guides/third-person-3d-starter` }]
        : []),
      ...(latestRelease.guides.some(([slug]) => slug === 'make-signal-drift')
        ? [{ text: 'Signal Drift in a few seconds', link: `/${latestRelease.version}/guides/make-signal-drift` }]
        : []),
      { text: 'Headless tests & replay', link: `/${latestRelease.version}/guides/testing` },
      { text: 'Package & export', link: `/${latestRelease.version}/guides/exports` }
    ] }
  ]
};
const tutorialItems = [
  ...(latestRelease.guides.some(([slug]) => slug === 'third-person-3d-starter')
    ? [{ text: 'Third-Person 3D Starter', link: `/${latestRelease.version}/guides/third-person-3d-starter` }]
    : []),
  ...(latestRelease.guides.some(([slug]) => slug === 'make-signal-drift')
    ? [{ text: 'Signal Drift in a few seconds', link: `/${latestRelease.version}/guides/make-signal-drift` }]
    : []),
];
export default defineConfig({
  title: 'Kardyn Docs',
  description: 'Build deterministic 2D and 3D games. Developer guides and API for verified Kardyn releases.',
  base,
  cleanUrls: true,
  markdown: {
    config(md) {
      const notice = previewNotice(preview, latestRelease.version);
      md.core.ruler.before('normalize', 'kardyn-preview', state => {
        state.src = state.src.replace('<!-- kardyn-preview -->', notice);
      });
    },
  },
  lastUpdated: false,
  head: [
    ['meta', { name: 'theme-color', content: '#111716' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: base + 'favicon.svg' }],
  ],
  themeConfig: {
    siteTitle: 'Docs',
    logo: { light: '/brand/kardyn-on-light.svg', dark: '/brand/kardyn-on-dark.svg', alt: 'Kardyn' },
    nav: [
      { text: 'Learn', items: [
        { text: 'Released quickstarts', items: versions.map(({ version }) => ({ text: version, link: `/${version}/guides/quickstart` })) },
        ...(tutorialItems.length ? [{ text: 'Tutorials', items: tutorialItems }] : []),
        { text: roadmapReleased ? 'Roadmap' : 'In development (v0.24.0)', items: [roadmapGuide] },
        ...previews.map(({ version }) => ({
          text: `In development (${version})`,
          items: [
            { text: `${version} overview`, link: `/${version}/` },
            ...(previewGuideLinks[version] ? [previewGuideLinks[version]] : [])
          ]
        }))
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

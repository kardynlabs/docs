import ts from 'typescript';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';

import { documentedVersions } from './versions.mjs';
import { previewNotice } from './release-v018.mjs';

for (const { version, sdkPath, status } of documentedVersions) {
  const development = status === 'development';
  const notice = development ? previewNotice.trim() : '';
  const sourceRef = development ? 'main' : version;
  const source = readFileSync(`vendor/${version}/kardyn.d.ts`, 'utf8');
  const file = ts.createSourceFile('kardyn.d.ts', source, ts.ScriptTarget.Latest, true);
  const dir = `site/${version}/api`;
  mkdirSync(dir, { recursive: true });
  const declarations = file.statements.filter(n => ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n));
  const names = declarations.map(n => n.name.text);
  for (const name of readdirSync(dir)) {
    if (name.endsWith(".md") && name !== "index.md" && !names.includes(name.slice(0, -3))) unlinkSync(`${dir}/${name}`);
  }
  function description(node) {
    return (node.jsDoc || []).map(d => typeof d.comment === 'string' ? d.comment : d.comment?.map(p => p.text).join('') || '').join('\n\n');
  }
  function references(text, self) {
    return names.filter(n => n !== self && new RegExp(`\\b${n}\\b`).test(text)).map(n => `[${n}](./${n})`).join(' · ');
  }
  const digest = createHash('sha256').update(source).digest('hex');
  for (const node of declarations) {
    const name = node.name.text;
    const links = references(node.getText(file), name);
    const lines = [`---\ntitle: ${name}\n---`, `# ${name}`, notice, development ? `${version} · Development SDK snapshot. Source links can change.` : `${version} · [SDK source](https://github.com/kardynlabs/kardyn-engine/blob/${version}/sdk/kardyn.d.ts#L${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1})`, description(node)];
    if (ts.isInterfaceDeclaration(node)) {
      if (node.heritageClauses) lines.push(`Extends: ${references(node.heritageClauses.map(h => h.getText(file)).join(' '), name)}. Inherited members are documented on the parent interface.`);
      for (const member of node.members) {
        const heading = member.name?.getText(file) || 'Signature';
        lines.push(`## ${heading}`, description(member), '```ts\n' + member.getText(file) + '\n```');
      }
    } else lines.push('```ts\n' + node.getText(file) + '\n```');
    if (links) lines.push('## Related types', links);
    writeFileSync(`${dir}/${name}.md`, lines.filter(Boolean).join('\n\n') + '\n');
  }
  writeFileSync(`${dir}/index.md`, `# TypeScript API\n\n${notice ? notice + '\n\n' : ''}The complete public declarations from the ${development ? 'development' : 'pinned'} ${version} SDK: ${names.length} interfaces and type aliases. Use search (Ctrl/Cmd+K) for a type or method, or start with [WorldApi](./WorldApi) and [KardynScript](./KardynScript).\n\nThese types describe the scripting contract; they do not guarantee every host implements every operation. Check [export support](../guides/exports). Missing entities commonly return null or false.\n\n${development ? 'Development source can change.' : `[Original SDK](https://github.com/kardynlabs/kardyn-engine/blob/${sourceRef}/sdk/kardyn.d.ts)`} · [Download local declaration](${sdkPath}/kardyn.d.ts) · [SDK license](${sdkPath}/LICENSE.txt)\n\n${names.includes('NetworkApi') ? 'For host-staged multiplayer input, see [NetworkApi](./NetworkApi) and the [hosted script session guide](../guides/network-scripting). Ordinary CLI scenes start offline.\n\n' : ''}${names.map(n => `- [${n}](./${n})`).join('\n')}\n\n## Provenance\n\nSHA-256 of the vendored declaration:\n\n\`\`\`text\n${digest}\n\`\`\`\n\nPages are rebuilt by \`npm run api\` using the TypeScript parser. Edit the SDK snapshot only when deliberately updating the documented release; see the repository README for the update procedure.\n`);
  mkdirSync(`site/public${sdkPath}`, { recursive: true });
  writeFileSync(`site/public${sdkPath}/kardyn.d.ts`, source);
  writeFileSync(`site/public${sdkPath}/LICENSE.txt`, readFileSync(`vendor/${version}/LICENSE`));
  console.log(`API: ${names.length} declarations, SHA-256 ${digest}`);
}

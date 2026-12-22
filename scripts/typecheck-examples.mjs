import { execFileSync } from 'node:child_process';
import { versions, exampleNames } from './versions.mjs';
for (const { examples } of versions) for (const name of exampleNames) {
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', `${examples}/${name}`], { stdio: 'inherit' });
}

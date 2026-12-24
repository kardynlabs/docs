import { execFileSync } from 'node:child_process';
import { documentedVersions as versions, exampleNames } from './versions.mjs';
for (const { examples, extraExamples = [] } of versions) for (const name of [...exampleNames, ...extraExamples]) {
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', `${examples}/${name}`], { stdio: 'inherit' });
}

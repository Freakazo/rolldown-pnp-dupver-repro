// Demonstrates that Node-PnP resolves @emotion/utils correctly from each
// @emotion/react importer context, proving the PnP data is correct and the
// duplicate exists elsewhere in the dependency tree.
// Run with `yarn node verify-resolution.mjs` so the PnP loader is active.
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function emotionUtilsFromEmotionReact(consumerName) {
  const consumerDir = path.join(__dirname, 'packages', consumerName);
  const consumerRequire = createRequire(path.join(consumerDir, 'index.mjs'));
  const emotionReactPackageJson = consumerRequire.resolve('@emotion/react/package.json');
  const emotionReactRequire = createRequire(emotionReactPackageJson);
  const target = emotionReactRequire.resolve('@emotion/utils/package.json');
  return {
    consumerName,
    emotionReactPackageJson,
    target,
    version: emotionReactRequire(target).version,
  };
}

const results = ['consumer-a', 'consumer-b', 'consumer-c'].map(emotionUtilsFromEmotionReact);
const versions = new Set(results.map(({ version }) => version));

console.log('Node-PnP resolves @emotion/utils:');
for (const { consumerName, emotionReactPackageJson, target, version } of results) {
  console.log(`  from ${consumerName}'s @emotion/react -> ${version}`);
  console.log('     @emotion/react:', emotionReactPackageJson);
  console.log('     @emotion/utils:', target);
}

if (versions.size !== 1 || !versions.has('1.4.2')) {
  throw new Error(`Expected every @emotion/react importer to resolve @emotion/utils@1.4.2, got ${[...versions].join(', ')}`);
}

console.log('\nOK: Node-PnP resolves @emotion/react imports to @emotion/utils@1.4.2.');
console.log(
  '\nRolldown (via `yarn build`) instead fails with MISSING_EXPORT registerStyles,\n' +
    "because it resolves consumer-a's import to the 0.11.3 copy that lacks it."
);

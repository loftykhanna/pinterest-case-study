import { copyFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const envFiles = [
  ['apps/pre-login/.env.example', 'apps/pre-login/.env.local'],
  ['apps/post-login/.env.example', 'apps/post-login/.env.local'],
];

for (const [example, target] of envFiles) {
  const targetPath = join(root, target);
  if (existsSync(targetPath)) continue;

  copyFileSync(join(root, example), targetPath);
  console.log(`Created ${target} from ${example}`);
}

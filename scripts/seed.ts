import { execSync } from 'child_process';
import path from 'path';

const preLoginDir = path.join(__dirname, '../apps/pre-login');

execSync('pnpm seed', {
  cwd: preLoginDir,
  stdio: 'inherit',
});

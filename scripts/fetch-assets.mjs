// Makes sure the photo and icon in public/ are present before the build.
// If one is missing, it is copied from the live site and checked against its known SHA-1,
// so a build can never pick up a different file.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Each file is accepted only if it matches one of these SHA-1s: the copy in the
// shared source folder, or the copy in the live production deployment.
const ASSETS = [
  ['danno.webp', ['72f5bddfd6a49054e7d92aea6acf3e713feb1640', 'f67ac7253c9a28d1e04b31298308e3c6cf9c5355']],
  ['favicon.svg', ['46d982dc59cdcdfb11ff2cc2010f074b8aea6f0e', 'ea652395a28d451516b973a4ef6d13905a1fa423']],
];
const sha1 = (buf) => createHash('sha1').update(buf).digest('hex');

for (const [name, want] of ASSETS) {
  const file = resolve(import.meta.dirname, '../public', name);
  if (existsSync(file) && want.includes(sha1(readFileSync(file)))) continue;
  const res = await fetch(`https://danno.fyi/${name}`);
  if (!res.ok) throw new Error(`Could not fetch ${name}: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const got = sha1(buf);
  if (!want.includes(got)) throw new Error(`${name} from danno.fyi does not match the expected file (sha1 ${got})`);
  mkdirSync(resolve(file, '..'), { recursive: true });
  writeFileSync(file, buf);
  console.log(`fetched ${name}`);
}

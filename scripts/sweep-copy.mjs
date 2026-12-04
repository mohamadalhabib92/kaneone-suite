#!/usr/bin/env node
/**
 * Balayage CI : le code affiché à l’écran ne contient plus
 * « (démo) », un jeton YOUR_* ou « lorem ».
 * Le lecteur des documents déjà enregistrés est hors de ce périmètre
 * (`src/lib/saved-text.ts`) : il retire la marque à l’affichage
 * et ne réécrit pas le stockage.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const roots = [
  path.join(root, 'src', 'app'),
  path.join(root, 'src', 'components'),
  path.join(root, 'src', 'state.ts'),
  path.join(root, 'src', 'data'),
];

function files(dir) {
  if (!fs.existsSync(dir)) return [];
  const stat = fs.statSync(dir);
  if (stat.isFile()) return [dir];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) return files(p);
    return entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') ? [p] : [];
  });
}

const kit = path.join(root, 'src', 'kit');
const kitUi = fs.readdirSync(kit).filter((name) => name.endsWith('.tsx')).map((name) => path.join(kit, name));
const targets = [...roots.flatMap(files), ...kitUi];

const rules = [
  { name: '(démo)', re: /\(démo\)/ },
  { name: 'YOUR_*', re: /YOUR_/ },
  { name: 'lorem', re: /lorem/i },
];

const problems = [];
for (const file of targets) {
  const text = fs.readFileSync(file, 'utf8');
  for (const rule of rules) {
    if (rule.re.test(text)) problems.push(`${path.relative(root, file)} : ${rule.name}`);
  }
}

if (problems.length) {
  console.error(`balayage : ${problems.length} reste(s)\n` + problems.join('\n'));
  process.exit(1);
}
console.log(`balayage ok : ${targets.length} fichiers, sans (démo), YOUR_* ni lorem`);

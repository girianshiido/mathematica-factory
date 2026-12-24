// Run only when publishing a new calendar version. Freeze the resulting
// indices so an engine upgrade cannot silently change a saved date.
import { candidate } from './src/daily';
import { str } from './src/math';
import { writeFileSync } from 'node:fs';
const decks: number[][] = [];
for (let d = 0; d < 7; d++) {
  const used = new Set<string>(),
    deck: number[] = [];
  const n = d === 4 ? 13 : 8;
  const cursors = Array(n).fill(0);
  for (let i = 0; i < 480; i++) {
    const f = i % n;
    for (;;) {
      const t = cursors[f]++;
      const pool = d === 0 ? 529 : 169;
      if (t >= pool) throw Error('Insufficient variants ' + [d, f, i]);
      const j = (t * 73 + f * 41 + d * 19) % pool;
      const m = candidate(d, f, j);
      const id = m.stream ? m.stream.map(str).join('|') : m.goal;
      if (used.has(id)) continue;
      if (d === 0 && Math.abs(Number(id)) < 12) continue;
      if (d === 1 && !id.includes('/')) continue;
      if (d === 2 && m.target?.k === 'n') continue;
      if (d === 6 && m.target && m.target.k !== 'f') continue;
      used.add(id);
      deck.push(j);
      break;
    }
  }
  decks.push(deck);
}
writeFileSync(
  'src/daily-index.ts',
  '// Frozen v3 calendar. See build-daily.ts.\nexport const deck = [\n' +
    decks.map((a) => '  ' + JSON.stringify(a)).join(',\n') +
    '\n];\n',
);

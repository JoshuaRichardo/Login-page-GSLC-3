// NativeWind 4 (css-interop 0.2.x) crash di HP bila shadow/active/transition baru
// ditambahkan setelah render pertama: pencetakan peringatannya memicu galat
// "Couldn't find a navigation context". Kelas seperti itu tidak boleh bersyarat.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const RISKY = /(^|\s)(shadow(-\S+)?|active:\S+|focus:\S+|hover:\S+|animate-\S+|transition(-\S+)?)(?=\s|$)/;

test('tidak ada kelas shadow/active/transition yang bersyarat', () => {
  const found: string[] = [];
  for (const dir of ['src/screens', 'src/components']) {
    for (const file of readdirSync(dir)) {
      const source = readFileSync(`${dir}/${file}`, 'utf8');
      // String di dalam ${...} pada className, dan tabel gaya per varian.
      const conditional = [
        ...(source.match(/\$\{[^}]*\}/g) ?? []),
        ...(source.match(/const STYLES = \{[\s\S]*?\} as const;/g) ?? []),
      ];
      for (const chunk of conditional) {
        for (const [, text] of chunk.matchAll(/'([^'\n]*)'/g)) {
          if (RISKY.test(text)) found.push(`${file}: ${text}`);
        }
      }
    }
  }
  assert.deepEqual(found, []);
});

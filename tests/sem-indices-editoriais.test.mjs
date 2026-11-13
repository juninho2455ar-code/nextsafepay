import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
test('home não exibe índices editoriais ou numeração dos cards', () => {
 const home = read('app/page.tsx');
 assert.doesNotMatch(home, /nsp-index|0[1-9]\s*[/—]\s*[A-ZÁÉÍÓÚ]|<b>0[1-9]<\/b>|String\(i\+1\)\.padStart/);
});
test('experiência de scroll mostra etapas por nome, não numeração', () => {
 const scroll = read('components/home/blue-scroll-experience.tsx');
 assert.doesNotMatch(scroll, /0[1-9]\s*[/—]\s*[A-ZÁÉÍÓÚ0-9]|nsp-scroll-overline|item\.eyebrow/);
 assert.match(scroll, /Simulação visual\. Não representa transação real/);
 assert.match(scroll, /useScroll/);
});
test('páginas públicas não usam os antigos cabeçalhos indexados', () => {
 for (const path of ['app/about/page.tsx','app/taxas/page.tsx','app/suporte/page.tsx','components/legal/legal-page.tsx']) {
   assert.doesNotMatch(read(path), /nsp-index|0[1-9]\s*[/—]\s*[A-ZÁÉÍÓÚ]/, path);
 }
});

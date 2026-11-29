// Loads chapter files with a stub LernApp and checks the self-test items that have keyword groups (k) and choices (c):
// the model answer must contain every keyword group, there must be at least three choices, and ok (number of correct
// choices at the start, default 1) must leave at least one wrong choice. Prints one line per problem.
const fs = require('fs');
const norm = (x) => String(x).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9α-ω]+/g, ' ').trim();
const deep = new Proxy(function () { return ''; }, { get: () => deep, apply: () => '' });
let cap = null;
const base = { t: (d) => d, register: (o) => { cap = o; }, translate: (id, o) => { cap = o; }, demos: {}, $: () => null, fmt: (x) => x };
global.LernApp = new Proxy(base, { get: (o, k) => (k in o ? o[k] : deep) });
global.window = global;
global.document = {};
let checked = 0;
for (const f of process.argv.slice(2)) {
  cap = null;
  const src = fs.readFileSync(f, 'utf8');
  for (let i = 0; i < 20; i++) { // demo objects of other files (e.g. KMeansDemo) are stubbed when a chapter needs them
    try { new Function(src).call(global); break; } catch (e) {
      const m = /^(\w+) is not defined/.exec(e.message);
      if (!m) throw e;
      global[m[1]] = deep;
    }
  }
  for (const it of (cap && cap.quiz) || []) {
    if (!it.k && !it.c) continue;
    checked++;
    const a = ' ' + norm(it.a.replace(/<[^>]+>/g, ' ')) + ' ';
    const miss = (it.k || []).filter((g) => !g.some((x) => a.includes(norm(x)))).map((g) => g[0]);
    if (miss.length) console.log(f + ' | ' + it.q.slice(0, 50) + ' | model answer lacks: ' + miss.join('; '));
    if (it.c && it.c.length < 3) console.log(f + ' | ' + it.q.slice(0, 50) + ' | fewer than 3 choices');
    const ok = it.ok === undefined ? 1 : it.ok;
    if (it.c && !(Number.isInteger(ok) && ok >= 1 && ok < it.c.length)) console.log(f + ' | ' + it.q.slice(0, 50) + ' | ok must be 1 … choices − 1');
    if (!it.c && it.ok !== undefined) console.log(f + ' | ' + it.q.slice(0, 50) + ' | ok without choices');
  }
}
console.log('checked ' + checked);

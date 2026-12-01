/* Demos of the «Text & NLP» chapter. modules/nlp.js calls LernApp.demos.nlp() once the chapter is in the page.
   LernApp.nlpLib (tokenizer, TF-IDF, Levenshtein, bigrams) holds the pure logic; LernApp.flowWire is shared with assets/demos-trans.js. */
(function () {
  const { $, fmt } = LernApp;

  // ---- Library (no DOM) ----
  const STOP = new Set(('a an and are as at be been but by for from had has have he her his i in is it its me my of on or our she so that the their them they this to was we were what when which who will with you your not no do does did than then there these those into about over just very too can could would should').split(' '));
  // Irregular forms a dictionary-based lemmatizer knows; rules alone would miss them.
  const LEMMA = { was: 'be', were: 'be', is: 'be', are: 'be', am: 'be', been: 'be', has: 'have', had: 'have', did: 'do', does: 'do', went: 'go', gone: 'go', left: 'leave', ran: 'run', better: 'good', best: 'good', worse: 'bad', worst: 'bad', children: 'child', mice: 'mouse', men: 'man', women: 'woman', feet: 'foot', geese: 'goose', saw: 'see', seen: 'see', took: 'take', taken: 'take', made: 'make', said: 'say', thought: 'think', found: 'find', bought: 'buy', wrote: 'write', written: 'write', studies: 'study', studied: 'study', tried: 'try', tries: 'try', flies: 'fly', movies: 'movie', cookies: 'cookie', running: 'run', sat: 'sit', lay: 'lie' };
  // Split into word, number and punctuation tokens; keeps «don't» and «e-mail» together.
  function tokenize(text) {
    return String(text).match(/[A-Za-zÀ-ÿ]+(?:['’-][A-Za-zÀ-ÿ]+)*|\d+(?:[.,]\d+)?|[^\sA-Za-zÀ-ÿ\d]/g) || [];
  }
  const isWord = (t) => /^[A-Za-zÀ-ÿ]/.test(t);
  // Crude rule-based stemmer in the spirit of Porter: cut common endings, the stem need not be a real word.
  function stem(w) {
    w = w.toLowerCase();
    if (w.length <= 3) return w;
    const rules = [['ational', 'ate'], ['ization', 'ize'], ['fulness', 'ful'], ['ousness', 'ous'], ['iveness', 'ive'], ['ement', ''], ['ment', ''], ['ness', ''], ['ingly', ''], ['edly', ''], ['ies', 'i'], ['ing', ''], ['ed', ''], ['ly', ''], ['es', ''], ['s', '']];
    for (const [suf, rep] of rules) {
      if (w.endsWith(suf) && w.length - suf.length >= 3) {
        let s = w.slice(0, -suf.length) + rep;
        if (/(.)\1$/.test(s) && !/[lsz]$/.test(s)) s = s.slice(0, -1); // running → runn → run
        return s;
      }
    }
    return w;
  }
  // Dictionary lemmatizer (tiny): irregular forms from the table, then a few safe plural and verb rules.
  function lemma(w) {
    w = w.toLowerCase();
    if (LEMMA[w]) return LEMMA[w];
    if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(ss|sh|ch|x)es$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith('s') && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    if (w.length > 5 && w.endsWith('ing')) { const s = w.slice(0, -3); return /(.)\1$/.test(s) ? s.slice(0, -1) : s; }
    if (w.length > 4 && w.endsWith('ed')) { const s = w.slice(0, -2); return /(.)\1$/.test(s) ? s.slice(0, -1) : s; }
    return w;
  }
  // Preprocessing pipeline; opt = { lower, stop, norm: 'none' | 'stem' | 'lemma', punct }.
  function preprocess(text, opt) {
    let toks = tokenize(text);
    if (opt.punct) toks = toks.filter(isWord);
    if (opt.lower) toks = toks.map((t) => t.toLowerCase());
    if (opt.stop) toks = toks.filter((t) => !STOP.has(t.toLowerCase()));
    if (opt.norm === 'stem') toks = toks.map((t) => (isWord(t) ? stem(t) : t));
    if (opt.norm === 'lemma') toks = toks.map((t) => (isWord(t) ? lemma(t) : t));
    return toks;
  }
  // Vocabulary (sorted) and count matrix of tokenized documents.
  function bow(docs) {
    const vocab = Array.from(new Set(docs.flat())).sort();
    const M = docs.map((d) => vocab.map((w) => d.filter((t) => t === w).length));
    return { vocab, M };
  }
  // TF-IDF as scikit-learn's TfidfVectorizer computes it by default: idf = ln((1 + N) / (1 + df)) + 1, rows L2-normalized.
  function tfidf(docs) {
    const { vocab, M } = bow(docs), N = docs.length;
    const idf = vocab.map((_, j) => { const df = M.filter((r) => r[j] > 0).length; return Math.log((1 + N) / (1 + df)) + 1; });
    const W = M.map((r) => { const v = r.map((c, j) => c * idf[j]); const n = Math.hypot(...v) || 1; return v.map((x) => x / n); });
    return { vocab, idf, W };
  }
  function cosine(a, b) {
    let s = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    return na && nb ? s / Math.sqrt(na * nb) : 0;
  }
  // Edit distance with costs for insert, delete and substitute (sub = 1 is the usual Levenshtein; some slides use 2).
  function levenshtein(a, b, sub) {
    sub = sub || 1;
    const D = [];
    for (let i = 0; i <= a.length; i++) { D.push([i]); for (let j = 1; j <= b.length; j++) D[i].push(i ? 0 : j); }
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : sub));
    }
    return D;
  }
  // Bigram counts: next[w][v] = how often v follows w. «.» ends a sentence and starts the next one.
  function bigrams(text) {
    const toks = tokenize(text.toLowerCase()).filter((t) => isWord(t) || t === '.');
    const next = {};
    for (let i = 0; i + 1 < toks.length; i++) {
      const w = toks[i], v = toks[i + 1];
      (next[w] = next[w] || {})[v] = (next[w][v] || 0) + 1;
    }
    return next;
  }
  // Probabilities of the next word, optionally sharpened or flattened with a temperature T (p ∝ count^(1/T)).
  function nextProbs(next, w, T) {
    const row = next[w] || {}, keys = Object.keys(row);
    const raw = keys.map((k) => Math.pow(row[k], 1 / (T || 1)));
    const s = raw.reduce((a, b) => a + b, 0) || 1;
    return keys.map((k, i) => ({ w: k, p: raw[i] / s, n: row[k] })).sort((a, b) => b.p - a.p);
  }
  function sample(probs, u) {
    let acc = 0;
    for (const x of probs) { acc += x.p; if (u < acc) return x.w; }
    return probs.length ? probs[probs.length - 1].w : null;
  }
  LernApp.nlpLib = { STOP, tokenize, stem, lemma, preprocess, bow, tfidf, cosine, levenshtein, bigrams, nextProbs, sample };

  // Clickable workflow figure: S = { step: [title, html, [[link text, href], …]] }. Same behaviour as the other chapter figures.
  LernApp.flowWire = function (fig, S) {
    if (!fig) return;
    const panel = fig.querySelector('.ab-detail'), steps = fig.querySelectorAll('.ab-step');
    let cur = null;
    function close() {
      panel.hidden = true; cur = null;
      steps.forEach((g) => { g.classList.remove('on'); g.setAttribute('aria-expanded', 'false'); });
    }
    function open(k) {
      if (cur === k) { close(); return; }
      const d = S[k]; if (!d) return;
      cur = k;
      panel.querySelector('.ab-dh b').textContent = d[0];
      panel.querySelector('.ab-db').innerHTML = d[1];
      panel.querySelector('.ab-dl').innerHTML = d[2].map((l) => '<a href="' + l[1] + '">' + l[0] + ' →</a>').join('');
      panel.hidden = false;
      steps.forEach((g) => { const on = g.getAttribute('data-s') === k; g.classList.toggle('on', on); g.setAttribute('aria-expanded', on ? 'true' : 'false'); });
    }
    steps.forEach((g) => {
      g.addEventListener('click', () => open(g.getAttribute('data-s')));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(g.getAttribute('data-s')); } });
    });
    panel.querySelector('.ab-x').addEventListener('click', close);
  };

  // Button group with aria-pressed; onPick(value) runs on every change.
  function group(id, onPick) {
    const el = $(id);
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('button').forEach((x) => { const on = x === b; x.classList.toggle('pri', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      onPick(b.getAttribute('data-v'));
    }));
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chips = (toks) => toks.length ? toks.map((t) => '<span class="nlp-tok">' + esc(t) + '</span>').join('') : '<span class="note">–</span>';

  LernApp.demos.nlp = function () {
    const T = LernApp.t;

    LernApp.flowWire($('nlpFlowFig'), {
      '1': [T('1 · Aufgabe und Texte', '1 · Task and texts'), T('Was soll herauskommen: ein Label pro Text (Sentiment, Spam, Fake News), ein Label pro Wort (NER) oder neuer Text? Welche Sprache, wie lang sind die Texte, wer hat die Labels vergeben?', 'What should come out: one label per text (sentiment, spam, fake news), one label per word (NER) or new text? Which language, how long are the texts, who assigned the labels?'), [[T('Was NLP macht', 'What NLP does'), '#nlp-aufgaben']]],
      '2': [T('2 · Aufteilen', '2 · Split'), T('Train, Validation und Test vor allem anderen trennen, <b>stratifiziert</b>, damit die Klassen überall gleich verteilt sind. Duplikate und fast gleiche Texte (z. B. die echte und die gefälschte Version desselben Artikels) gehören in denselben Teil, sonst lernt das Modell auswendig.', 'Split train, validation and test before anything else, <b>stratified</b> so the classes are distributed the same everywhere. Duplicates and near-identical texts (e.g. the real and the fake version of the same article) belong in the same part, otherwise the model memorizes.'), [[T('Praxis', 'Practice'), '#nlp-praxis'], ['Data Leakage', '#klass-leakage']]],
      '3': [T('3 · Preprocessing', '3 · Preprocessing'), T('Tokenization, Lowercasing, Stopwords entfernen, Stemming oder Lemmatization. Bei klassischen Modellen hilft das, bei Transformern meist nicht: Die nehmen den Rohtext mit ihrem eigenen Tokenizer.', 'Tokenization, lowercasing, stopword removal, stemming or lemmatization. It helps classical models; transformers usually do not need it: they take the raw text with their own tokenizer.'), [['Preprocessing', '#nlp-prep']]],
      '4': [T('4 · Text als Zahlen', '4 · Text as numbers'), T('Bag of Words, n-Grams, TF-IDF oder Embeddings. Der Vectorizer lernt Vokabular und IDF und wird darum <b>nur auf Train</b> gefittet, am besten in einer <code>Pipeline</code>.', 'Bag of words, n-grams, TF-IDF or embeddings. The vectorizer learns the vocabulary and the IDF, so it is fitted <b>on train only</b>, best inside a <code>Pipeline</code>.'), [['Bag of Words, TF-IDF', '#nlp-vektor'], ['Word Embeddings', '#nlp-emb']]],
      '5': [T('5 · Modell trainieren', '5 · Train the model'), T('Mit TF-IDF-Features: logistische Regression, Naive Bayes oder lineare SVM. Schnell, gut erklärbar und oft schwer zu schlagen.', 'With TF-IDF features: logistic regression, naive Bayes or linear SVM. Fast, easy to explain and often hard to beat.'), [[T('Praxis', 'Practice'), '#nlp-praxis'], [T('Klassifikation', 'Classification'), '#klass']]],
      '6': [T('6 · Validation prüfen', '6 · Check validation'), T('F1, Precision und Recall pro Klasse und die Confusion Matrix, nicht nur Accuracy. Immer neben einer Baseline (häufigste Klasse, Lexikon-Sentiment).', 'F1, precision and recall per class and the confusion matrix, not only accuracy. Always next to a baseline (most frequent class, lexicon sentiment).'), [['Precision, Recall', '#klass']]],
      '7': [T('7 · Fehler ansehen', '7 · Look at errors'), T('Falsch klassifizierte Texte lesen und die Wörter mit den grössten Koeffizienten ansehen. Zeigt das Modell auf Inhalt oder auf Abkürzungen wie die Quelle, ein Datum oder die Textlänge?', 'Read misclassified texts and look at the words with the largest coefficients. Does the model point to content or to shortcuts such as the source, a date or the text length?'), [[T('Praxis', 'Practice'), '#nlp-praxis']]],
      '8': [T('8 · Mit Transformer vergleichen', '8 · Compare with a transformer'), T('Reicht das klassische Modell nicht, ein vortrainiertes Modell testen: Sentence Embeddings plus logistische Regression, SetFit mit wenigen Labels oder Fine-Tuning.', 'If the classical model is not enough, test a pretrained model: sentence embeddings plus logistic regression, SetFit with few labels, or fine-tuning.'), [['Transformer', '#trans']]],
      '9': [T('9 · Einmal testen', '9 · Test once'), T('Das Testset bleibt gesperrt bis zum Schluss. Danach auch Texte aus einer anderen Quelle oder Zeit prüfen: Sprache ändert sich (neue Wörter, neue Themen).', 'The test set stays locked until the end. Afterwards also check texts from another source or time: language changes (new words, new topics).'), [['Best Practices', '#nlp-best']]],
    });

    // Demo 1: preprocessing pipeline
    (function () {
      if (!$('nlpPIn')) return;
      const opt = { punct: true, lower: true, stop: true, norm: 'lemma' };
      function draw() {
        const text = $('nlpPIn').value;
        const raw = tokenize(text);
        const words = raw.filter(isWord);
        const out = preprocess(text, opt);
        const types = new Set(out.map((t) => t.toLowerCase()));
        $('nlpPRaw').innerHTML = chips(raw);
        $('nlpPOut').innerHTML = chips(out);
        const pairs = words.slice(0, 14).map((w) => '<tr><td>' + esc(w) + '</td><td>' + esc(stem(w)) + '</td><td>' + esc(lemma(w)) + '</td></tr>').join('');
        $('nlpPCmp').innerHTML = '<tr><th>' + T('Wort', 'Word') + '</th><th>Stem</th><th>Lemma</th></tr>' + pairs;
        $('nlpPMsg').innerHTML = T('Tokens roh: ', 'Raw tokens: ') + '<b>' + raw.length + '</b> (' + words.length + T(' Wörter', ' words') + ') · ' +
          T('nach dem Preprocessing: ', 'after preprocessing: ') + '<b>' + out.length + '</b> Tokens, <b>' + types.size + '</b> Types';
      }
      ['nlpPPunct', 'nlpPLower', 'nlpPStop'].forEach((id) => $(id).addEventListener('change', () => {
        opt.punct = $('nlpPPunct').checked; opt.lower = $('nlpPLower').checked; opt.stop = $('nlpPStop').checked; draw();
      }));
      group('nlpPNorm', (v) => { opt.norm = v; draw(); });
      $('nlpPIn').addEventListener('input', draw);
      draw();
    })();

    // Demo 2: bag of words and TF-IDF of four short documents, cosine similarity to a chosen document
    (function () {
      if (!$('nvTab')) return;
      let mode = 'bow', sel = 0, stopOn = false;
      function draw() {
        const texts = [0, 1, 2, 3].map((i) => $('nvD' + i).value);
        const docs = texts.map((t) => preprocess(t, { punct: true, lower: true, stop: stopOn, norm: 'none' }));
        const B = bow(docs), F = tfidf(docs);
        const M = mode === 'bow' ? B.M : F.W, vocab = B.vocab;
        const mx = Math.max(1e-9, ...M.flat());
        let h = '<tr><th></th>' + vocab.map((w) => '<th class="nlp-v">' + esc(w) + '</th>').join('') + '</tr>';
        M.forEach((r, i) => {
          h += '<tr' + (i === sel ? ' class="on"' : '') + '><th><button type="button" class="nlp-doc" data-i="' + i + '" aria-pressed="' + (i === sel) + '">D' + (i + 1) + '</button></th>' +
            r.map((v) => '<td style="background:color-mix(in srgb, var(--accent) ' + Math.round(70 * v / mx) + '%, transparent)">' + (v ? (mode === 'bow' ? v : fmt(v, 2)) : '·') + '</td>').join('') + '</tr>';
        });
        if (mode === 'tfidf') h += '<tr class="nlp-idf"><th>IDF</th>' + F.idf.map((v) => '<td>' + fmt(v, 2) + '</td>').join('') + '</tr>';
        $('nvTab').innerHTML = h;
        $('nvTab').querySelectorAll('.nlp-doc').forEach((b) => b.addEventListener('click', () => { sel = +b.getAttribute('data-i'); draw(); }));
        const sims = M.map((r, i) => ({ i, s: cosine(M[sel], r) })).filter((x) => x.i !== sel).sort((a, b) => b.s - a.s);
        $('nvMsg').innerHTML = T('Kosinus-Ähnlichkeit von D', 'Cosine similarity of D') + (sel + 1) + ': ' +
          sims.map((x) => 'D' + (x.i + 1) + ' <b>' + fmt(x.s, 2) + '</b>').join(' · ') + '. ' + T('Vokabular: ', 'Vocabulary: ') + vocab.length + T(' Wörter, davon pro Zeile meist Nullen (sparse).', ' words, mostly zeros per row (sparse).');
      }
      group('nvMode', (v) => { mode = v; draw(); });
      $('nvStop').addEventListener('change', () => { stopOn = $('nvStop').checked; draw(); });
      [0, 1, 2, 3].forEach((i) => $('nvD' + i).addEventListener('input', draw));
      draw();
    })();

    // Demo 3: Levenshtein table
    (function () {
      if (!$('nlA')) return;
      function draw() {
        const a = $('nlA').value.slice(0, 14), b = $('nlB').value.slice(0, 14), sub = $('nlSub').checked ? 2 : 1;
        const D = levenshtein(a, b, sub);
        let h = '<tr><th></th><th>ε</th>' + [...b].map((c) => '<th>' + esc(c) + '</th>').join('') + '</tr>';
        D.forEach((row, i) => {
          h += '<tr><th>' + (i ? esc(a[i - 1]) : 'ε') + '</th>' + row.map((v, j) => '<td' + (i === a.length && j === b.length ? ' class="on"' : '') + '>' + v + '</td>').join('') + '</tr>';
        });
        $('nlTab').innerHTML = h;
        $('nlMsg').innerHTML = T('Distanz', 'Distance') + ' «' + esc(a) + '» → «' + esc(b) + '»: <b>' + D[a.length][b.length] + '</b>. ' +
          T('Jede Zelle = billigster Weg aus links (+1 einfügen), oben (+1 löschen) oder diagonal (0 gleich, sonst ', 'Each cell = cheapest way from the left (+1 insert), above (+1 delete) or diagonal (0 if equal, else ') + sub + T(' ersetzen).', ' substitute).');
      }
      ['nlA', 'nlB'].forEach((id) => $(id).addEventListener('input', draw));
      $('nlSub').addEventListener('change', draw);
      draw();
    })();

    // Demo 4: word analogies in a hand-made 2D embedding space
    (function () {
      if (!$('neSvg')) return;
      // Two made-up axes per set so the arithmetic is visible; real embeddings have 100 to 1000 learned dimensions.
      const SETS = {
        royal: { ax: [T('männlich ↔ weiblich', 'male ↔ female'), T('gewöhnlich ↔ königlich', 'common ↔ royal')], w: { man: [1, 1], woman: [4, 1.1], boy: [0.8, 0.2], girl: [3.8, 0.3], king: [1.3, 4], queen: [4.2, 4.1], prince: [1.1, 3.2], princess: [4, 3.3] }, q: ['king', 'man', 'woman'] },
        city: { ax: [T('Land ↔ Hauptstadt', 'country ↔ capital'), T('West ↔ Ost', 'west ↔ east')], w: { france: [0.8, 0.8], paris: [3.6, 1], italy: [1.1, 2.3], rome: [3.9, 2.5], germany: [1, 3.3], berlin: [3.8, 3.5], poland: [1.2, 4.4], warsaw: [4, 4.6] }, q: ['paris', 'france', 'poland'] },
      };
      let set = 'royal';
      const sv = $('neSvg'), W = 420, H = 300, X = (v) => 40 + v * 80, Y = (v) => H - 30 - v * 52;
      function fill() {
        const words = Object.keys(SETS[set].w);
        ['neA', 'neB', 'neC'].forEach((id, k) => {
          $(id).innerHTML = words.map((w) => '<option' + (w === SETS[set].q[k] ? ' selected' : '') + '>' + w + '</option>').join('');
        });
      }
      function draw() {
        const S = SETS[set], E = S.w, a = $('neA').value, b = $('neB').value, c = $('neC').value;
        const r = [E[a][0] - E[b][0] + E[c][0], E[a][1] - E[b][1] + E[c][1]];
        const best = Object.keys(E).filter((w) => w !== a && w !== b && w !== c).map((w) => ({ w, s: cosine(E[w], r), d: Math.hypot(E[w][0] - r[0], E[w][1] - r[1]) })).sort((p, q) => p.d - q.d)[0];
        let s = '<defs><marker id="ne-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--warn)"/></marker></defs>';
        s += '<line x1="40" y1="' + (H - 30) + '" x2="' + (W - 10) + '" y2="' + (H - 30) + '" style="stroke:var(--line)"/><line x1="40" y1="10" x2="40" y2="' + (H - 30) + '" style="stroke:var(--line)"/>';
        s += '<text x="' + (W - 10) + '" y="' + (H - 12) + '" text-anchor="end" style="fill:var(--muted);font-size:12px">' + S.ax[0] + '</text>';
        s += '<text x="46" y="20" style="fill:var(--muted);font-size:12px">' + S.ax[1] + '</text>';
        // arrow b → a, the same offset from c to the result
        s += '<line x1="' + X(E[b][0]) + '" y1="' + Y(E[b][1]) + '" x2="' + X(E[a][0]) + '" y2="' + Y(E[a][1]) + '" marker-end="url(#ne-a)" style="stroke:var(--warn);stroke-width:2;stroke-dasharray:5 3"/>';
        s += '<line x1="' + X(E[c][0]) + '" y1="' + Y(E[c][1]) + '" x2="' + X(r[0]) + '" y2="' + Y(r[1]) + '" marker-end="url(#ne-a)" style="stroke:var(--warn);stroke-width:2"/>';
        Object.keys(E).forEach((w) => {
          const on = w === best.w, used = w === a || w === b || w === c;
          s += '<circle cx="' + X(E[w][0]) + '" cy="' + Y(E[w][1]) + '" r="' + (on ? 7 : 5) + '" style="fill:' + (on ? 'var(--ok)' : used ? 'var(--accent)' : 'var(--muted)') + '"/>' +
            '<text x="' + (X(E[w][0]) + 9) + '" y="' + (Y(E[w][1]) + 4) + '" style="fill:var(--fg);font-size:13px' + (on ? ';font-weight:700' : '') + '">' + w + '</text>';
        });
        s += '<circle cx="' + X(r[0]) + '" cy="' + Y(r[1]) + '" r="9" style="fill:none;stroke:var(--warn);stroke-width:2"/>';
        sv.innerHTML = s;
        $('neMsg').innerHTML = '<code>' + a + ' − ' + b + ' + ' + c + '</code> = (' + fmt(r[0], 1) + ', ' + fmt(r[1], 1) + ') → ' + T('nächstes Wort: ', 'nearest word: ') + '<b>' + best.w + '</b> (' + T('Kosinus ', 'cosine ') + fmt(best.s, 2) + ')';
      }
      group('neSet', (v) => { set = v; fill(); draw(); });
      ['neA', 'neB', 'neC'].forEach((id) => $(id).addEventListener('change', draw));
      fill(); draw();
    })();

    // Demo 5: bigram language model, next-word probabilities and generation
    (function () {
      if (!$('ngIn')) return;
      let model = {}, cur = 'the', out = ['the'], temp = 1;
      const rnd = LernApp.mulberry32(3);
      function rebuild() {
        model = bigrams($('ngIn').value);
        if (!model[cur]) { cur = Object.keys(model)[0] || ''; out = cur ? [cur] : []; }
      }
      function draw() {
        const P = nextProbs(model, cur, temp).slice(0, 8);
        $('ngProbs').innerHTML = P.length ? P.map((x) => '<div class="nlp-bar"><span>' + esc(x.w) + '</span><i style="width:' + Math.round(100 * x.p) + '%"></i><b>' + fmt(x.p, 2) + '</b></div>').join('') : '<p class="note">' + T('Auf dieses Wort folgt im Text nichts.', 'Nothing follows this word in the text.') + '</p>';
        $('ngOut').innerHTML = out.map(esc).join(' ').replace(/ \./g, '.');
        $('ngCur').textContent = cur;
        $('ngTO').textContent = fmt(temp, 1);
      }
      function step() {
        const P = nextProbs(model, cur, temp);
        if (!P.length) return;
        cur = sample(P, rnd()); out.push(cur);
        if (out.length > 40) out = out.slice(-40);
      }
      $('ngStep').addEventListener('click', () => { step(); draw(); });
      $('ngMany').addEventListener('click', () => { for (let i = 0; i < 12; i++) step(); draw(); });
      $('ngReset').addEventListener('click', () => { cur = 'the'; if (!model[cur]) cur = Object.keys(model)[0] || ''; out = cur ? [cur] : []; draw(); });
      $('ngT').addEventListener('input', () => { temp = +$('ngT').value; draw(); });
      $('ngIn').addEventListener('input', () => { rebuild(); draw(); });
      rebuild(); draw();
    })();
  };
})();

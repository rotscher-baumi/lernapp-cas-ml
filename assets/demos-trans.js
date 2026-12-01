/* Demos of the «Transformer» chapter. modules/trans.js calls LernApp.demos.trans() once the chapter is in the page.
   LernApp.transLib (subword tokenizer, softmax, temperature and top-k) holds the pure logic. Needs LernApp.flowWire from demos-nlp.js. */
(function () {
  const { $, fmt } = LernApp;

  // ---- Library (no DOM) ----
  // Tiny WordPiece-style vocabulary: whole words, frequent pieces («##» = continues a word) and every single letter,
  // so any lowercase word can be split. Real vocabularies have 30'000 to 200'000 entries.
  const PIECES = ('[PAD] [UNK] [CLS] [SEP] [MASK] the a an is was of to and in it she he they we i you that this for on with as at by not ' +
    'play ##ing ##ed ##er ##s ##es ##ly ##ness ##able ##ion ##ation ##ize ##ful un re token transform ##former ##ers learn ##ed model ' +
    'attention embed ##ding ##dings word ##piece language believ ##believ ##ably ##ab well happy ##ily happi cat dog mat sat zur ##ich bank river money ' +
    'water cup pitcher full empty pour ##ed coffee hot strong machine deep network neural data science ##tific large small').split(' ');
  const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('');
  const VOCAB = Array.from(new Set(PIECES.concat(LETTERS, LETTERS.map((c) => '##' + c))));
  const ID = new Map(VOCAB.map((w, i) => [w, i]));
  // Greedy longest-match from the left, as BERT's WordPiece does it.
  function wordpiece(word) {
    const out = [];
    let start = 0;
    while (start < word.length) {
      let end = word.length, piece = null;
      while (end > start) {
        const s = (start ? '##' : '') + word.slice(start, end);
        if (ID.has(s)) { piece = s; break; }
        end--;
      }
      if (!piece) return ['[UNK]'];
      out.push(piece);
      start = end;
    }
    return out;
  }
  function tokenizeSub(text) {
    const words = String(text).toLowerCase().match(/[a-z0-9]+|[^\sa-z0-9]/g) || [];
    const toks = ['[CLS]'];
    words.forEach((w) => { if (/^[a-z0-9]+$/.test(w)) toks.push(...wordpiece(w)); else toks.push(ID.has(w) ? w : '[UNK]'); });
    toks.push('[SEP]');
    return { words, toks, ids: toks.map((t) => (ID.has(t) ? ID.get(t) : ID.get('[UNK]'))) };
  }
  function softmax(z) {
    const m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / s);
  }
  // Next-token distribution from logits with temperature T and top-k (k ≤ 0: all tokens).
  function sampleDist(logits, T, k) {
    const idx = logits.map((_, i) => i).sort((a, b) => logits[b] - logits[a]);
    const keep = new Set(k > 0 ? idx.slice(0, k) : idx);
    const z = logits.map((v, i) => (keep.has(i) ? v / Math.max(T, 1e-3) : -Infinity));
    return softmax(z.map((v) => (v === -Infinity ? -1e9 : v)));
  }
  LernApp.transLib = { VOCAB, wordpiece, tokenizeSub, softmax, sampleDist };

  function group(id, onPick) {
    const el = $(id);
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('button').forEach((x) => { const on = x === b; x.classList.toggle('pri', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      onPick(b.getAttribute('data-v'));
    }));
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  LernApp.demos.trans = function () {
    const T = LernApp.t;

    LernApp.flowWire($('trFlowFig'), {
      '1': [T('1 · Aufgabe einordnen', '1 · Classify the task'), T('Klassifikation (Text → Label), Token-Level (NER) oder Generierung (Text → Text)? Daraus folgt die Modellfamilie: Encoder für Verstehen, Decoder für Erzeugen, Encoder-Decoder für Übersetzen und Zusammenfassen.', 'Classification (text → label), token level (NER) or generation (text → text)? The model family follows: encoder for understanding, decoder for generating, encoder-decoder for translating and summarizing.'), [[T('Modellfamilien', 'Model families'), '#trans-arch']]],
      '2': [T('2 · Vortrainiertes Modell wählen', '2 · Choose a pretrained model'), T('Auf dem Hugging Face Hub nach Aufgabe, Sprache und Grösse filtern. Model Card lesen: Trainingsdaten, Lizenz, Grenzen. Klein anfangen (DistilBERT, MiniLM) statt mit dem grössten Modell.', 'Filter the Hugging Face Hub by task, language and size. Read the model card: training data, licence, limits. Start small (DistilBERT, MiniLM) rather than with the biggest model.'), [['Hugging Face', '#trans-hf']]],
      '3': [T('3 · Tokenizer des Modells', '3 · The model’s tokenizer'), T('Immer den Tokenizer nehmen, der zum Modell gehört (<code>AutoTokenizer.from_pretrained</code>). Kein eigenes Stemming und keine Stopword-Liste: Das Modell kennt den Rohtext. Auf die maximale Länge achten (z. B. 512 Tokens bei BERT).', 'Always use the tokenizer that belongs to the model (<code>AutoTokenizer.from_pretrained</code>). No own stemming and no stopword list: the model knows the raw text. Mind the maximum length (e.g. 512 tokens for BERT).'), [['Tokenization', '#trans-tok']]],
      '4': [T('4 · Zero-shot oder Prompt testen', '4 · Test zero-shot or a prompt'), T('Ohne Training prüfen, wie weit ein fertiges Modell kommt: Zero-Shot-Klassifikation, eine fertige Pipeline oder ein LLM mit gutem Prompt. Auf den eigenen Validierungsdaten messen.', 'Check without training how far a finished model gets: zero-shot classification, a ready pipeline or an LLM with a good prompt. Measure on your own validation data.'), [[T('Transfer Learning', 'Transfer learning'), '#trans-transfer']]],
      '5': [T('5 · Embeddings plus einfacher Kopf', '5 · Embeddings plus a simple head'), T('Sentence Transformers machen aus jedem Text einen Vektor. Darauf eine logistische Regression: schnell, wenige Labels nötig, oft schon sehr gut.', 'Sentence transformers turn every text into a vector. Put a logistic regression on top: fast, needs few labels, often already very good.'), [['Sentence Embeddings', '#trans-emb']]],
      '6': [T('6 · Few-Shot oder Fine-Tuning', '6 · Few-shot or fine-tuning'), T('Mit 8 bis 64 Beispielen pro Klasse: SetFit. Mit tausenden Labels: das ganze Modell mit kleiner Learning Rate fine-tunen (wenige Epochs, etwa 2e-5).', 'With 8 to 64 examples per class: SetFit. With thousands of labels: fine-tune the whole model with a small learning rate (few epochs, about 2e-5).'), [[T('Transfer Learning', 'Transfer learning'), '#trans-transfer']]],
      '7': [T('7 · Validation prüfen', '7 · Check validation'), T('Dieselben Metriken wie immer (F1, Confusion Matrix), neben der TF-IDF-Baseline. Reicht es nicht, eine Stufe weiter (zero-shot → Embeddings → SetFit → Fine-Tuning).', 'The same metrics as always (F1, confusion matrix), next to the TF-IDF baseline. If it is not enough, go one stage further (zero-shot → embeddings → SetFit → fine-tuning).'), [['Text & NLP', '#nlp-praxis']]],
      '8': [T('8 · Kosten optimieren', '8 · Optimize cost'), T('Erst wenn die Qualität stimmt: kleineres Modell, Distillation, Quantization (8 oder 4 Bit), Batch-Verarbeitung. Latenz und Kosten pro 1000 Anfragen messen.', 'Only once the quality is right: smaller model, distillation, quantization (8 or 4 bit), batching. Measure latency and cost per 1000 requests.'), [['Best Practices', '#trans-best']]],
      '9': [T('9 · Einmal testen', '9 · Test once'), T('Das Testset einmal am Schluss. Bei LLMs zusätzlich auf erfundene Fakten (Halluzinationen), Bias und unerwünschte Ausgaben prüfen.', 'The test set once at the end. With LLMs also check for invented facts (hallucinations), bias and unwanted outputs.'), [['LLMs', '#trans-llm']]],
    });

    // Demo 1: subword tokenization
    (function () {
      if (!$('ttIn')) return;
      function draw() {
        const r = tokenizeSub($('ttIn').value);
        $('ttOut').innerHTML = r.toks.map((t, i) => '<span class="nlp-tok' + (t.startsWith('##') ? ' sub' : '') + '" title="ID ' + r.ids[i] + '">' + esc(t) + '</span>').join('');
        $('ttIds').textContent = '[' + r.ids.join(', ') + ']';
        const words = r.words.filter((w) => /^[a-z0-9]+$/.test(w)).length;
        $('ttMsg').innerHTML = words + T(' Wörter → ', ' words → ') + '<b>' + (r.toks.length - 2) + '</b> Tokens + [CLS] + [SEP]. ' + T('Vokabular der Demo: ', 'Demo vocabulary: ') + VOCAB.length + T(' Einträge.', ' entries.');
      }
      $('ttIn').addEventListener('input', draw);
      draw();
    })();

    // Demo 2: self-attention weights of one query token (scores set by hand, softmax computed)
    (function () {
      if (!$('taRow')) return;
      const words = ['She', 'poured', 'water', 'from', 'the', 'pitcher', 'into', 'the', 'cup', 'until', 'it', 'was', 'full'];
      const IT = 10, CUP = 8, PITCHER = 5, WATER = 2;
      let end = 'full', q = IT, scale = 1;
      function scores(i) {
        const s = words.map((_, j) => (i === j ? 2 : Math.abs(i - j) === 1 ? 1 : 0));
        if (i === IT) {
          s[CUP] = end === 'full' ? 3.2 : 1.2; s[PITCHER] = end === 'full' ? 1.2 : 3.2; s[WATER] = 1.4; s[12] = 1.6; s[IT] = 1;
        }
        if (words[i] === 'poured') { s[0] = 2; s[WATER] = 2.4; }
        if (i === 12) { s[IT] = 2.4; s[end === 'full' ? CUP : PITCHER] = 2.2; }
        return s;
      }
      function draw() {
        words[12] = end;
        const s = scores(q), a = LernApp.transLib.softmax(s.map((v) => v * scale));
        const mx = Math.max(...a);
        $('taRow').innerHTML = words.map((w, j) => '<button type="button" data-j="' + j + '" class="' + (j === q ? 'q' : '') + '" aria-pressed="' + (j === q) + '" style="background:color-mix(in srgb, var(--accent) ' + Math.round(75 * a[j] / mx) + '%, var(--surface))">' + w + '</button>').join('');
        $('taRow').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { q = +b.getAttribute('data-j'); draw(); }));
        $('taBars').innerHTML = words.map((w, j) => ({ w, p: a[j], s: s[j] })).sort((x, y) => y.p - x.p).slice(0, 6)
          .map((x) => '<div class="nlp-bar"><span>' + x.w + '</span><i style="width:' + Math.round(100 * x.p) + '%"></i><b>' + fmt(x.p, 2) + '</b></div>').join('');
        $('taSO').textContent = '× ' + fmt(scale, 1);
        const top = words[a.indexOf(mx)];
        $('taMsg').innerHTML = T('Query «', 'Query “') + words[q] + T('» schaut am stärksten auf «', '” attends most to “') + top + T('». Summe aller Gewichte: 1.', '”. Sum of all weights: 1.');
      }
      group('taEnd', (v) => { end = v; draw(); });
      $('taS').addEventListener('input', () => { scale = +$('taS').value; draw(); });
      draw();
    })();

    // Demo 3: temperature and top-k for the next token
    (function () {
      if (!$('trSBars')) return;
      const W = ['hot', 'strong', 'good', 'bitter', 'expensive', 'cold', 'sweet', 'blue'];
      const Z = [3.2, 2.8, 2.3, 1.9, 1.2, 0.8, 0.6, -1.5];
      const rnd = LernApp.mulberry32(11);
      function dist() { return LernApp.transLib.sampleDist(Z, +$('trST').value, +$('trSK').value); }
      function draw() {
        const p = dist();
        $('trSTO').textContent = fmt(+$('trST').value, 1);
        $('trSKO').textContent = +$('trSK').value === 0 ? T('alle', 'all') : $('trSK').value;
        $('trSBars').innerHTML = W.map((w, i) => '<div class="nlp-bar"><span>' + w + '</span><i style="width:' + Math.round(100 * p[i]) + '%"></i><b>' + fmt(p[i], 2) + '</b></div>').join('');
      }
      $('trSGo').addEventListener('click', () => {
        const p = dist(), out = [];
        for (let n = 0; n < 10; n++) { let u = rnd(), i = 0; while (i < p.length - 1 && u >= p[i]) { u -= p[i]; i++; } out.push(W[i]); }
        $('trSOut').textContent = out.map((w) => '… is very ' + w).join('  ·  ');
      });
      ['trST', 'trSK'].forEach((id) => $(id).addEventListener('input', draw));
      draw();
    })();
  };
})();

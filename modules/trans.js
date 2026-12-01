/* Module: Transformer (module 4, Fri 18.12.): subword tokenization, contextual and sentence embeddings, self-attention,
   encoder / decoder / encoder-decoder, LLMs, transfer learning with Hugging Face (pipelines, sentence transformers, SetFit).
   Builds on nlp.js. Content lives in the html field; the demos live in assets/demos-trans.js. */
(function () {
  LernApp.register({
    id: 'trans',
    order: 94.7,
    nav: `Transformer`,
    title: `Transformer: Attention is All You Need`,
    kicker: `Modul 4 · Transformer Models · Fr 18.12.`,
    summary: `Subword-Tokenization, kontextabhängige und Sentence Embeddings, Self-Attention mit Query, Key und Value, Encoder (BERT), Decoder (GPT) und Encoder-Decoder (T5), LLMs mit Pretraining, Fine-Tuning und RLHF, Temperature, Hugging Face, Zero-Shot und SetFit`,
    html: `  <p>Im Kapitel <a href="#nlp">Text &amp; NLP</a> wurden Wörter zu Zahlen: gezählt (TF-IDF) oder als ein fester Vektor pro Wort (Word2Vec). Beidem fehlt der Kontext: <i>bank</i> hat denselben Vektor am Fluss und auf der Börse, und ein Bigram-Modell sieht nur ein Wort zurück. Der <b>Transformer</b> (Vaswani et al., 2017, «Attention is All You Need») löst das mit <b>Self-Attention</b>: Jedes Wort schaut auf alle anderen Wörter im Text und holt sich von dort, was es für seine Bedeutung braucht. Auf dieser Architektur beruhen BERT, GPT, Claude, Gemini und Llama.</p>
  <p class="note">Die Demos rechnen mit kleinen, von Hand gebauten Beispielen im Browser. Die echten Modelle laufen in Python mit Hugging Face, am einfachsten in Google Colab mit GPU.</p>

  <h3 id="trans-ablauf">Der ganze Ablauf auf einen Blick</h3>
  <p>Mit Transformern trainiert man selten von Grund auf. Der Ablauf ist eine Treppe: zuerst ein fertiges Modell ohne Training, dann Schritt für Schritt mehr Anpassung, aber nur so viel wie nötig.</p>
  <p class="hint">Klicke auf einen Schritt in der Grafik: Darunter klappt die Erklärung auf, mit Links zu den passenden Stellen im Kapitel.</p>
  <figure class="fig ab-fig" id="trFlowFig">
    <div class="ab-scroll">
    <svg viewBox="0 0 680 650" role="img" aria-label="Ablauf eines Transformer-Projekts: Aufgabe einordnen, vortrainiertes Modell wählen, dessen Tokenizer nehmen, zero-shot oder mit Prompt testen, Embeddings mit einfachem Kopf, Few-Shot oder Fine-Tuning, Validation prüfen, Kosten optimieren und zum Schluss einmal testen">
      ${LernApp.nnFlow({
        id: 'tr',
        aria: 'Schritt %: Erklärung aufklappen',
        steps: [
          ['Aufgabe einordnen', 'Klassifikation, Token, Generierung'],
          ['Vortrainiertes Modell wählen', 'Hugging Face Hub, Model Card'],
          ['Tokenizer des Modells', 'Rohtext, maximale Länge'],
          ['Zero-shot oder Prompt testen', 'ohne Training messen'],
          ['Embeddings plus Kopf', 'Sentence Transformers + LogReg'],
          ['Few-Shot oder Fine-Tuning', 'SetFit, ganzes Modell'],
          ['Validation prüfen', 'F1, neben der TF-IDF-Baseline'],
          ['Kosten optimieren', 'kleiner, Quantization'],
          ['Einmal testen', 'Testset, Halluzinationen, Bias'],
        ],
        loopA: ['nicht gut genug:', 'nächste Stufe'],
        loopB: ['anderes Modell', 'oder Prompt'],
      })}
    </svg>
    </div>
    <div class="ab-detail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Schliessen">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>Die Schritte 4 bis 7 sind eine Treppe: Jede Stufe nur nehmen, wenn die vorige auf der Validation nicht reicht. Die äussere Schleife wechselt das Modell oder den Prompt. Das Testset (orange) wird nicht zum Wählen benutzt.</figcaption>
  </figure>

  <h3 id="trans-tok">1 · Tokenization in Subwords</h3>
  <p>Ein Transformer arbeitet mit einem festen Vokabular von etwa 30’000 bis 200’000 <b>Tokens</b>. Ganze Wörter wären zu viele (jede Form, jeder Name, jeder Tippfehler), einzelne Buchstaben zu wenig aussagekräftig. Die Lösung sind <b>Subwords</b>: Häufige Wörter sind ein Token, seltene werden in Teile zerlegt. <i>tokenization</i> wird zu <code>token ##ization</code>, ein unbekannter Name zu mehreren Stücken. So gibt es kein unbekanntes Wort mehr.</p>
  <p>Verfahren: <b>WordPiece</b> (BERT), <b>Byte-Pair Encoding</b> (BPE, GPT) und <b>SentencePiece</b> (T5, Llama). Sie lernen das Vokabular aus Text, indem sie häufige Zeichenfolgen zusammenfügen. Dazu kommen Spezial-Tokens wie <code>[CLS]</code> (Anfang, bei BERT steht dort die Zusammenfassung des Satzes), <code>[SEP]</code> (Trenner), <code>[MASK]</code> und <code>[PAD]</code>.</p>
  <div class="demo" id="ttDemo">
    <div class="tag">Demo</div><h4>WordPiece: längstes passendes Stück zuerst</h4>
    <p class="hint">Tippe englische Wörter. Bekannte Wörter bleiben ganz, andere werden von links her in die längsten Stücke des Vokabulars zerlegt (blau: Fortsetzung eines Wortes, <code>##</code>). Fahre über ein Token für seine ID.</p>
    <textarea id="ttIn" rows="2" aria-label="Eingabetext">Transformers learn embeddings unbelievably well in Zurich</textarea>
    <div class="nlp-toks" id="ttOut"></div>
    <p class="note">IDs, die das Modell sieht: <code id="ttIds"></code></p>
    <p class="hint" id="ttMsg" aria-live="polite"></p>
  </div>
  <p>Weil Tokens keine Wörter sind, rechnen LLM-Anbieter in Tokens ab, und die <b>Context Length</b> (wie viel Text das Modell auf einmal sieht) wird in Tokens gemessen. Englisch braucht pro Wort etwa 1,3 Tokens, Deutsch und andere Sprachen meist mehr.</p>
  <div class="falle"><b>Falle</b><p>Immer den Tokenizer des Modells nehmen (<code>AutoTokenizer.from_pretrained(name)</code>). Ein anderer Tokenizer liefert andere IDs, und das Modell sieht Unsinn. Eigenes Stemming, Lowercasing oder Stopword-Entfernen schadet hier meist.</p></div>

  <h3 id="trans-emb">2 · Embeddings: vom Wort zum Satz</h3>
  <p>Ein <b>Embedding</b> stellt etwas als Punkt in einem Raum dar, in dem die Lage Bedeutung hat. Das geht nicht nur mit Wörtern, sondern mit Sätzen, Bildern, Musik oder Nutzern. Ähnliches liegt nahe beieinander, gemessen mit der Kosinus-Ähnlichkeit.</p>
  <div class="tablewrap"><table>
    <tr><th>Art</th><th>Was bekommt einen Vektor?</th><th>Beispiel</th></tr>
    <tr><td><b>Statisch</b></td><td>jedes Wort, immer derselbe</td><td>Word2Vec, GloVe, FastText (<a href="#nlp-emb">Text &amp; NLP</a>)</td></tr>
    <tr><td><b>Kontextabhängig</b></td><td>jedes Token, je nach Satz anders</td><td>BERT: <i>bank</i> am Fluss ≠ <i>bank</i> mit Geld</td></tr>
    <tr><td><b>Sentence Embedding</b></td><td>ein ganzer Satz oder Absatz</td><td>Sentence Transformers (z. B. <code>all-MiniLM-L6-v2</code>, 384 Zahlen)</td></tr>
  </table></div>
  <p><b>Sentence Transformers</b> sind BERT-artige Modelle, die so nachtrainiert wurden, dass Sätze mit gleicher Bedeutung nahe beieinander liegen, auch wenn sie keine gemeinsamen Wörter haben. Damit baut man <b>semantische Suche</b> (die ähnlichsten Dokumente zu einer Frage finden), Duplikaterkennung, Clustering und die Retrieval-Stufe von RAG-Systemen.</p>
  <pre><code>from sentence_transformers import SentenceTransformer, util
model = SentenceTransformer("all-MiniLM-L6-v2")
emb = model.encode(["How do I reset my password?", "I forgot my login.", "The weather is nice."])
util.cos_sim(emb[0], emb[1:])   # hoch für den zweiten Satz, tief für den dritten</code></pre>
  <div class="merk"><b>Merksatz</b><p>Statische Embeddings: ein Vektor pro Wort. Transformer: ein Vektor pro Token im Kontext. Sentence Transformers: ein Vektor pro Satz, gemacht für Ähnlichkeit und Suche.</p></div>

  <h3 id="trans-attention">3 · Self-Attention: jedes Wort schaut auf alle anderen</h3>
  <p>Zwei Sätze zeigen das Problem: «She poured water from the pitcher into the cup until it was <b>full</b>» und «… until it was <b>empty</b>». Worauf sich <i>it</i> bezieht, entscheidet ein Wort am Ende. Ein Modell muss also beliebig weit auseinanderliegende Wörter direkt verbinden können. Genau das macht Attention.</p>
  <p>Jedes Token bekommt aus seinem Embedding drei Vektoren, jeweils durch eine gelernte Matrix:</p>
  <ul>
    <li><b>Query</b> q: Wonach suche ich?</li>
    <li><b>Key</b> k: Was biete ich an?</li>
    <li><b>Value</b> v: Was gebe ich weiter, wenn man mich wählt?</li>
  </ul>
  <p>Der Score zwischen zwei Tokens ist das Skalarprodukt q · k. Ein Softmax macht daraus Gewichte, die sich zu 1 summieren. Das neue Embedding eines Tokens ist die gewichtete Summe aller Values. In Matrixform für alle Tokens auf einmal:</p>
  <pre><code>Attention(Q, K, V) = softmax( Q · Kᵀ / √d_k ) · V</code></pre>
  <p>Die Division durch √d_k hält die Scores klein. Ohne sie würden die Skalarprodukte bei vielen Dimensionen gross, der Softmax fast nur noch 0 und 1 liefern, und die Gradienten würden verschwinden.</p>
  <div class="demo" id="taDemo">
    <div class="tag">Demo</div><h4>Worauf schaut «it»?</h4>
    <p class="hint">Klicke auf ein Wort: Es wird zur Query, die Farbe zeigt die Attention-Gewichte auf alle Wörter. Wechsle zwischen <i>full</i> und <i>empty</i> und beobachte, ob «it» auf <i>cup</i> oder <i>pitcher</i> schaut. Der Regler multipliziert die Scores: gross wirkt wie ein fehlendes √d (fast alles auf ein Wort), klein verteilt die Aufmerksamkeit. Die Scores sind von Hand gesetzt, der Softmax wird berechnet; im echten Modell kommen sie aus q · k.</p>
    <div class="btnrow" id="taEnd" role="group" aria-label="Satzende"><button data-v="full" class="pri" aria-pressed="true">… until it was full</button><button data-v="empty" aria-pressed="false">… until it was empty</button></div>
    <div class="att-row" id="taRow"></div>
    <div class="ctl"><label for="taS">Scores ×</label><input type="range" id="taS" min="0.2" max="4" step="0.1" value="1"><output id="taSO"></output></div>
    <div class="nlp-bars" id="taBars" aria-live="polite"></div>
    <p class="hint" id="taMsg" aria-live="polite"></p>
  </div>
  <p><b>Multi-Head Attention:</b> Mehrere Attention-Köpfe (z. B. 12) rechnen parallel mit eigenen Matrizen. Ein Kopf lernt vielleicht Bezüge von Pronomen, ein anderer Verb und Objekt. Die Ergebnisse werden zusammengefügt. <b>Positional Encoding:</b> Attention allein kennt keine Reihenfolge («dog bites man» = «man bites dog»). Darum wird zu jedem Token-Embedding eine Position addiert.</p>
  <p>Ein <b>Transformer-Block</b> ist: Multi-Head Self-Attention, dann ein kleines Feed-Forward-Netz pro Token, jeweils mit Residual Connection und Layer Normalization. Ein Modell stapelt 6 bis über 100 solcher Blöcke. Weil alle Tokens gleichzeitig gerechnet werden (nicht nacheinander wie bei RNNs), lässt sich das Training gut auf GPUs verteilen. Der Preis: Attention wächst quadratisch mit der Textlänge.</p>
  <div class="merk"><b>Merksatz</b><p>Self-Attention: Query trifft Keys, Softmax gibt Gewichte, die gewichtete Summe der Values ist das neue Embedding. So verbindet jedes Wort sich direkt mit jedem anderen, egal wie weit entfernt.</p></div>

  <h3 id="trans-arch">4 · Encoder, Decoder, Encoder-Decoder</h3>
  <p>Der ursprüngliche Transformer für Übersetzungen hat zwei Teile. Der <b>Encoder</b> liest den ganzen Input und baut eine Darstellung davon. Der <b>Decoder</b> erzeugt daraus Token für Token den Output. Heute nutzt man oft nur einen Teil:</p>
  <div class="tablewrap"><table>
    <tr><th>Familie</th><th>Sieht</th><th>Training</th><th>Gut für</th><th>Beispiele</th></tr>
    <tr><td><b>Encoder-only</b></td><td>den ganzen Text, links und rechts</td><td>Masked Language Modeling: verdeckte Wörter erraten</td><td>Verstehen: Klassifikation, NER, Sentiment, semantische Suche, Retrieval</td><td>BERT, RoBERTa, DistilBERT</td></tr>
    <tr><td><b>Decoder-only</b></td><td>nur die Tokens davor (Causal Mask)</td><td>Next-Token Prediction: das nächste Token vorhersagen</td><td>Erzeugen: Chat, Fragen beantworten, Zusammenfassen, Code, Reasoning</td><td>GPT, Claude, Llama, Gemini, Mistral</td></tr>
    <tr><td><b>Encoder-Decoder</b></td><td>Encoder alles, Decoder das Bisherige plus den Encoder (Cross-Attention)</td><td>Text zu Text</td><td>Übersetzen, Zusammenfassen mit festem Input</td><td>T5, BART, Marian</td></tr>
  </table></div>
  <p>Beide Trainingsaufgaben brauchen <b>keine Labels</b>: Das Ziel steckt im Text selbst (self-supervised). Darum kann man mit dem halben Internet vortrainieren.</p>
  <pre><code>Masked LM (BERT):     "The cat sat on the [MASK] and fell asleep."  →  mat (0.41), sofa (0.22), …
Next Token (GPT):     "The coffee this morning is very"  →  hot (0.38), strong (0.26), …</code></pre>

  <h3 id="trans-llm">5 · Large Language Models</h3>
  <p>Ein <b>Large Language Model</b> (LLM) ist ein Decoder-Transformer mit Milliarden Parametern, vortrainiert auf Billionen Tokens. Vereinfacht: eine sehr gute Autovervollständigung, die gelernt hat, was als Nächstes plausibel folgt. Weil dafür Grammatik, Fakten und Zusammenhänge nötig sind, kann es viel mehr als Vervollständigen.</p>
  <ol>
    <li><b>Pretraining:</b> Next-Token Prediction auf riesigen Textmengen. Teuer (Millionen Franken, viel Energie), wird nur von wenigen Firmen gemacht. Ergebnis: ein <b>Foundation Model</b>.</li>
    <li><b>Instruction Tuning</b> (supervised Fine-Tuning): Beispiele aus Anweisung und guter Antwort, damit das Modell Aufgaben befolgt statt nur Text fortzusetzen.</li>
    <li><b>RLHF</b> (Reinforcement Learning from Human Feedback) oder verwandte Verfahren: Menschen vergleichen Antworten, ein Reward-Modell lernt ihre Vorlieben, das LLM wird darauf optimiert (hilfreich, ehrlich, harmlos).</li>
  </ol>
  <p><b>Text erzeugen:</b> Das Modell gibt für jedes Token im Vokabular einen Score (Logit) aus, der Softmax macht Wahrscheinlichkeiten daraus, und ein Token wird gezogen. <b>Temperature</b> und <b>Top-k</b> (bzw. Top-p) steuern, wie mutig gezogen wird.</p>
  <div class="demo" id="trSDemo">
    <div class="tag">Demo</div><h4>Temperature und Top-k: «The coffee this morning is very …»</h4>
    <p class="hint">Die Logits sind fest. Temperature nahe 0 nimmt fast immer das wahrscheinlichste Token (deterministisch, eintönig). Hohe Temperature macht seltene Tokens wahrscheinlicher (kreativ, aber auch Unsinn wie <i>blue</i>). Top-k streicht alles ausser den k besten Tokens.</p>
    <div class="ctl"><label for="trST">Temperature</label><input type="range" id="trST" min="0.1" max="2.5" step="0.1" value="1"><output id="trSTO"></output></div>
    <div class="ctl"><label for="trSK">Top-k</label><input type="range" id="trSK" min="0" max="8" step="1" value="0"><output id="trSKO"></output></div>
    <div class="nlp-bars" id="trSBars" aria-live="polite"></div>
    <div class="btnrow"><button type="button" class="pri" id="trSGo">10 Mal ziehen</button></div>
    <p class="nlp-gen" id="trSOut" aria-live="polite"></p>
  </div>
  <div class="falle"><b>Grenzen von LLMs</b><p><b>Halluzinationen:</b> Das Modell erzeugt plausiblen Text, nicht geprüfte Fakten, und erfindet darum manchmal Quellen, Zahlen oder Zitate. <b>Bias</b> aus den Trainingsdaten. <b>Wissensstand:</b> Was nach dem Training passiert ist, kennt es nicht, ausser man gibt es im Prompt mit (Retrieval Augmented Generation, Thema am 08.01.). <b>Kosten und Datenschutz:</b> API-Aufrufe kosten pro Token, und vertrauliche Daten gehören nicht ungeprüft zu einem fremden Anbieter.</p></div>

  <h3 id="trans-transfer">6 · Transfer Learning mit Transformern</h3>
  <p>Wie beim <a href="#cnn-transfer">CNN</a> ist das Wertvolle das vortrainierte Modell. Selten trainiert man einen Transformer selbst. Stattdessen wählt man die kleinste Stufe, die reicht:</p>
  <div class="tablewrap"><table>
    <tr><th>Stufe</th><th>Labels</th><th>Wie</th></tr>
    <tr><td><b>Zero-shot</b></td><td>keine</td><td>Fertige Pipeline (z. B. Sentiment) oder Zero-Shot-Klassifikation: Ein NLI-Modell prüft, ob «This text is about {label}» zum Text passt. Oder ein LLM mit Prompt.</td></tr>
    <tr><td><b>Embeddings + Kopf</b></td><td>einige hundert</td><td>Sentence Transformer als fester Feature-Extraktor, darauf logistische Regression. Schnell, auf der CPU möglich.</td></tr>
    <tr><td><b>Few-Shot: SetFit</b></td><td>8 bis 64 pro Klasse</td><td>Ein Sentence Transformer wird mit Satzpaaren contrastive nachtrainiert (gleiche Klasse → nah, verschiedene → fern), dann ein Klassifikationskopf. Erstaunlich gut mit sehr wenigen Labels, ohne Prompts.</td></tr>
    <tr><td><b>Fine-Tuning</b></td><td>tausende</td><td>Das ganze Modell (z. B. BERT) mit neuem Kopf und kleiner Learning Rate (etwa 2e-5) für 2 bis 4 Epochs weitertrainieren. Bei LLMs meist nur kleine Zusatzmatrizen (LoRA, Thema am 08.01.).</td></tr>
  </table></div>
  <pre><code>from setfit import SetFitModel, Trainer, TrainingArguments
model = SetFitModel.from_pretrained("sentence-transformers/paraphrase-mpnet-base-v2")
trainer = Trainer(model=model, args=TrainingArguments(num_epochs=1), train_dataset=train_ds)   # Spalten text, label
trainer.train()
model.predict(["The battery dies after one hour."])</code></pre>

  <h3 id="trans-hf">7 · Hugging Face in der Praxis</h3>
  <p>Der <b>Hugging Face Hub</b> hat über zwei Millionen Modelle. Die Library <code>transformers</code> lädt jedes davon mit wenigen Zeilen. Die einfachste Stufe ist die <code>pipeline</code>: Tokenizer, Modell und Nachbearbeitung in einem.</p>
  <pre><code>from transformers import pipeline
clf = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
clf("The plot was not bad at all.")          # [{'label': 'POSITIVE', 'score': 0.9...}]

ner = pipeline("ner", aggregation_strategy="simple")
ner("Elena works at HSLU in Lucerne.")        # PER, ORG, LOC

zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
zs("My card was charged twice.", candidate_labels=["billing", "delivery", "technical issue"])</code></pre>
  <p><b>Modell wählen:</b> nach Aufgabe (Filter «Text Classification», «Token Classification» …), Sprache (für Deutsch ein mehrsprachiges oder deutsches Modell), Grösse und Lizenz filtern. Die <b>Model Card</b> sagt, worauf das Modell trainiert wurde und wo es schwach ist. Dann zwei, drei Kandidaten auf den eigenen Validierungsdaten vergleichen, nicht nach Downloads oder Benchmark wählen. <b>Attention ansehen:</b> Mit <code>bertviz</code> lassen sich die Attention-Gewichte jedes Kopfes eines echten Modells anzeigen.</p>

  <h3 id="trans-best">8 · Best Practices</h3>
  <div class="grid2">
    <div class="sb"><h4>Bestmögliche Qualität</h4><ul>
      <li>TF-IDF-Baseline zuerst, damit man weiss, was der Transformer bringt</li>
      <li>Treppe: zero-shot → Embeddings + Kopf → SetFit → Fine-Tuning</li>
      <li>Mit LLMs: Prompt mit klarer Aufgabe, Kontext und Beispielen, systematisch auf festen Testfällen vergleichen</li>
      <li>Tokenizer und Vorverarbeitung des Modells übernehmen, maximale Länge beachten</li>
      <li>Auf eigenen Daten wählen, Model Card und Lizenz lesen</li>
    </ul></div>
    <div class="sb"><h4>Kosten und Risiken</h4><ul>
      <li>Kosten erst optimieren, wenn die Qualität stimmt</li>
      <li>Kleinere Modelle, Distillation (kleines Modell lernt vom grossen), Quantization (8 oder 4 Bit)</li>
      <li>Antworten auf Halluzinationen und Bias prüfen, Quellen verlangen</li>
      <li>Keine vertraulichen Daten ungeprüft an fremde APIs</li>
      <li>Seed, Modellversion und Prompt notieren: Ergebnisse sollen reproduzierbar sein</li>
    </ul></div>
  </div>
  <div class="merk"><b>Merksatz</b><p>Self-Attention gibt jedem Token Kontext. Encoder verstehen, Decoder erzeugen. In der Praxis ein vortrainiertes Modell nehmen und nur so weit anpassen, wie die Validation es verlangt.</p></div>
`,
    quiz: [
      { q: `Was fehlt TF-IDF und Word2Vec, das der Transformer löst?`, a: `Der <b>Kontext</b>: Jedes Wort hat einen festen Vektor (oder eine Zählung), egal in welchem Satz. Self-Attention gibt jedem Token einen Vektor, der vom ganzen Satz abhängt.`, k: [['Kontext', 'kontext', 'context'], ['Self-Attention', 'attention']], c: [`Der Kontext: derselbe Vektor in jedem Satz`, `Die Geschwindigkeit: beide sind zu langsam`, `Die Wortzählung`, `Ein Vokabular`] },
      { q: `Warum zerlegen Transformer Text in Subwords statt in ganze Wörter?`, a: `Ganze Wörter ergäben ein riesiges Vokabular und unbekannte Wörter (Namen, Tippfehler, neue Formen). Mit Subwords bleibt das Vokabular fest (30’000 bis 200’000), und jedes Wort lässt sich aus Teilen zusammensetzen.`, c: [`Festes Vokabular und keine unbekannten Wörter`, `Weil Buchstaben mehr Bedeutung tragen`, `Damit Stopwords wegfallen`, `Weil GPUs nur kurze Wörter rechnen können`] },
      { q: `Warum musst du den Tokenizer des Modells verwenden?`, a: `Das Modell hat gelernt, was jede Token-ID bedeutet. Ein anderer Tokenizer liefert andere IDs, und das Modell sieht Unsinn.`, c: [`Ein anderer Tokenizer liefert andere IDs`, `Sonst ist der Text zu lang`, `Weil der Tokenizer Stopwords entfernt`, `Das ist egal, alle Tokenizer sind gleich`] },
      { q: `Was ist der Unterschied zwischen einem statischen und einem kontextabhängigen Embedding?`, a: `Statisch (Word2Vec): ein Vektor pro Wort, immer derselbe. Kontextabhängig (BERT): ein Vektor pro Token, je nach Satz anders, z. B. für <i>bank</i> am Fluss und bei der Börse.`, c: [`Statisch: ein Vektor pro Wort; kontextabhängig: je nach Satz anders`, `Statisch ist grösser als kontextabhängig`, `Kontextabhängig heisst, die Vektoren sind von Hand gesetzt`, `Es gibt keinen Unterschied`] },
      { q: `Wofür nimmst du Sentence Transformers?`, a: `Um ganze Sätze als Vektoren darzustellen, so dass gleiche Bedeutung nah liegt: semantische Suche, Duplikate finden, Clustering, Retrieval für RAG, Features für einen einfachen Klassifikator.`, c: [`Semantische Suche, Ähnlichkeit, Clustering, Features`, `Bilder erzeugen`, `Text übersetzen`, `Stopwords entfernen`] },
      { q: `Was tun Query, Key und Value in der Self-Attention?`, a: `Die <b>Query</b> sagt, wonach ein Token sucht, der <b>Key</b>, was ein Token anbietet. q · k gibt den Score, ein Softmax die Gewichte. Das neue Embedding ist die gewichtete Summe der <b>Values</b>.`, k: [['Query sucht', 'query', 'such'], ['Key bietet an', 'key'], ['gewichtete Summe der Values', 'value', 'summe']], c: [`Query sucht, Key bietet an, gewichtete Summe der Values`, `Query, Key und Value sind drei Wörter im Satz`, `Key sucht, Query bietet an, Value ist der Loss`, `Sie sind drei Schichten eines CNN`] },
      { q: `Wie lautet die Formel der Scaled Dot-Product Attention, und wozu dient √d_k?`, a: `<code>softmax(Q · Kᵀ / √d_k) · V</code>. Die Division hält die Scores klein. Sonst würde der Softmax bei vielen Dimensionen fast nur 0 und 1 liefern, und die Gradienten würden verschwinden.`, c: [`<code>softmax(QKᵀ/√d_k)·V</code>; √d_k verhindert einen zu spitzen Softmax`, `<code>QKᵀ + V</code>; √d_k ist die Learning Rate`, `<code>softmax(V)·QK</code>; √d_k zählt die Köpfe`, `<code>Q·K·V</code>; √d_k ist die Batch Size`] },
      { q: `Warum braucht ein Transformer ein Positional Encoding?`, a: `Attention allein ignoriert die Reihenfolge: «dog bites man» und «man bites dog» ergäben dasselbe. Die addierte Position bringt die Reihenfolge zurück.`, c: [`Attention allein kennt keine Reihenfolge`, `Damit der Text kürzer wird`, `Um Stopwords zu markieren`, `Damit das Modell schneller rechnet`] },
      { q: `Was bringt Multi-Head Attention?`, a: `Mehrere Köpfe rechnen parallel mit eigenen Matrizen und können verschiedene Arten von Bezügen lernen (z. B. Pronomen, Verb–Objekt). Die Ergebnisse werden zusammengefügt.`, c: [`Verschiedene Köpfe lernen verschiedene Bezüge`, `Mehr Köpfe heisst weniger Parameter`, `Jeder Kopf liest einen anderen Satz`, `Es macht das Modell deterministisch`] },
      { q: `Was ist der Nachteil von Attention bei langen Texten?`, a: `Jedes Token schaut auf jedes andere: Rechenzeit und Speicher wachsen quadratisch mit der Textlänge. Darum gibt es eine maximale Context Length.`, c: [`Aufwand wächst quadratisch mit der Länge`, `Attention vergisst den Anfang des Textes`, `Es braucht für lange Texte Labels`, `Es gibt keinen Nachteil`] },
      { q: `Encoder-only, Decoder-only, Encoder-Decoder: Wofür ist welche Familie gut?`, a: `<b>Encoder</b> (BERT): Verstehen, also Klassifikation, NER, Suche. <b>Decoder</b> (GPT, Claude, Llama): Erzeugen, also Chat, Antworten, Code. <b>Encoder-Decoder</b> (T5, BART): Text zu Text wie Übersetzen und Zusammenfassen.`, k: [['Encoder verstehen', 'versteh', 'klassifikation'], ['Decoder erzeugen', 'erzeug', 'generier'], ['Encoder-Decoder übersetzen', 'uebersetz', 'zusammenfass']], c: [`Encoder verstehen, Decoder erzeugen, Encoder-Decoder übersetzen`, `Encoder erzeugen, Decoder verstehen`, `Alle drei können nur klassifizieren`, `Encoder für Bilder, Decoder für Text, Encoder-Decoder für Audio`] },
      { q: `Mit welcher Aufgabe werden BERT und GPT vortrainiert, und warum brauchen sie keine Labels?`, a: `BERT: Masked Language Modeling (verdeckte Wörter erraten). GPT: Next-Token Prediction. Das Ziel steckt im Text selbst (self-supervised), darum reicht beliebig viel ungelabelter Text.`, c: [`BERT: Masked LM, GPT: Next Token; das Ziel steckt im Text`, `Beide mit Sentiment-Labels`, `BERT: Next Token, GPT: Masked LM; mit Labels von Menschen`, `Beide mit Bildbeschreibungen`] },
      { q: `Welche drei Stufen durchläuft ein Chat-LLM?`, a: `<b>Pretraining</b> (Next-Token auf riesigen Textmengen, Foundation Model), <b>Instruction Tuning</b> (Beispiele aus Anweisung und Antwort) und <b>RLHF</b> (Menschen vergleichen Antworten, ein Reward-Modell steuert das Training).`, c: [`Pretraining, Instruction Tuning, RLHF`, `Tokenization, Stemming, Lemmatization`, `Train, Validation, Test`, `Encoder, Decoder, Cross-Attention`] },
      { q: `Was passiert bei Temperature nahe 0 und bei hoher Temperature?`, a: `Nahe 0: fast immer das wahrscheinlichste Token (deterministisch, eintönig). Hoch: flachere Verteilung, seltene Tokens werden wahrscheinlicher (kreativer, mehr Unsinn).`, c: [`Nahe 0 deterministisch, hoch vielfältiger und wirrer`, `Nahe 0 kreativ, hoch deterministisch`, `Temperature ändert nur die Textlänge`, `Temperature ändert die Gewichte des Modells`] },
      { q: `Was ist eine Halluzination, und warum passiert sie?`, a: `Das LLM erfindet plausible, aber falsche Fakten, Quellen oder Zahlen. Es ist trainiert, wahrscheinlichen Text zu erzeugen, nicht geprüfte Fakten.`, c: [`Erfundene, plausible Fakten, weil das Modell wahrscheinlichen Text erzeugt`, `Ein Fehler im Tokenizer`, `Wenn die Temperature 0 ist`, `Wenn das Modell zu wenige Parameter hat, nie bei grossen Modellen`] },
      { q: `Du hast 20 gelabelte Beispiele pro Klasse. Welche Stufe probierst du?`, a: `Zero-shot als Vergleich, dann <b>SetFit</b>: Ein Sentence Transformer wird contrastive mit Satzpaaren nachtrainiert, dann ein Klassifikationskopf. Für volles Fine-Tuning sind 20 Beispiele zu wenig.`, c: [`SetFit (nach einem Zero-shot-Vergleich)`, `Einen Transformer von Grund auf trainieren`, `Das ganze BERT 50 Epochs fine-tunen`, `Ein Bigram-Modell`] },
      { q: `Wie funktioniert Zero-Shot-Klassifikation mit einem NLI-Modell?`, a: `Für jedes Label wird eine Hypothese gebildet («This text is about billing.»). Das Modell prüft, wie gut sie aus dem Text folgt. Das Label mit dem höchsten Score gewinnt, ganz ohne Training.`, c: [`Pro Label eine Hypothese, das Modell prüft, ob sie aus dem Text folgt`, `Das Modell rät zufällig`, `Es braucht pro Label ein Trainingsbeispiel`, `Es zählt Wörter wie TF-IDF`] },
      { q: `Wie senkst du die Kosten eines Transformer-Systems, und wann?`, a: `Erst wenn die Qualität stimmt: kleineres Modell, Distillation (kleines Modell lernt vom grossen), Quantization (8 oder 4 Bit), Batching. Latenz und Kosten messen.`, c: [`Nach Erreichen der Qualität: kleiner, Distillation, Quantization`, `Ganz am Anfang, das kleinste Modell ungeprüft`, `Mit höherer Temperature`, `Mit längeren Prompts`] },
    ],
    init() {
      LernApp.demos.trans();
    },
  });
})();

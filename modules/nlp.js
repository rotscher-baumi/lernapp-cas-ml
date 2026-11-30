/* Module: Text & NLP (module 4, Fri 04.12.): preprocessing, bag of words, TF-IDF, similarity, word embeddings,
   sentiment, a first language model and a text classification project. Continued in trans.js (transformers).
   Content lives in the html field; the demos live in assets/demos-nlp.js. */
(function () {
  LernApp.register({
    id: 'nlp',
    order: 94.6,
    nav: `Text & NLP`,
    title: `Text & NLP: Text in Zahlen verwandeln`,
    kicker: `Modul 4 · Natural Language Processing · Fr 04.12.`,
    summary: `Tokenization, Stopwords, Stemming und Lemmatization, Bag of Words und TF-IDF, Levenshtein und Kosinus-Ähnlichkeit, Word2Vec, Sentiment, Sprachmodell als Next-Word-Vorhersage, Textklassifikation in der Praxis`,
    html: `  <p>Bisher bestanden die Daten aus Tabellen oder Pixeln, also schon aus Zahlen. Text ist anders: Ein Satz ist eine Folge von Zeichen mit unterschiedlicher Länge, und dieselbe Aussage lässt sich auf viele Arten schreiben. <b>Natural Language Processing</b> (NLP) ist alles, was Rechner mit menschlicher Sprache tun: Text verstehen (klassifizieren, Namen finden, Stimmung erkennen) und Text erzeugen (übersetzen, zusammenfassen, Chatbots). Dieses Kapitel zeigt die klassischen Bausteine: wie aus Text Zahlen werden, wie man Ähnlichkeit misst und was Word Embeddings sind. Das Kapitel <a href="#trans">Transformer</a> baut darauf auf.</p>
  <p class="note">Die Beispiele sind englisch, weil die üblichen Libraries (NLTK, TextBlob, spaCy) und die meisten vortrainierten Modelle für Englisch am besten sind. Die Demos rechnen im Browser.</p>

  <h3 id="nlp-ablauf">Der ganze Ablauf auf einen Blick</h3>
  <p>Ein klassisches Textprojekt folgt demselben Muster wie bei Tabellen. Neu sind Schritt 3 (Preprocessing) und Schritt 4 (Text als Zahlen).</p>
  <p class="hint">Klicke auf einen Schritt in der Grafik: Darunter klappt die Erklärung auf, mit Links zu den passenden Stellen im Kapitel.</p>
  <figure class="fig ab-fig" id="nlpFlowFig">
    <div class="ab-scroll">
    <svg viewBox="0 0 680 650" role="img" aria-label="Ablauf eines Textprojekts: Aufgabe und Texte festlegen, aufteilen, Preprocessing, Text in Zahlen umwandeln, Modell trainieren, Validation prüfen, Fehler ansehen, mit einem Transformer vergleichen und zum Schluss einmal testen">
      ${LernApp.nnFlow({
        id: 'nlp',
        aria: 'Schritt %: Erklärung aufklappen',
        steps: [
          ['Aufgabe und Texte', 'Label pro Text, pro Wort, neuer Text'],
          ['Aufteilen', 'Train, Validation, Test, stratifiziert'],
          ['Preprocessing', 'Tokens, lowercase, Stopwords'],
          ['Text als Zahlen', 'BoW, TF-IDF, Embeddings'],
          ['Modell trainieren', 'LogReg, Naive Bayes, SVM'],
          ['Validation prüfen', 'F1, Confusion Matrix, Baseline'],
          ['Fehler ansehen', 'falsche Texte, wichtige Wörter'],
          ['Mit Transformer vergleichen', 'Embeddings, SetFit, Fine-Tuning'],
          ['Einmal testen', 'Testset, auch neue Quellen'],
        ],
        loopA: ['Fehleranalyse:', 'Features verbessern'],
        loopB: ['Tuning:', 'Preprocessing,', 'Modell'],
      })}
    </svg>
    </div>
    <div class="ab-detail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Schliessen">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>Die Schritte 4 bis 7 (innere Schleife) wiederholst du, bis die Fehler keine neuen Ideen mehr liefern. Die äussere Schleife ist das Tuning auf der Validation. Das Testset (orange) wird nicht zum Wählen benutzt.</figcaption>
  </figure>

  <h3 id="nlp-aufgaben">1 · Was NLP macht: drei Familien von Aufgaben</h3>
  <div class="tablewrap"><table>
    <tr><th>Familie</th><th>Input → Output</th><th>Beispiele</th></tr>
    <tr><td><b>Klassifikation</b></td><td>Text → ein Label</td><td>Sentiment (positiv, negativ), Spam, Fake News, Thema, Sprache, Absicht (Intent)</td></tr>
    <tr><td><b>Token-Level</b></td><td>Text → ein Label pro Wort</td><td>Part-of-Speech Tagging (Nomen, Verb …), Named Entity Recognition (Person, Ort, Firma, Datum)</td></tr>
    <tr><td><b>Generierung</b></td><td>Text → neuer Text</td><td>Übersetzung, Zusammenfassung, Question Answering, Chatbots</td></tr>
  </table></div>
  <p>Die meisten Textprobleme in der Praxis sind Klassifikation. Damit gilt alles aus dem Kapitel <a href="#klass">Klassifikation</a>: Train/Test-Split, Precision, Recall, F1, Threshold. Neu ist nur, wie aus dem Text die Features werden. Dafür braucht man <b>Daten</b>: einen Korpus, also eine Sammlung von Texten mit Metadaten (Quelle, Datum, Autor) und, für supervised Learning, Labels. Gute gelabelte Textdaten sind oft der Engpass.</p>
  <div class="merk"><b>Merksatz</b><p>NLP = Features aus Text + bekanntes Machine Learning. Klassifikation (ein Label pro Text), Token-Level (ein Label pro Wort) und Generierung (neuer Text) sind die drei Grundaufgaben.</p></div>

  <h3 id="nlp-prep">2 · Preprocessing: vom Text zu Tokens</h3>
  <p>Fast jede Textverarbeitung beginnt mit denselben Schritten:</p>
  <ol>
    <li><b>Sentence Splitting:</b> Text in Sätze teilen. Fragezeichen und Ausrufezeichen sind zuverlässig, der Punkt nicht (<i>Dr.</i>, <i>z. B.</i>, <i>3.5</i>).</li>
    <li><b>Tokenization:</b> Text in Tokens zerlegen (Wörter, Zahlen, Satzzeichen). Schwieriger als gedacht: <i>don’t</i>, E-Mail-Adressen, URLs, Hashtags, zusammengesetzte deutsche Wörter.</li>
    <li><b>Normalisierung:</b> alles klein schreiben (Lowercasing), Akzente vereinheitlichen, Satzzeichen entfernen.</li>
    <li><b>Stopwords entfernen:</b> sehr häufige Wörter ohne viel Inhalt (<i>the, is, and</i>). Vorsicht bei Sentiment: <i>not</i> ist oft ein Stopword, dreht aber die Bedeutung um.</li>
    <li><b>Stemming oder Lemmatization:</b> Wortformen zusammenführen, damit <i>book</i> und <i>books</i> dasselbe Feature werden.</li>
  </ol>
  <div class="grid2">
    <div class="sb"><h4>Stemming</h4><p>Regeln schneiden die Endung ab: <i>studies → studi</i>, <i>running → run</i>. Schnell, aber der Stamm ist nicht immer ein echtes Wort, und unregelmässige Formen (<i>was, better</i>) bleiben, wie sie sind. Bekannt: Porter-Stemmer in NLTK.</p></div>
    <div class="sb"><h4>Lemmatization</h4><p>Ein Wörterbuch liefert die Grundform (das Lemma): <i>studies → study</i>, <i>was → be</i>, <i>better → good</i>. Genauer, aber langsamer. Sie braucht oft die Wortart (<b>POS Tag</b>): <i>leaves</i> als Nomen wird zu <i>leaf</i>, als Verb zu <i>leave</i>.</p></div>
  </div>
  <p><b>Tokens und Types:</b> Tokens sind die Wörter, wie sie im Text stehen. Types sind die verschiedenen Grundformen. «I tried to leave before they left» hat 7 Tokens, aber nur 6 Types, weil <i>left</i> und <i>leave</i> dasselbe Lemma haben.</p>
  <div class="demo" id="nlpPDemo">
    <div class="tag">Demo</div><h4>Preprocessing Schritt für Schritt</h4>
    <p class="hint">Tippe einen englischen Satz und schalte die Schritte ein und aus. Die Tabelle vergleicht Stem und Lemma.</p>
    <textarea id="nlpPIn" rows="2" aria-label="Eingabetext">The children were running to the cinema, but they didn't see the best movies. I tried to leave before they left.</textarea>
    <div class="btnrow">
      <label><input type="checkbox" id="nlpPPunct" checked> Satzzeichen weg</label>
      <label><input type="checkbox" id="nlpPLower" checked> Lowercasing</label>
      <label><input type="checkbox" id="nlpPStop" checked> Stopwords weg</label>
    </div>
    <div class="btnrow" id="nlpPNorm" role="group" aria-label="Wortformen zusammenführen"><button data-v="none" aria-pressed="false">Keine</button><button data-v="stem" aria-pressed="false">Stemming</button><button data-v="lemma" class="pri" aria-pressed="true">Lemmatization</button></div>
    <p class="note">Tokens roh</p><div class="nlp-toks" id="nlpPRaw"></div>
    <p class="note">Nach dem Preprocessing</p><div class="nlp-toks" id="nlpPOut"></div>
    <p class="hint" id="nlpPMsg" aria-live="polite"></p>
    <div class="tablewrap"><table class="nlp-small" id="nlpPCmp"></table></div>
  </div>
  <p>Die Demo nutzt bewusst einfache Regeln und ein kleines Wörterbuch. In Python übernehmen das <code>nltk</code> (<code>word_tokenize</code>, <code>PorterStemmer</code>, <code>WordNetLemmatizer</code>), <code>TextBlob</code> oder <code>spaCy</code>. spaCy liefert in einem Durchlauf Tokens, Lemmas, POS Tags und Named Entities.</p>
  <pre><code>import spacy
nlp = spacy.load("en_core_web_sm")
doc = nlp("Apple opened a store in Zurich on Monday.")
[(t.text, t.lemma_, t.pos_) for t in doc]
[(e.text, e.label_) for e in doc.ents]   # [('Apple', 'ORG'), ('Zurich', 'GPE'), ('Monday', 'DATE')]</code></pre>
  <div class="falle"><b>Falle</b><p>Mehr Preprocessing ist nicht immer besser. Für Bag of Words und TF-IDF hilft es, weil es das Vokabular verkleinert. Transformer bringen ihren eigenen Tokenizer mit und brauchen den Rohtext: Stopwords und Satzzeichen tragen dort Information.</p></div>

  <h3 id="nlp-vektor">3 · Text als Zahlen: Bag of Words und TF-IDF</h3>
  <p><b>One-hot:</b> Jedes Wort des Vokabulars bekommt eine eigene Position in einem Vektor. Ein Wort ist ein Vektor mit einer einzigen 1. <b>Bag of Words</b> (BoW) zählt für jeden Text, wie oft jedes Wort vorkommt: Jede Zeile ist ein Text, jede Spalte ein Wort. Die Reihenfolge geht verloren, darum «Sack voller Wörter».</p>
  <p><b>n-Grams</b> holen etwas Reihenfolge zurück: Mit Bigrams wird auch <i>not good</i> zum Feature. Das Vokabular wächst dabei stark.</p>
  <p><b>TF-IDF</b> gewichtet die Zählung: Ein Wort ist wichtig für einen Text, wenn es dort oft vorkommt (Term Frequency, TF), aber in wenigen anderen Texten (Inverse Document Frequency, IDF).</p>
  <pre><code>tfidf(w, d) = tf(w, d) · idf(w)
idf(w) = ln( (1 + N) / (1 + df(w)) ) + 1    # scikit-learn-Standard; N = Zahl der Texte, df = Texte mit w</code></pre>
  <p>Ein Wort, das in jedem Text steht (<i>the</i>), bekommt das kleinste IDF. Ein Fachwort, das nur in einem Text vorkommt, das grösste. scikit-learn normiert danach jede Zeile auf Länge 1.</p>
  <div class="demo" id="nvDemo">
    <div class="tag">Demo</div><h4>Bag of Words und TF-IDF von vier Texten</h4>
    <p class="hint">Ändere die Texte. Klicke auf D1 bis D4: Darunter steht die Kosinus-Ähnlichkeit zu den anderen Texten. Vergleiche, wie <i>the</i> bei TF-IDF an Gewicht verliert.</p>
    <div class="nlp-docs">
      <input id="nvD0" value="the cat sat on the mat" aria-label="Text D1">
      <input id="nvD1" value="the dog sat on the log" aria-label="Text D2">
      <input id="nvD2" value="the cat chased the dog" aria-label="Text D3">
      <input id="nvD3" value="stock prices fell on monday" aria-label="Text D4">
    </div>
    <div class="btnrow"><span id="nvMode" role="group" aria-label="Darstellung" class="btnrow" style="margin:0"><button data-v="bow" class="pri" aria-pressed="true">Bag of Words</button><button data-v="tfidf" aria-pressed="false">TF-IDF</button></span><label><input type="checkbox" id="nvStop"> Stopwords weg</label></div>
    <div class="tablewrap"><table class="nlp-small nlp-mat" id="nvTab"></table></div>
    <p class="hint" id="nvMsg" aria-live="polite"></p>
  </div>
  <pre><code>from sklearn.feature_extraction.text import TfidfVectorizer
vec = TfidfVectorizer(lowercase=True, stop_words="english", ngram_range=(1, 2), min_df=2)
X_train = vec.fit_transform(texts_train)   # Vokabular und IDF nur aus Train
X_test = vec.transform(texts_test)</code></pre>
  <p><b>Grenzen:</b> Die Vektoren sind riesig (zehntausende Spalten) und fast überall null (sparse). Die Reihenfolge fehlt. Und es gibt keine Bedeutung: <i>film</i> und <i>movie</i> sind zwei Spalten ohne Bezug, ihre Ähnlichkeit ist null. Genau das lösen Embeddings.</p>
  <div class="merk"><b>Merksatz</b><p>Bag of Words zählt, TF-IDF gewichtet seltene, typische Wörter hoch und häufige Allerweltswörter tief. Beides ist schnell und erklärbar, kennt aber weder Reihenfolge noch Bedeutung.</p></div>

  <h3 id="nlp-sim">4 · Ähnlichkeit: Schreibweise oder Bedeutung</h3>
  <p><b>Syntaktisch</b> vergleicht man Zeichen. Die <b>Levenshtein-Distanz</b> (Edit Distance) zählt die kleinste Zahl von Einfügungen, Löschungen und Ersetzungen, die ein Wort in das andere verwandelt. Gut für Tippfehler, Rechtschreibprüfung und unscharfe Suche. Für Bedeutung taugt sie nicht: <i>Fahrrad</i> und <i>Velo</i> sind maximal verschieden.</p>
  <div class="demo" id="nlDemo">
    <div class="tag">Demo</div><h4>Levenshtein-Tabelle</h4>
    <p class="hint">Die Zelle unten rechts ist die Distanz. Manche Folien zählen Ersetzen mit 2 (wie Löschen plus Einfügen); probiere beides.</p>
    <div class="nlp-docs"><input id="nlA" value="kitten" aria-label="Wort A" maxlength="14"><input id="nlB" value="sitting" aria-label="Wort B" maxlength="14"></div>
    <label><input type="checkbox" id="nlSub"> Ersetzen kostet 2</label>
    <div class="tablewrap"><table class="nlp-small nlp-lev" id="nlTab"></table></div>
    <p class="hint" id="nlMsg" aria-live="polite"></p>
  </div>
  <p><b>Semantisch</b> vergleicht man Vektoren. Die <b>Kosinus-Ähnlichkeit</b> misst den Winkel zwischen zwei Vektoren: 1 heisst gleiche Richtung, 0 heisst nichts gemeinsam. Sie hängt nicht von der Länge ab, darum stört ein langer Text nicht.</p>
  <pre><code>cos(a, b) = a · b / (‖a‖ · ‖b‖)</code></pre>
  <p>Mit TF-IDF-Vektoren sind zwei Texte ähnlich, wenn sie dieselben typischen Wörter teilen. Mit Embeddings sind sie ähnlich, wenn sie dasselbe meinen, auch mit anderen Wörtern. Für einen ganzen Satz nimmt man im einfachsten Fall den Mittelwert der Wortvektoren.</p>

  <h3 id="nlp-emb">5 · Word Embeddings: Wörter mit Bedeutung</h3>
  <p>Ein <b>Word Embedding</b> ist ein dichter Vektor mit etwa 50 bis 300 Zahlen pro Wort, gelernt aus sehr viel Text. Die Idee dahinter: Ein Wort ist geprägt durch die Wörter in seiner Umgebung. «She keeps a ___ as a pet»: <i>parrot</i> und <i>hamster</i> passen in dieselben Lücken, darum liegen ihre Vektoren nahe beieinander.</p>
  <div class="grid2">
    <div class="sb"><h4>Word2Vec</h4><p>Ein kleines Netz mit einer Hidden Layer lernt eine Hilfsaufgabe, die Gewichte sind danach die Embeddings. <b>CBOW</b> sagt das mittlere Wort aus den Nachbarn voraus (schneller). <b>Skip-Gram</b> sagt die Nachbarn aus dem Wort voraus (besser für seltene Wörter).</p></div>
    <div class="sb"><h4>GloVe und FastText</h4><p><b>GloVe</b> lernt aus der Tabelle, wie oft Wörter gemeinsam vorkommen. <b>FastText</b> zerlegt Wörter in Zeichen-n-Grams; ein Wort ist die Summe seiner Teile. Darum bekommt auch ein unbekanntes oder falsch geschriebenes Wort einen Vektor (kein Out-of-Vocabulary-Problem).</p></div>
  </div>
  <p>Richtungen im Raum tragen Bedeutung. Darum funktioniert Vektorrechnung: <code>king − man + woman ≈ queen</code>, <code>paris − france + poland ≈ warsaw</code>.</p>
  <div class="demo" id="neDemo">
    <div class="tag">Demo</div><h4>Analogien rechnen</h4>
    <p class="hint">Wähle <code>A − B + C</code>. Der gestrichelte Pfeil ist B → A, derselbe Pfeil ab C zeigt auf das Ergebnis (Kreis). Grün ist das nächste Wort. Die zwei Achsen sind von Hand gesetzt, damit man das Prinzip sieht; echte Embeddings haben hunderte gelernte Dimensionen ohne Namen.</p>
    <div class="btnrow" id="neSet" role="group" aria-label="Wortgruppe"><button data-v="royal" class="pri" aria-pressed="true">king, queen …</button><button data-v="city" aria-pressed="false">Hauptstädte</button></div>
    <div class="btnrow"><label>A <select id="neA"></select></label><label>− B <select id="neB"></select></label><label>+ C <select id="neC"></select></label></div>
    <svg class="plot" id="neSvg" viewBox="0 0 420 300" style="max-width:520px" role="img" aria-label="Zweidimensionaler Embedding-Raum mit Wörtern und dem Ergebnis der Vektorrechnung"></svg>
    <p class="hint" id="neMsg" aria-live="polite"></p>
  </div>
  <pre><code>from gensim.models import Word2Vec
sentences = [["the", "cat", "sat"], ["the", "dog", "barked"], ...]   # tokenisierte Sätze
w2v = Word2Vec(sentences, vector_size=100, window=5, min_count=2, sg=1, seed=42)   # sg=1: Skip-Gram
w2v.wv.most_similar("movie")
w2v.wv.most_similar(positive=["king", "woman"], negative=["man"])</code></pre>
  <div class="falle"><b>Falle: Bias</b><p>Embeddings lernen auch die Vorurteile im Text. Bekannt ist <code>programmer − man + woman ≈ homemaker</code>. Wer Embeddings einsetzt (Bewerbungen, Kredite), muss solche Verzerrungen prüfen.</p></div>
  <p><b>Selbst trainieren oder vortrainiert?</b> Vortrainierte Embeddings (Word2Vec auf Google News, GloVe, FastText für 157 Sprachen) nehmen, ausser es gibt Milliarden Wörter eigenen Text. Bei kleinem Trainingsset die Embeddings nicht nachtrainieren; bei grossem oder sehr fachspezifischem Text (Medizin, Recht) hilft Fine-Tuning. Am besten beides vergleichen.</p>
  <p><b>Grenze:</b> Jedes Wort hat genau einen Vektor. <i>bank</i> (Sitzbank) und <i>bank</i> (Geldinstitut) teilen ihn. Kontextabhängige Embeddings, bei denen derselbe Vektor je nach Satz anders ausfällt, bringt erst der <a href="#trans-emb">Transformer</a>.</p>
  <div class="merk"><b>Merksatz</b><p>Word Embeddings sind dichte Vektoren, gelernt aus dem Kontext: Wörter in ähnlichen Umgebungen liegen nahe beieinander. Die Ähnlichkeit misst man mit dem Kosinus.</p></div>

  <h3 id="nlp-sent">6 · Sentiment Analysis</h3>
  <p>Sentiment Analysis bestimmt die Stimmung eines Textes: binär (positiv, negativ), feiner (sehr negativ bis sehr positiv) oder als Emotion (Freude, Ärger, Trauer). Zwei Wege:</p>
  <ul>
    <li><b>Lexikonbasiert:</b> Jedes Wort hat einen festen Wert, der Text bekommt einen Durchschnitt. TextBlob liefert <code>polarity</code> von −1 bis 1 und <code>subjectivity</code> von 0 bis 1. Kein Training nötig, aber Ironie, Verneinung über mehrere Wörter und Fachsprache gehen schief. Gut als <b>Baseline</b>.</li>
    <li><b>Gelernt:</b> Ein Klassifikator auf gelabelten Texten, z. B. TF-IDF plus logistische Regression auf Filmkritiken, oder ein vortrainierter Transformer. Genauer, aber man braucht Labels aus der passenden Domäne: Ein Modell für Filmkritiken versteht Produktbewertungen nur teilweise.</li>
  </ul>
  <pre><code>from textblob import TextBlob
TextBlob("The plot was not bad at all.").sentiment   # polarity, subjectivity</code></pre>

  <h3 id="nlp-lm">7 · Ein Sprachmodell sagt das nächste Wort voraus</h3>
  <p>Ein <b>Language Model</b> berechnet, wie wahrscheinlich das nächste Wort ist, gegeben die Wörter davor. Text erzeugt es Wort für Wort: Wahrscheinlichkeiten berechnen, ein Wort ziehen, anhängen, wiederholen. Das einfachste solche Modell zählt nur, welches Wort auf welches folgt (<b>Bigram-Modell</b>, eine Markov-Kette). ChatGPT und Claude tun im Kern dasselbe, nur mit einem riesigen Transformer, der den ganzen bisherigen Text berücksichtigt.</p>
  <div class="demo" id="ngDemo">
    <div class="tag">Demo</div><h4>Bigram-Sprachmodell</h4>
    <p class="hint">Das Modell zählt im Text unten, welches Wort auf welches folgt. Die Balken sind die Wahrscheinlichkeiten für das nächste Wort nach «<b id="ngCur"></b>». Die Temperature macht die Verteilung spitzer (klein) oder flacher (gross). Ändere den Text und sieh, wie sich das Modell ändert.</p>
    <textarea id="ngIn" rows="3" aria-label="Trainingstext">the cat sat on the mat. the dog sat on the rug. the cat chased the dog. the dog chased the ball. the cat likes the sun. the dog likes the ball. a bird sat on the roof. the bird likes the sun.</textarea>
    <div class="ctl"><label for="ngT">Temperature</label><input type="range" id="ngT" min="0.2" max="3" step="0.1" value="1"><output id="ngTO"></output></div>
    <div id="ngProbs" class="nlp-bars" aria-live="polite"></div>
    <div class="btnrow"><button type="button" class="pri" id="ngStep">Nächstes Wort</button><button type="button" id="ngMany">12 Wörter</button><button type="button" id="ngReset">Neu anfangen</button></div>
    <p class="nlp-gen" id="ngOut" aria-live="polite"></p>
  </div>
  <p>Das Bigram-Modell erzeugt lokal plausible, aber insgesamt sinnlose Sätze, weil es nur ein Wort zurückschaut. Längere n-Grams helfen wenig: Die meisten langen Wortfolgen kommen im Text nie vor. Das Problem löst erst ein Netz, das den ganzen Kontext gewichtet: die <a href="#trans-attention">Attention</a> im Transformer.</p>

  <h3 id="nlp-praxis">8 · Praxis: Texte klassifizieren</h3>
  <p>Ein typisches Projekt: Echte und gefälschte Nachrichtenartikel unterscheiden, Filmkritiken nach Sentiment sortieren oder Support-Anfragen einem Team zuweisen. Das Vorgehen:</p>
  <ol>
    <li><b>Daten ansehen:</b> Zahl der Texte pro Klasse, Länge, Sprache, Duplikate. Statistische Features (Zahl der Wörter und Sätze, mittlere Wortlänge) zeigen oft schon Unterschiede.</li>
    <li><b>Aufteilen</b> in Train, Validation und Test, stratifiziert. Zusammengehörige Texte (das Original und seine Fälschung, alle Texte eines Autors) in denselben Teil, sonst misst man Auswendiglernen.</li>
    <li><b>Baseline:</b> häufigste Klasse und eine einfache Regel oder Lexikon-Sentiment.</li>
    <li><b>TF-IDF plus logistische Regression</b> in einer <code>Pipeline</code>: schnell, stark, erklärbar.</li>
    <li><b>Bewerten</b> mit F1, Precision, Recall und Confusion Matrix auf der Validation; Hyperparameter (n-Grams, <code>min_df</code>, <code>C</code>) mit Cross-Validation wählen.</li>
    <li><b>Fehler und Feature Importance ansehen:</b> Welche Wörter haben die grössten Koeffizienten? Lernt das Modell Inhalt oder eine Abkürzung (der Name einer Zeitung, ein typisches Datum, «(CNN)» am Anfang)?</li>
    <li>Erst dann <b>Embeddings oder ein vortrainierter Transformer</b>, und nur behalten, wenn es auf der Validation klar besser ist.</li>
  </ol>
  <pre><code>from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score

X_tr, X_te, y_tr, y_te = train_test_split(texts, labels, test_size=0.2, stratify=labels, random_state=42)
pipe = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2), LogisticRegression(max_iter=1000))
print(cross_val_score(pipe, X_tr, y_tr, cv=5, scoring="f1").mean())
pipe.fit(X_tr, y_tr)
vec, clf = pipe[0], pipe[-1]
top = clf.coef_[0].argsort()[-15:]               # Wörter, die am stärksten für Klasse 1 sprechen
print(vec.get_feature_names_out()[top])</code></pre>
  <div class="falle"><b>Falle: Shortcut Learning</b><p>Wenn alle gefälschten Texte vom selben Generator stammen, erkennt das Modell vielleicht nur dessen Stil (Länge, bestimmte Formulierungen), nicht falsche Fakten. 99 % auf dem Testset heissen dann wenig. Immer prüfen, worauf das Modell schaut, und mit Texten aus einer anderen Quelle testen.</p></div>

  <h3 id="nlp-best">9 · Best Practices</h3>
  <div class="grid2">
    <div class="sb"><h4>Do</h4><ul>
      <li>Zuerst TF-IDF plus logistische Regression als starke Baseline</li>
      <li>Vectorizer in die <code>Pipeline</code>, nur auf Train fitten</li>
      <li>Stratifiziert splitten, zusammengehörige Texte zusammenhalten</li>
      <li>F1 und Confusion Matrix statt nur Accuracy</li>
      <li>Fehlklassifizierte Texte lesen und die wichtigsten Wörter ansehen</li>
      <li>Vortrainierte Embeddings vor eigenen, ausser bei sehr viel eigenem Text</li>
    </ul></div>
    <div class="sb"><h4>Don’t</h4><ul>
      <li>Vocabulary oder IDF auf allen Daten berechnen (Data Leakage)</li>
      <li>Bei Sentiment blind Stopwords entfernen (<i>not</i>, <i>no</i>)</li>
      <li>Für Transformer den Text vorher stemmen oder klein schreiben</li>
      <li>Hohe Accuracy glauben, ohne Shortcuts auszuschliessen</li>
      <li>Ein Modell aus einer Domäne ungeprüft in einer anderen einsetzen</li>
      <li>Embeddings mit Bias ungeprüft für Entscheidungen über Menschen nutzen</li>
    </ul></div>
  </div>
  <div class="merk"><b>Merksatz</b><p>Text → Tokens → Zahlen → bekanntes ML. Klein und erklärbar anfangen (TF-IDF + LogReg), Fehler lesen, Shortcuts ausschliessen, erst dann zu Embeddings und Transformern greifen.</p></div>
`,
    quiz: [
      { q: `Welche drei Familien von NLP-Aufgaben gibt es?`, a: `<b>Klassifikation</b> (ein Label pro Text, z. B. Sentiment), <b>Token-Level</b> (ein Label pro Wort, z. B. NER, POS Tagging) und <b>Generierung</b> (neuer Text, z. B. Übersetzung, Zusammenfassung).`, k: [['Klassifikation', 'klassifikation', 'classification'], ['Token-Level', 'token'], ['Generierung', 'generierung', 'generation']], c: [`Klassifikation, Token-Level, Generierung`, `Regression, Clustering, Generierung`, `Tokenization, Stemming, Lemmatization`, `Encoder, Decoder, Attention`] },
      { q: `Was ist der Unterschied zwischen Stemming und Lemmatization?`, a: `<b>Stemming</b> schneidet mit Regeln die Endung ab; der Stamm ist nicht immer ein echtes Wort (<i>studies → studi</i>). <b>Lemmatization</b> liefert mit einem Wörterbuch die Grundform (<i>studies → study</i>, <i>was → be</i>), braucht oft die Wortart und ist langsamer.`, k: [['Stemming schneidet Endungen ab', 'schneid', 'endung', 'regel'], ['Lemmatization nutzt ein Wörterbuch', 'woerterbuch', 'grundform', 'lemma']], c: [`Stemming schneidet Endungen ab, Lemmatization sucht die Grundform im Wörterbuch`, `Stemming und Lemmatization sind zwei Namen für dasselbe`, `Lemmatization schneidet Endungen ab, Stemming nutzt ein Wörterbuch`, `Stemming entfernt Stopwords, Lemmatization Satzzeichen`] },
      { q: `Wie viele Tokens und wie viele Types hat «I tried to leave before they left»?`, a: `7 Tokens, aber 6 Types: <i>left</i> und <i>leave</i> haben dasselbe Lemma.`, c: [`7 Tokens, 6 Types`, `7 Tokens, 7 Types`, `6 Tokens, 7 Types`, `8 Tokens, 6 Types`] },
      { q: `Warum ist das Entfernen von Stopwords bei Sentiment Analysis riskant?`, a: `Stopword-Listen enthalten oft Verneinungen wie <i>not</i> oder <i>no</i>. «not good» wird dann zu «good», und die Stimmung kippt.`, c: [`Verneinungen wie <i>not</i> stehen oft auf der Stopword-Liste`, `Stopwords sind die wichtigsten Sentiment-Wörter`, `Ohne Stopwords kann TF-IDF nicht rechnen`, `Es ist nicht riskant, Stopwords tragen nie Bedeutung`] },
      { q: `Was zählt Bag of Words, und was geht dabei verloren?`, a: `Für jeden Text, wie oft jedes Wort des Vokabulars vorkommt (eine Spalte pro Wort). Verloren gehen die Reihenfolge und jede Bedeutung: <i>film</i> und <i>movie</i> sind zwei unabhängige Spalten. Die Vektoren sind gross und sparse.`, k: [['Reihenfolge geht verloren', 'reihenfolge', 'order'], ['keine Bedeutung', 'bedeutung', 'aehnlich', 'semant']], c: [`Wortzählungen pro Text; Reihenfolge und Bedeutung gehen verloren`, `Die Bedeutung jedes Wortes; die Zählung geht verloren`, `Die Reihenfolge der Wörter; die Häufigkeit geht verloren`, `Die Zahl der Sätze; nichts geht verloren`] },
      { q: `Welches Wort bekommt bei TF-IDF ein hohes Gewicht?`, a: `Eines, das im Text oft vorkommt (hohe TF), aber in wenigen anderen Texten (hohe IDF). Wörter in fast allen Texten wie <i>the</i> bekommen das kleinste IDF.`, c: [`Häufig in diesem Text, selten in den anderen`, `Häufig in allen Texten`, `Selten in diesem Text, häufig in den anderen`, `Das längste Wort des Textes`] },
      { q: `Warum fittest du den <code>TfidfVectorizer</code> nur auf Train?`, a: `Er lernt Vokabular und IDF aus den Daten. Auf allen Daten gefittet, fliessen Informationen aus dem Testset ins Training (Data Leakage). Am sichersten in einer <code>Pipeline</code>.`, k: [['Vokabular und IDF werden gelernt', 'vokabular', 'idf'], ['Data Leakage', 'leakage']], c: [`Vokabular und IDF sind gelernt, sonst Data Leakage`, `Weil er auf Testdaten abstürzt`, `Weil das Testset keine Stopwords hat`, `Das ist egal, der Vectorizer lernt nichts`] },
      { q: `Wie gross ist die Levenshtein-Distanz von «kitten» zu «sitting» (Ersetzen kostet 1)?`, a: `3: k → s, e → i ersetzen, g einfügen.`, c: [`3`, `2`, `4`, `7`] },
      { q: `Wofür eignet sich die Levenshtein-Distanz, wofür nicht?`, a: `Für Tippfehler, Rechtschreibprüfung und unscharfe Suche (Schreibweise). Nicht für Bedeutung: Synonyme wie <i>Fahrrad</i> und <i>Velo</i> sind maximal verschieden.`, c: [`Tippfehler und unscharfe Suche, nicht für Bedeutung`, `Bedeutung von Sätzen vergleichen`, `Sentiment bestimmen`, `Übersetzen`] },
      { q: `Was misst die Kosinus-Ähnlichkeit, und warum stört ein langer Text nicht?`, a: `Den Winkel zwischen zwei Vektoren: 1 = gleiche Richtung, 0 = nichts gemeinsam. Die Länge der Vektoren kürzt sich heraus, darum zählt nur die Zusammensetzung, nicht die Textlänge.`, c: [`Den Winkel; die Länge kürzt sich heraus`, `Die Zahl gemeinsamer Buchstaben`, `Den euklidischen Abstand; lange Texte werden gekürzt`, `Die Zahl der Edit-Schritte`] },
      { q: `Auf welcher Idee beruhen Word Embeddings wie Word2Vec?`, a: `Ein Wort ist geprägt durch seine Umgebung: Wörter, die in ähnlichen Kontexten vorkommen, bekommen ähnliche Vektoren. Ein kleines Netz lernt dazu eine Hilfsaufgabe (Wort aus Nachbarn oder Nachbarn aus Wort vorhersagen).`, k: [['Kontext/Umgebung', 'kontext', 'umgebung', 'nachbar'], ['ähnliche Vektoren', 'aehnlich', 'nahe']], c: [`Wörter in ähnlichem Kontext bekommen ähnliche Vektoren`, `Jedes Wort bekommt eine eigene Spalte mit einer 1`, `Wörter mit ähnlicher Schreibweise bekommen ähnliche Vektoren`, `Die Vektoren sind von Hand festgelegt`] },
      { q: `CBOW oder Skip-Gram: Was sagt welches voraus?`, a: `<b>CBOW</b> sagt das mittlere Wort aus den Nachbarn voraus (schneller). <b>Skip-Gram</b> sagt die Nachbarn aus dem Wort voraus (besser für seltene Wörter).`, c: [`CBOW: Wort aus Nachbarn; Skip-Gram: Nachbarn aus Wort`, `CBOW: Nachbarn aus Wort; Skip-Gram: Wort aus Nachbarn`, `Beide sagen den nächsten Satz voraus`, `CBOW zählt Wörter, Skip-Gram überspringt Stopwords`] },
      { q: `Warum hat FastText kein Out-of-Vocabulary-Problem?`, a: `Es zerlegt Wörter in Zeichen-n-Grams; ein Wort ist die Summe seiner Teile. Auch ein neues oder falsch geschriebenes Wort bekommt so einen Vektor.`, c: [`Wörter bestehen aus Zeichen-n-Grams, auch neue Wörter haben Teile`, `Es kennt alle Wörter aller Sprachen`, `Unbekannte Wörter werden gelöscht`, `Es nutzt Levenshtein für unbekannte Wörter`] },
      { q: `Was ergibt <code>king − man + woman</code>, und was zeigt <code>programmer − man + woman ≈ homemaker</code>?`, a: `Ungefähr <i>queen</i>: Richtungen im Embedding-Raum tragen Bedeutung. Das zweite Beispiel zeigt, dass Embeddings auch Vorurteile (Bias) aus dem Trainingstext lernen.`, c: [`<i>queen</i>; Embeddings lernen auch Bias`, `<i>prince</i>; Embeddings sind neutral`, `Einen Fehler; mit Wörtern kann man nicht rechnen`, `<i>king</i>; das Ergebnis ist immer das erste Wort`] },
      { q: `Was können klassische Word Embeddings bei «bank» nicht?`, a: `Sie haben genau einen Vektor pro Wort, die Sitzbank und das Geldinstitut teilen ihn. Kontextabhängige Embeddings liefert erst der Transformer.`, c: [`Bedeutung je nach Satz unterscheiden`, `Das Wort überhaupt darstellen`, `Die Kosinus-Ähnlichkeit berechnen`, `Mit anderen Wörtern verglichen werden`] },
      { q: `Lexikonbasiertes oder gelerntes Sentiment: Vor- und Nachteile?`, a: `Lexikonbasiert (z. B. TextBlob-Polarity): ohne Training, erklärbar, gute Baseline, aber schwach bei Ironie, Verneinung und Fachsprache. Gelernt (Klassifikator, Transformer): genauer, braucht aber gelabelte Texte aus der passenden Domäne.`, c: [`Lexikon: ohne Training, Baseline; gelernt: genauer, braucht Labels`, `Lexikon ist immer genauer`, `Gelernt braucht keine Labels`, `Beide brauchen kein Training`] },
      { q: `Was macht ein Language Model, und warum erzeugt ein Bigram-Modell Unsinn?`, a: `Es berechnet die Wahrscheinlichkeit des nächsten Wortes gegeben die vorherigen und erzeugt Text Wort für Wort. Das Bigram-Modell schaut nur ein Wort zurück: lokal plausibel, insgesamt sinnlos.`, k: [['nächstes Wort', 'naechste', 'next'], ['nur ein Wort zurück', 'ein wort', 'kontext', 'zurueck']], c: [`Sagt das nächste Wort voraus; Bigram sieht nur ein Wort zurück`, `Übersetzt Text; Bigram kennt keine Grammatik`, `Klassifiziert Text; Bigram hat zu viele Parameter`, `Zählt Wörter; Bigram hat kein Vokabular`] },
      { q: `Was bewirkt eine hohe Temperature beim Ziehen des nächsten Wortes?`, a: `Die Verteilung wird flacher: Seltene Wörter werden wahrscheinlicher, der Text vielfältiger, aber auch wirrer. Tiefe Temperature macht die Verteilung spitz, fast immer das häufigste Wort.`, c: [`Flachere Verteilung, vielfältiger und wirrer`, `Spitzere Verteilung, immer das häufigste Wort`, `Längere Wörter`, `Keine Wirkung auf die Auswahl`] },
      { q: `Dein Fake-News-Klassifikator hat 99 % Accuracy. Was prüfst du?`, a: `Shortcut Learning: Welche Wörter haben die grössten Koeffizienten, schaut das Modell auf Stil, Länge oder Quelle statt auf Inhalt? Sind Original und Fälschung desselben Artikels in Train und Test verteilt (Leakage)? Mit Texten aus einer anderen Quelle testen.`, c: [`Ob es Shortcuts lernt und ob zusammengehörige Texte getrennt wurden`, `Nichts, 99 % ist ein gutes Ergebnis`, `Ob die Learning Rate zu hoch ist`, `Ob TF-IDF die Stopwords entfernt hat`] },
      { q: `Welches Modell nimmst du zuerst für Textklassifikation?`, a: `TF-IDF plus logistische Regression (oder Naive Bayes, lineare SVM) in einer Pipeline: schnell, stark, erklärbar. Danach Embeddings oder Transformer nur, wenn sie auf der Validation klar besser sind.`, c: [`TF-IDF plus logistische Regression`, `Ein eigener Transformer von Grund auf`, `k-Means auf den Rohtexten`, `Ein CNN auf den Buchstaben`] },
    ],
    init() {
      LernApp.demos.nlp();
    },
  });
})();

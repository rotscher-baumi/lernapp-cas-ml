/* English texts for the module "nlp" (Text & NLP). Fields replace the German ones when the language is EN. */
LernApp.translate('nlp', {
  nav: `Text & NLP`,
  title: `Text & NLP: turning text into numbers`,
  kicker: `Module 4 · Natural Language Processing · Fri 04.12.`,
  summary: `Tokenization, stopwords, stemming and lemmatization, bag of words and TF-IDF, Levenshtein and cosine similarity, Word2Vec, sentiment, a language model as next-word prediction, text classification in practice`,
  html: `  <p>So far the data were tables or pixels, i.e. numbers already. Text is different: a sentence is a sequence of characters of varying length, and the same statement can be written in many ways. <b>Natural Language Processing</b> (NLP) is everything computers do with human language: understanding text (classifying, finding names, detecting mood) and generating text (translating, summarizing, chatbots). This chapter shows the classical building blocks: how text becomes numbers, how to measure similarity and what word embeddings are. The <a href="#trans">Transformer</a> chapter builds on it.</p>
  <p class="note">The examples are in English because the usual libraries (NLTK, TextBlob, spaCy) and most pretrained models work best for English. The demos compute in the browser.</p>

  <h3 id="nlp-ablauf">The whole workflow at a glance</h3>
  <p>A classical text project follows the same pattern as with tables. New are step 3 (preprocessing) and step 4 (text as numbers).</p>
  <p class="hint">Click a step in the figure: the explanation opens below it, with links to the matching places in the chapter.</p>
  <figure class="fig ab-fig" id="nlpFlowFig">
    <div class="ab-scroll">
    <svg viewBox="0 0 680 650" role="img" aria-label="Workflow of a text project: define the task and texts, split, preprocess, turn text into numbers, train the model, check validation, look at errors, compare with a transformer and finally test once">
      ${LernApp.nnFlow({
        id: 'nlp',
        aria: 'Step %: open explanation',
        steps: [
          ['Task and texts', 'label per text, per word, new text'],
          ['Split', 'train, validation, test, stratified'],
          ['Preprocessing', 'tokens, lowercase, stopwords'],
          ['Text as numbers', 'BoW, TF-IDF, embeddings'],
          ['Train the model', 'LogReg, naive Bayes, SVM'],
          ['Check validation', 'F1, confusion matrix, baseline'],
          ['Look at errors', 'wrong texts, important words'],
          ['Compare with a transformer', 'embeddings, SetFit, fine-tuning'],
          ['Test once', 'test set, also new sources'],
        ],
        loopA: ['error analysis:', 'improve features'],
        loopB: ['tuning:', 'preprocessing,', 'model'],
      })}
    </svg>
    </div>
    <div class="ab-detail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Close">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>Repeat steps 4 to 7 (inner loop) until the errors give no new ideas. The outer loop is tuning on the validation set. The test set (orange) is not used for choosing.</figcaption>
  </figure>

  <h3 id="nlp-aufgaben">1 · What NLP does: three families of tasks</h3>
  <div class="tablewrap"><table>
    <tr><th>Family</th><th>Input → output</th><th>Examples</th></tr>
    <tr><td><b>Classification</b></td><td>text → one label</td><td>sentiment (positive, negative), spam, fake news, topic, language, intent</td></tr>
    <tr><td><b>Token level</b></td><td>text → one label per word</td><td>part-of-speech tagging (noun, verb …), named entity recognition (person, place, company, date)</td></tr>
    <tr><td><b>Generation</b></td><td>text → new text</td><td>translation, summarization, question answering, chatbots</td></tr>
  </table></div>
  <p>Most text problems in practice are classification. So everything from the <a href="#klass">Classification</a> chapter applies: train/test split, precision, recall, F1, threshold. Only how the features come out of the text is new. That needs <b>data</b>: a corpus, i.e. a collection of texts with metadata (source, date, author) and, for supervised learning, labels. Good labelled text data is often the bottleneck.</p>
  <div class="merk"><b>Key point</b><p>NLP = features from text + familiar machine learning. Classification (one label per text), token level (one label per word) and generation (new text) are the three basic tasks.</p></div>

  <h3 id="nlp-prep">2 · Preprocessing: from text to tokens</h3>
  <p>Almost every text pipeline starts with the same steps:</p>
  <ol>
    <li><b>Sentence splitting:</b> split the text into sentences. Question and exclamation marks are reliable, the full stop is not (<i>Dr.</i>, <i>e.g.</i>, <i>3.5</i>).</li>
    <li><b>Tokenization:</b> break the text into tokens (words, numbers, punctuation). Harder than it looks: <i>don’t</i>, e-mail addresses, URLs, hashtags, German compound words.</li>
    <li><b>Normalization:</b> lowercase everything, unify accents, remove punctuation.</li>
    <li><b>Stopword removal:</b> very frequent words with little content (<i>the, is, and</i>). Careful with sentiment: <i>not</i> is often a stopword but flips the meaning.</li>
    <li><b>Stemming or lemmatization:</b> merge word forms so that <i>book</i> and <i>books</i> become the same feature.</li>
  </ol>
  <div class="grid2">
    <div class="sb"><h4>Stemming</h4><p>Rules cut off the ending: <i>studies → studi</i>, <i>running → run</i>. Fast, but the stem is not always a real word, and irregular forms (<i>was, better</i>) stay as they are. Well known: the Porter stemmer in NLTK.</p></div>
    <div class="sb"><h4>Lemmatization</h4><p>A dictionary gives the base form (the lemma): <i>studies → study</i>, <i>was → be</i>, <i>better → good</i>. More accurate but slower. It often needs the part of speech (<b>POS tag</b>): <i>leaves</i> as a noun becomes <i>leaf</i>, as a verb <i>leave</i>.</p></div>
  </div>
  <p><b>Tokens and types:</b> tokens are the words as they appear in the text. Types are the distinct base forms. “I tried to leave before they left” has 7 tokens but only 6 types, because <i>left</i> and <i>leave</i> share a lemma.</p>
  <div class="demo" id="nlpPDemo">
    <div class="tag">Demo</div><h4>Preprocessing step by step</h4>
    <p class="hint">Type an English sentence and switch the steps on and off. The table compares stem and lemma.</p>
    <textarea id="nlpPIn" rows="2" aria-label="Input text">The children were running to the cinema, but they didn't see the best movies. I tried to leave before they left.</textarea>
    <div class="btnrow">
      <label><input type="checkbox" id="nlpPPunct" checked> Remove punctuation</label>
      <label><input type="checkbox" id="nlpPLower" checked> Lowercasing</label>
      <label><input type="checkbox" id="nlpPStop" checked> Remove stopwords</label>
    </div>
    <div class="btnrow" id="nlpPNorm" role="group" aria-label="Merge word forms"><button data-v="none" aria-pressed="false">None</button><button data-v="stem" aria-pressed="false">Stemming</button><button data-v="lemma" class="pri" aria-pressed="true">Lemmatization</button></div>
    <p class="note">Raw tokens</p><div class="nlp-toks" id="nlpPRaw"></div>
    <p class="note">After preprocessing</p><div class="nlp-toks" id="nlpPOut"></div>
    <p class="hint" id="nlpPMsg" aria-live="polite"></p>
    <div class="tablewrap"><table class="nlp-small" id="nlpPCmp"></table></div>
  </div>
  <p>The demo deliberately uses simple rules and a small dictionary. In Python, <code>nltk</code> (<code>word_tokenize</code>, <code>PorterStemmer</code>, <code>WordNetLemmatizer</code>), <code>TextBlob</code> or <code>spaCy</code> do this. spaCy gives tokens, lemmas, POS tags and named entities in one pass.</p>
  <pre><code>import spacy
nlp = spacy.load("en_core_web_sm")
doc = nlp("Apple opened a store in Zurich on Monday.")
[(t.text, t.lemma_, t.pos_) for t in doc]
[(e.text, e.label_) for e in doc.ents]   # [('Apple', 'ORG'), ('Zurich', 'GPE'), ('Monday', 'DATE')]</code></pre>
  <div class="falle"><b>Pitfall</b><p>More preprocessing is not always better. For bag of words and TF-IDF it helps because it shrinks the vocabulary. Transformers bring their own tokenizer and need the raw text: stopwords and punctuation carry information there.</p></div>

  <h3 id="nlp-vektor">3 · Text as numbers: bag of words and TF-IDF</h3>
  <p><b>One-hot:</b> every word of the vocabulary gets its own position in a vector. A word is a vector with a single 1. <b>Bag of words</b> (BoW) counts for every text how often each word occurs: each row is a text, each column a word. The order is lost, hence “bag of words”.</p>
  <p><b>n-grams</b> bring back some order: with bigrams, <i>not good</i> also becomes a feature. The vocabulary grows strongly.</p>
  <p><b>TF-IDF</b> weights the count: a word matters for a text if it occurs there often (term frequency, TF) but in few other texts (inverse document frequency, IDF).</p>
  <pre><code>tfidf(w, d) = tf(w, d) · idf(w)
idf(w) = ln( (1 + N) / (1 + df(w)) ) + 1    # scikit-learn default; N = number of texts, df = texts containing w</code></pre>
  <p>A word that appears in every text (<i>the</i>) gets the smallest IDF, a technical term that occurs in only one text the largest. scikit-learn then normalizes every row to length 1.</p>
  <div class="demo" id="nvDemo">
    <div class="tag">Demo</div><h4>Bag of words and TF-IDF of four texts</h4>
    <p class="hint">Change the texts. Click D1 to D4: below you see the cosine similarity to the other texts. Compare how <i>the</i> loses weight with TF-IDF.</p>
    <div class="nlp-docs">
      <input id="nvD0" value="the cat sat on the mat" aria-label="Text D1">
      <input id="nvD1" value="the dog sat on the log" aria-label="Text D2">
      <input id="nvD2" value="the cat chased the dog" aria-label="Text D3">
      <input id="nvD3" value="stock prices fell on monday" aria-label="Text D4">
    </div>
    <div class="btnrow"><span id="nvMode" role="group" aria-label="View" class="btnrow" style="margin:0"><button data-v="bow" class="pri" aria-pressed="true">Bag of words</button><button data-v="tfidf" aria-pressed="false">TF-IDF</button></span><label><input type="checkbox" id="nvStop"> Remove stopwords</label></div>
    <div class="tablewrap"><table class="nlp-small nlp-mat" id="nvTab"></table></div>
    <p class="hint" id="nvMsg" aria-live="polite"></p>
  </div>
  <pre><code>from sklearn.feature_extraction.text import TfidfVectorizer
vec = TfidfVectorizer(lowercase=True, stop_words="english", ngram_range=(1, 2), min_df=2)
X_train = vec.fit_transform(texts_train)   # vocabulary and IDF from train only
X_test = vec.transform(texts_test)</code></pre>
  <p><b>Limits:</b> the vectors are huge (tens of thousands of columns) and almost everywhere zero (sparse). The order is missing. And there is no meaning: <i>film</i> and <i>movie</i> are two unrelated columns, their similarity is zero. Embeddings solve exactly that.</p>
  <div class="merk"><b>Key point</b><p>Bag of words counts; TF-IDF weights rare, typical words high and common everyday words low. Both are fast and explainable but know neither order nor meaning.</p></div>

  <h3 id="nlp-sim">4 · Similarity: spelling or meaning</h3>
  <p><b>Syntactically</b> you compare characters. The <b>Levenshtein distance</b> (edit distance) counts the smallest number of insertions, deletions and substitutions that turn one word into the other. Good for typos, spell checking and fuzzy search. It is useless for meaning: <i>bicycle</i> and <i>bike</i> look very different.</p>
  <div class="demo" id="nlDemo">
    <div class="tag">Demo</div><h4>Levenshtein table</h4>
    <p class="hint">The bottom-right cell is the distance. Some slides count a substitution as 2 (like delete plus insert); try both.</p>
    <div class="nlp-docs"><input id="nlA" value="kitten" aria-label="Word A" maxlength="14"><input id="nlB" value="sitting" aria-label="Word B" maxlength="14"></div>
    <label><input type="checkbox" id="nlSub"> Substitution costs 2</label>
    <div class="tablewrap"><table class="nlp-small nlp-lev" id="nlTab"></table></div>
    <p class="hint" id="nlMsg" aria-live="polite"></p>
  </div>
  <p><b>Semantically</b> you compare vectors. The <b>cosine similarity</b> measures the angle between two vectors: 1 means same direction, 0 means nothing in common. It does not depend on length, so a long text does not distort it.</p>
  <pre><code>cos(a, b) = a · b / (‖a‖ · ‖b‖)</code></pre>
  <p>With TF-IDF vectors two texts are similar if they share the same typical words. With embeddings they are similar if they mean the same, even with other words. For a whole sentence the simplest approach is the mean of the word vectors.</p>

  <h3 id="nlp-emb">5 · Word embeddings: words with meaning</h3>
  <p>A <b>word embedding</b> is a dense vector of about 50 to 300 numbers per word, learned from a lot of text. The idea: a word is characterized by the words around it. “She keeps a ___ as a pet”: <i>parrot</i> and <i>hamster</i> fit the same gaps, so their vectors lie close together.</p>
  <div class="grid2">
    <div class="sb"><h4>Word2Vec</h4><p>A small network with one hidden layer learns a helper task; its weights are the embeddings afterwards. <b>CBOW</b> predicts the middle word from its neighbours (faster). <b>Skip-gram</b> predicts the neighbours from the word (better for rare words).</p></div>
    <div class="sb"><h4>GloVe and FastText</h4><p><b>GloVe</b> learns from the table of how often words occur together. <b>FastText</b> splits words into character n-grams; a word is the sum of its parts. So even an unknown or misspelled word gets a vector (no out-of-vocabulary problem).</p></div>
  </div>
  <p>Directions in the space carry meaning. That is why vector arithmetic works: <code>king − man + woman ≈ queen</code>, <code>paris − france + poland ≈ warsaw</code>.</p>
  <div class="demo" id="neDemo">
    <div class="tag">Demo</div><h4>Computing analogies</h4>
    <p class="hint">Choose <code>A − B + C</code>. The dashed arrow is B → A; the same arrow from C points to the result (circle). Green is the nearest word. The two axes are set by hand so you can see the principle; real embeddings have hundreds of learned dimensions without names.</p>
    <div class="btnrow" id="neSet" role="group" aria-label="Word set"><button data-v="royal" class="pri" aria-pressed="true">king, queen …</button><button data-v="city" aria-pressed="false">Capitals</button></div>
    <div class="btnrow"><label>A <select id="neA"></select></label><label>− B <select id="neB"></select></label><label>+ C <select id="neC"></select></label></div>
    <svg class="plot" id="neSvg" viewBox="0 0 420 300" style="max-width:520px" role="img" aria-label="Two-dimensional embedding space with words and the result of the vector arithmetic"></svg>
    <p class="hint" id="neMsg" aria-live="polite"></p>
  </div>
  <pre><code>from gensim.models import Word2Vec
sentences = [["the", "cat", "sat"], ["the", "dog", "barked"], ...]   # tokenized sentences
w2v = Word2Vec(sentences, vector_size=100, window=5, min_count=2, sg=1, seed=42)   # sg=1: skip-gram
w2v.wv.most_similar("movie")
w2v.wv.most_similar(positive=["king", "woman"], negative=["man"])</code></pre>
  <div class="falle"><b>Pitfall: bias</b><p>Embeddings also learn the prejudices in the text. A known example is <code>programmer − man + woman ≈ homemaker</code>. Whoever uses embeddings (job applications, loans) has to check for such distortions.</p></div>
  <p><b>Train your own or pretrained?</b> Take pretrained embeddings (Word2Vec on Google News, GloVe, FastText for 157 languages) unless you have billions of words of your own text. With a small training set do not fine-tune the embeddings; with a large or very domain-specific text (medicine, law) fine-tuning helps. Best compare both.</p>
  <p><b>Limit:</b> every word has exactly one vector. <i>bank</i> (river) and <i>bank</i> (money) share it. Contextual embeddings, where the vector depends on the sentence, come with the <a href="#trans-emb">Transformer</a>.</p>
  <div class="merk"><b>Key point</b><p>Word embeddings are dense vectors learned from context: words in similar surroundings lie close together. Similarity is measured with the cosine.</p></div>

  <h3 id="nlp-sent">6 · Sentiment analysis</h3>
  <p>Sentiment analysis determines the mood of a text: binary (positive, negative), fine-grained (very negative to very positive) or as an emotion (joy, anger, sadness). Two ways:</p>
  <ul>
    <li><b>Lexicon-based:</b> every word has a fixed value, the text gets an average. TextBlob gives <code>polarity</code> from −1 to 1 and <code>subjectivity</code> from 0 to 1. No training needed, but irony, negation across several words and technical language go wrong. Good as a <b>baseline</b>.</li>
    <li><b>Learned:</b> a classifier on labelled texts, e.g. TF-IDF plus logistic regression on movie reviews, or a pretrained transformer. More accurate, but you need labels from the right domain: a model for movie reviews only partly understands product reviews.</li>
  </ul>
  <pre><code>from textblob import TextBlob
TextBlob("The plot was not bad at all.").sentiment   # polarity, subjectivity</code></pre>

  <h3 id="nlp-lm">7 · A language model predicts the next word</h3>
  <p>A <b>language model</b> computes how likely the next word is, given the words before it. It generates text word by word: compute probabilities, draw a word, append it, repeat. The simplest such model only counts which word follows which (<b>bigram model</b>, a Markov chain). ChatGPT and Claude do essentially the same, only with a huge transformer that takes the whole text so far into account.</p>
  <div class="demo" id="ngDemo">
    <div class="tag">Demo</div><h4>Bigram language model</h4>
    <p class="hint">The model counts in the text below which word follows which. The bars are the probabilities of the next word after “<b id="ngCur"></b>”. The temperature makes the distribution sharper (small) or flatter (large). Change the text and see how the model changes.</p>
    <textarea id="ngIn" rows="3" aria-label="Training text">the cat sat on the mat. the dog sat on the rug. the cat chased the dog. the dog chased the ball. the cat likes the sun. the dog likes the ball. a bird sat on the roof. the bird likes the sun.</textarea>
    <div class="ctl"><label for="ngT">Temperature</label><input type="range" id="ngT" min="0.2" max="3" step="0.1" value="1"><output id="ngTO"></output></div>
    <div id="ngProbs" class="nlp-bars" aria-live="polite"></div>
    <div class="btnrow"><button type="button" class="pri" id="ngStep">Next word</button><button type="button" id="ngMany">12 words</button><button type="button" id="ngReset">Start over</button></div>
    <p class="nlp-gen" id="ngOut" aria-live="polite"></p>
  </div>
  <p>The bigram model produces locally plausible but overall meaningless sentences because it only looks back one word. Longer n-grams help little: most long word sequences never occur in the text. This is only solved by a network that weights the whole context: <a href="#trans-attention">attention</a> in the transformer.</p>

  <h3 id="nlp-praxis">8 · Practice: classifying texts</h3>
  <p>A typical project: telling real from fake news articles, sorting movie reviews by sentiment or routing support requests to a team. The approach:</p>
  <ol>
    <li><b>Look at the data:</b> number of texts per class, length, language, duplicates. Statistical features (number of words and sentences, mean word length) often show differences already.</li>
    <li><b>Split</b> into train, validation and test, stratified. Keep related texts (the original and its fake, all texts of one author) in the same part, otherwise you measure memorization.</li>
    <li><b>Baseline:</b> most frequent class and a simple rule or lexicon sentiment.</li>
    <li><b>TF-IDF plus logistic regression</b> in a <code>Pipeline</code>: fast, strong, explainable.</li>
    <li><b>Evaluate</b> with F1, precision, recall and the confusion matrix on validation; choose hyperparameters (n-grams, <code>min_df</code>, <code>C</code>) with cross-validation.</li>
    <li><b>Look at errors and feature importance:</b> which words have the largest coefficients? Does the model learn content or a shortcut (the name of a newspaper, a typical date, “(CNN)” at the start)?</li>
    <li>Only then <b>embeddings or a pretrained transformer</b>, and keep them only if they are clearly better on validation.</li>
  </ol>
  <pre><code>from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score

X_tr, X_te, y_tr, y_te = train_test_split(texts, labels, test_size=0.2, stratify=labels, random_state=42)
pipe = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2), LogisticRegression(max_iter=1000))
print(cross_val_score(pipe, X_tr, y_tr, cv=5, scoring="f1").mean())
pipe.fit(X_tr, y_tr)
vec, clf = pipe[0], pipe[-1]
top = clf.coef_[0].argsort()[-15:]               # words that speak most strongly for class 1
print(vec.get_feature_names_out()[top])</code></pre>
  <div class="falle"><b>Pitfall: shortcut learning</b><p>If all fake texts come from the same generator, the model may only recognize its style (length, certain phrasings), not false facts. 99 % on the test set then means little. Always check what the model looks at, and test with texts from another source.</p></div>

  <h3 id="nlp-best">9 · Best practices</h3>
  <div class="grid2">
    <div class="sb"><h4>Do</h4><ul>
      <li>Start with TF-IDF plus logistic regression as a strong baseline</li>
      <li>Put the vectorizer in the <code>Pipeline</code>, fit on train only</li>
      <li>Split stratified, keep related texts together</li>
      <li>F1 and the confusion matrix instead of accuracy alone</li>
      <li>Read misclassified texts and look at the most important words</li>
      <li>Pretrained embeddings before your own, unless you have a lot of own text</li>
    </ul></div>
    <div class="sb"><h4>Don’t</h4><ul>
      <li>Compute the vocabulary or IDF on all data (data leakage)</li>
      <li>Blindly remove stopwords for sentiment (<i>not</i>, <i>no</i>)</li>
      <li>Stem or lowercase the text before a transformer</li>
      <li>Believe a high accuracy without ruling out shortcuts</li>
      <li>Use a model from one domain in another without checking</li>
      <li>Use biased embeddings unchecked for decisions about people</li>
    </ul></div>
  </div>
  <div class="merk"><b>Key point</b><p>Text → tokens → numbers → familiar ML. Start small and explainable (TF-IDF + LogReg), read the errors, rule out shortcuts, and only then reach for embeddings and transformers.</p></div>
`,
  quiz: [
    { q: `What are the three families of NLP tasks?`, a: `<b>Classification</b> (one label per text, e.g. sentiment), <b>token level</b> (one label per word, e.g. NER, POS tagging) and <b>generation</b> (new text, e.g. translation, summarization).`, k: [['classification', 'classification'], ['token level', 'token'], ['generation', 'generation']], c: [`Classification, token level, generation`, `Regression, clustering, generation`, `Tokenization, stemming, lemmatization`, `Encoder, decoder, attention`] },
    { q: `What is the difference between stemming and lemmatization?`, a: `<b>Stemming</b> cuts off the ending with rules; the stem is not always a real word (<i>studies → studi</i>). <b>Lemmatization</b> uses a dictionary to find the base form (<i>studies → study</i>, <i>was → be</i>), often needs the part of speech and is slower.`, k: [['stemming cuts endings', 'cut', 'ending', 'rule'], ['lemmatization uses a dictionary', 'dictionary', 'base form', 'lemma']], c: [`Stemming cuts endings, lemmatization looks up the base form in a dictionary`, `Stemming and lemmatization are two names for the same thing`, `Lemmatization cuts endings, stemming uses a dictionary`, `Stemming removes stopwords, lemmatization punctuation`] },
    { q: `How many tokens and how many types does “I tried to leave before they left” have?`, a: `7 tokens but 6 types: <i>left</i> and <i>leave</i> share a lemma.`, c: [`7 tokens, 6 types`, `7 tokens, 7 types`, `6 tokens, 7 types`, `8 tokens, 6 types`] },
    { q: `Why is removing stopwords risky for sentiment analysis?`, a: `Stopword lists often contain negations such as <i>not</i> or <i>no</i>. “not good” then becomes “good”, and the sentiment flips.`, c: [`Negations like <i>not</i> are often on the stopword list`, `Stopwords are the most important sentiment words`, `Without stopwords TF-IDF cannot compute`, `It is not risky, stopwords never carry meaning`] },
    { q: `What does bag of words count, and what is lost?`, a: `For every text, how often each vocabulary word occurs (one column per word). Lost are the order and any meaning: <i>film</i> and <i>movie</i> are two independent columns. The vectors are large and sparse.`, k: [['order is lost', 'order'], ['no meaning', 'meaning', 'similar', 'semant']], c: [`Word counts per text; order and meaning are lost`, `The meaning of each word; the count is lost`, `The order of the words; the frequency is lost`, `The number of sentences; nothing is lost`] },
    { q: `Which word gets a high TF-IDF weight?`, a: `One that occurs often in the text (high TF) but in few other texts (high IDF). Words in almost every text such as <i>the</i> get the smallest IDF.`, c: [`Frequent in this text, rare in the others`, `Frequent in all texts`, `Rare in this text, frequent in the others`, `The longest word of the text`] },
    { q: `Why do you fit the <code>TfidfVectorizer</code> on train only?`, a: `It learns the vocabulary and the IDF from the data. Fitted on all data, information from the test set leaks into training (data leakage). Safest inside a <code>Pipeline</code>.`, k: [['vocabulary and IDF are learned', 'vocabulary', 'idf'], ['data leakage', 'leakage']], c: [`Vocabulary and IDF are learned, otherwise data leakage`, `Because it crashes on test data`, `Because the test set has no stopwords`, `It does not matter, the vectorizer learns nothing`] },
    { q: `What is the Levenshtein distance from “kitten” to “sitting” (substitution costs 1)?`, a: `3: substitute k → s and e → i, insert g.`, c: [`3`, `2`, `4`, `7`] },
    { q: `What is the Levenshtein distance good for, and what not?`, a: `For typos, spell checking and fuzzy search (spelling). Not for meaning: synonyms such as <i>bicycle</i> and <i>bike</i> look very different.`, c: [`Typos and fuzzy search, not for meaning`, `Comparing the meaning of sentences`, `Determining sentiment`, `Translating`] },
    { q: `What does the cosine similarity measure, and why does a long text not distort it?`, a: `The angle between two vectors: 1 = same direction, 0 = nothing in common. The length of the vectors cancels out, so only the composition counts, not the text length.`, c: [`The angle; the length cancels out`, `The number of shared letters`, `The Euclidean distance; long texts are shortened`, `The number of edit steps`] },
    { q: `Which idea are word embeddings like Word2Vec based on?`, a: `A word is characterized by its surroundings: words that occur in similar contexts get similar vectors. A small network learns a helper task for this (predict the word from its neighbours or the neighbours from the word).`, k: [['context/surroundings', 'context', 'surround', 'neighbour'], ['similar vectors', 'similar', 'close']], c: [`Words in similar contexts get similar vectors`, `Every word gets its own column with a 1`, `Words with similar spelling get similar vectors`, `The vectors are set by hand`] },
    { q: `CBOW or skip-gram: what does each predict?`, a: `<b>CBOW</b> predicts the middle word from its neighbours (faster). <b>Skip-gram</b> predicts the neighbours from the word (better for rare words).`, c: [`CBOW: word from neighbours; skip-gram: neighbours from word`, `CBOW: neighbours from word; skip-gram: word from neighbours`, `Both predict the next sentence`, `CBOW counts words, skip-gram skips stopwords`] },
    { q: `Why does FastText have no out-of-vocabulary problem?`, a: `It splits words into character n-grams; a word is the sum of its parts. So even a new or misspelled word gets a vector.`, c: [`Words consist of character n-grams, new words have parts too`, `It knows all words of all languages`, `Unknown words are deleted`, `It uses Levenshtein for unknown words`] },
    { q: `What is <code>king − man + woman</code>, and what does <code>programmer − man + woman ≈ homemaker</code> show?`, a: `Roughly <i>queen</i>: directions in the embedding space carry meaning. The second example shows that embeddings also learn prejudices (bias) from the training text.`, c: [`<i>queen</i>; embeddings also learn bias`, `<i>prince</i>; embeddings are neutral`, `An error; you cannot compute with words`, `<i>king</i>; the result is always the first word`] },
    { q: `What can classical word embeddings not do with “bank”?`, a: `They have exactly one vector per word; the river bank and the money bank share it. Contextual embeddings only come with the transformer.`, c: [`Distinguish the meaning by sentence`, `Represent the word at all`, `Compute the cosine similarity`, `Be compared with other words`] },
    { q: `Lexicon-based or learned sentiment: pros and cons?`, a: `Lexicon-based (e.g. TextBlob polarity): no training, explainable, a good baseline, but weak with irony, negation and technical language. Learned (classifier, transformer): more accurate but needs labelled texts from the right domain.`, c: [`Lexicon: no training, baseline; learned: more accurate, needs labels`, `Lexicon is always more accurate`, `Learned needs no labels`, `Neither needs training`] },
    { q: `What does a language model do, and why does a bigram model produce nonsense?`, a: `It computes the probability of the next word given the previous ones and generates text word by word. The bigram model only looks back one word: locally plausible, overall meaningless.`, k: [['next word', 'next'], ['only one word back', 'one word', 'context', 'back']], c: [`Predicts the next word; a bigram sees only one word back`, `Translates text; a bigram knows no grammar`, `Classifies text; a bigram has too many parameters`, `Counts words; a bigram has no vocabulary`] },
    { q: `What does a high temperature do when drawing the next word?`, a: `The distribution becomes flatter: rare words become more likely, the text more varied but also more confused. A low temperature makes the distribution sharp, almost always the most frequent word.`, c: [`Flatter distribution, more varied and confused`, `Sharper distribution, always the most frequent word`, `Longer words`, `No effect on the choice`] },
    { q: `Your fake news classifier has 99 % accuracy. What do you check?`, a: `Shortcut learning: which words have the largest coefficients, does the model look at style, length or source instead of content? Are the original and the fake of the same article spread over train and test (leakage)? Test with texts from another source.`, c: [`Whether it learns shortcuts and whether related texts were separated`, `Nothing, 99 % is a good result`, `Whether the learning rate is too high`, `Whether TF-IDF removed the stopwords`] },
    { q: `Which model do you try first for text classification?`, a: `TF-IDF plus logistic regression (or naive Bayes, linear SVM) in a pipeline: fast, strong, explainable. Then embeddings or transformers only if they are clearly better on validation.`, c: [`TF-IDF plus logistic regression`, `Your own transformer from scratch`, `k-means on the raw texts`, `A CNN on the letters`] },
  ],
});

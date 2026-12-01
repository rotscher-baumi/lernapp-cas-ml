/* English texts for the module "trans" (Transformer). Fields replace the German ones when the language is EN. */
LernApp.translate('trans', {
  nav: `Transformer`,
  title: `Transformer: attention is all you need`,
  kicker: `Module 4 · Transformer Models · Fri 18.12.`,
  summary: `Subword tokenization, contextual and sentence embeddings, self-attention with query, key and value, encoder (BERT), decoder (GPT) and encoder-decoder (T5), LLMs with pretraining, fine-tuning and RLHF, temperature, Hugging Face, zero-shot and SetFit`,
  html: `  <p>In the <a href="#nlp">Text &amp; NLP</a> chapter words became numbers: counted (TF-IDF) or as one fixed vector per word (Word2Vec). Both lack context: <i>bank</i> has the same vector by the river and at the stock exchange, and a bigram model only looks back one word. The <b>transformer</b> (Vaswani et al., 2017, “Attention is All You Need”) solves this with <b>self-attention</b>: every word looks at all other words in the text and takes from them what it needs for its meaning. BERT, GPT, Claude, Gemini and Llama are built on this architecture.</p>
  <p class="note">The demos compute small hand-made examples in the browser. The real models run in Python with Hugging Face, most easily in Google Colab with a GPU.</p>

  <h3 id="trans-ablauf">The whole workflow at a glance</h3>
  <p>With transformers you rarely train from scratch. The workflow is a staircase: first a finished model without training, then step by step more adaptation, but only as much as needed.</p>
  <p class="hint">Click a step in the figure: the explanation opens below it, with links to the matching places in the chapter.</p>
  <figure class="fig ab-fig" id="trFlowFig">
    <div class="ab-scroll">
    <svg viewBox="0 0 680 650" role="img" aria-label="Workflow of a transformer project: classify the task, choose a pretrained model, use its tokenizer, test zero-shot or with a prompt, embeddings with a simple head, few-shot or fine-tuning, check validation, optimize cost and finally test once">
      ${LernApp.nnFlow({
        id: 'tr',
        aria: 'Step %: open explanation',
        steps: [
          ['Classify the task', 'classification, token, generation'],
          ['Choose a pretrained model', 'Hugging Face Hub, model card'],
          ['The model’s tokenizer', 'raw text, maximum length'],
          ['Test zero-shot or a prompt', 'measure without training'],
          ['Embeddings plus head', 'sentence transformers + LogReg'],
          ['Few-shot or fine-tuning', 'SetFit, whole model'],
          ['Check validation', 'F1, next to the TF-IDF baseline'],
          ['Optimize cost', 'smaller, quantization'],
          ['Test once', 'test set, hallucinations, bias'],
        ],
        loopA: ['not good enough:', 'next stage'],
        loopB: ['other model', 'or prompt'],
      })}
    </svg>
    </div>
    <div class="ab-detail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Close">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>Steps 4 to 7 are a staircase: take each stage only if the previous one is not enough on validation. The outer loop changes the model or the prompt. The test set (orange) is not used for choosing.</figcaption>
  </figure>

  <h3 id="trans-tok">1 · Tokenization into subwords</h3>
  <p>A transformer works with a fixed vocabulary of about 30,000 to 200,000 <b>tokens</b>. Whole words would be too many (every form, every name, every typo), single letters carry too little meaning. The solution is <b>subwords</b>: frequent words are one token, rare ones are split into parts. <i>tokenization</i> becomes <code>token ##ization</code>, an unknown name several pieces. So there is no unknown word any more.</p>
  <p>Methods: <b>WordPiece</b> (BERT), <b>byte-pair encoding</b> (BPE, GPT) and <b>SentencePiece</b> (T5, Llama). They learn the vocabulary from text by merging frequent character sequences. Added are special tokens such as <code>[CLS]</code> (start; in BERT it holds the summary of the sentence), <code>[SEP]</code> (separator), <code>[MASK]</code> and <code>[PAD]</code>.</p>
  <div class="demo" id="ttDemo">
    <div class="tag">Demo</div><h4>WordPiece: longest matching piece first</h4>
    <p class="hint">Type English words. Known words stay whole; others are split from the left into the longest pieces of the vocabulary (blue: continuation of a word, <code>##</code>). Hover over a token for its ID.</p>
    <textarea id="ttIn" rows="2" aria-label="Input text">Transformers learn embeddings unbelievably well in Zurich</textarea>
    <div class="nlp-toks" id="ttOut"></div>
    <p class="note">IDs the model sees: <code id="ttIds"></code></p>
    <p class="hint" id="ttMsg" aria-live="polite"></p>
  </div>
  <p>Because tokens are not words, LLM providers charge per token, and the <b>context length</b> (how much text the model sees at once) is measured in tokens. English needs about 1.3 tokens per word, German and other languages usually more.</p>
  <div class="falle"><b>Pitfall</b><p>Always use the model’s tokenizer (<code>AutoTokenizer.from_pretrained(name)</code>). Another tokenizer gives other IDs, and the model sees nonsense. Your own stemming, lowercasing or stopword removal usually hurts here.</p></div>

  <h3 id="trans-emb">2 · Embeddings: from word to sentence</h3>
  <p>An <b>embedding</b> represents something as a point in a space where the position carries meaning. This works not only for words but for sentences, images, music or users. Similar things lie close together, measured with the cosine similarity.</p>
  <div class="tablewrap"><table>
    <tr><th>Kind</th><th>What gets a vector?</th><th>Example</th></tr>
    <tr><td><b>Static</b></td><td>every word, always the same</td><td>Word2Vec, GloVe, FastText (<a href="#nlp-emb">Text &amp; NLP</a>)</td></tr>
    <tr><td><b>Contextual</b></td><td>every token, different per sentence</td><td>BERT: <i>bank</i> by the river ≠ <i>bank</i> with money</td></tr>
    <tr><td><b>Sentence embedding</b></td><td>a whole sentence or paragraph</td><td>sentence transformers (e.g. <code>all-MiniLM-L6-v2</code>, 384 numbers)</td></tr>
  </table></div>
  <p><b>Sentence transformers</b> are BERT-like models fine-tuned so that sentences with the same meaning lie close together, even without shared words. With them you build <b>semantic search</b> (find the documents most similar to a question), duplicate detection, clustering and the retrieval stage of RAG systems.</p>
  <pre><code>from sentence_transformers import SentenceTransformer, util
model = SentenceTransformer("all-MiniLM-L6-v2")
emb = model.encode(["How do I reset my password?", "I forgot my login.", "The weather is nice."])
util.cos_sim(emb[0], emb[1:])   # high for the second sentence, low for the third</code></pre>
  <div class="merk"><b>Key point</b><p>Static embeddings: one vector per word. Transformer: one vector per token in context. Sentence transformers: one vector per sentence, made for similarity and search.</p></div>

  <h3 id="trans-attention">3 · Self-attention: every word looks at all the others</h3>
  <p>Two sentences show the problem: “She poured water from the pitcher into the cup until it was <b>full</b>” and “… until it was <b>empty</b>”. What <i>it</i> refers to is decided by a word at the end. So a model must be able to connect words that are arbitrarily far apart directly. That is exactly what attention does.</p>
  <p>Every token gets three vectors from its embedding, each through a learned matrix:</p>
  <ul>
    <li><b>Query</b> q: what am I looking for?</li>
    <li><b>Key</b> k: what do I offer?</li>
    <li><b>Value</b> v: what do I pass on if I am chosen?</li>
  </ul>
  <p>The score between two tokens is the dot product q · k. A softmax turns the scores into weights that sum to 1. The new embedding of a token is the weighted sum of all values. In matrix form for all tokens at once:</p>
  <pre><code>Attention(Q, K, V) = softmax( Q · Kᵀ / √d_k ) · V</code></pre>
  <p>Dividing by √d_k keeps the scores small. Without it the dot products would become large with many dimensions, the softmax would return almost only 0 and 1, and the gradients would vanish.</p>
  <div class="demo" id="taDemo">
    <div class="tag">Demo</div><h4>What does “it” attend to?</h4>
    <p class="hint">Click a word: it becomes the query, the colour shows the attention weights on all words. Switch between <i>full</i> and <i>empty</i> and watch whether “it” attends to <i>cup</i> or <i>pitcher</i>. The slider multiplies the scores: large acts like a missing √d (almost everything on one word), small spreads the attention. The scores are set by hand, the softmax is computed; in a real model they come from q · k.</p>
    <div class="btnrow" id="taEnd" role="group" aria-label="Sentence ending"><button data-v="full" class="pri" aria-pressed="true">… until it was full</button><button data-v="empty" aria-pressed="false">… until it was empty</button></div>
    <div class="att-row" id="taRow"></div>
    <div class="ctl"><label for="taS">Scores ×</label><input type="range" id="taS" min="0.2" max="4" step="0.1" value="1"><output id="taSO"></output></div>
    <div class="nlp-bars" id="taBars" aria-live="polite"></div>
    <p class="hint" id="taMsg" aria-live="polite"></p>
  </div>
  <p><b>Multi-head attention:</b> several attention heads (e.g. 12) compute in parallel with their own matrices. One head may learn pronoun references, another verb and object. The results are concatenated. <b>Positional encoding:</b> attention alone knows no order (“dog bites man” = “man bites dog”). So a position is added to every token embedding.</p>
  <p>A <b>transformer block</b> is: multi-head self-attention, then a small feed-forward network per token, each with a residual connection and layer normalization. A model stacks 6 to over 100 such blocks. Because all tokens are computed at once (not one after another as in RNNs), training spreads well over GPUs. The price: attention grows quadratically with the text length.</p>
  <div class="merk"><b>Key point</b><p>Self-attention: the query meets the keys, the softmax gives weights, the weighted sum of the values is the new embedding. So every word connects directly with every other, however far away.</p></div>

  <h3 id="trans-arch">4 · Encoder, decoder, encoder-decoder</h3>
  <p>The original transformer for translation has two parts. The <b>encoder</b> reads the whole input and builds a representation of it. The <b>decoder</b> generates the output from it token by token. Today one often uses only one part:</p>
  <div class="tablewrap"><table>
    <tr><th>Family</th><th>Sees</th><th>Training</th><th>Good for</th><th>Examples</th></tr>
    <tr><td><b>Encoder-only</b></td><td>the whole text, left and right</td><td>masked language modeling: guess hidden words</td><td>understanding: classification, NER, sentiment, semantic search, retrieval</td><td>BERT, RoBERTa, DistilBERT</td></tr>
    <tr><td><b>Decoder-only</b></td><td>only the tokens before (causal mask)</td><td>next-token prediction</td><td>generating: chat, answering questions, summarizing, code, reasoning</td><td>GPT, Claude, Llama, Gemini, Mistral</td></tr>
    <tr><td><b>Encoder-decoder</b></td><td>encoder everything, decoder what it has so far plus the encoder (cross-attention)</td><td>text to text</td><td>translating, summarizing with a fixed input</td><td>T5, BART, Marian</td></tr>
  </table></div>
  <p>Neither training task needs <b>labels</b>: the target is in the text itself (self-supervised). That is why you can pretrain on half the internet.</p>
  <pre><code>Masked LM (BERT):     "The cat sat on the [MASK] and fell asleep."  →  mat (0.41), sofa (0.22), …
Next token (GPT):     "The coffee this morning is very"  →  hot (0.38), strong (0.26), …</code></pre>

  <h3 id="trans-llm">5 · Large language models</h3>
  <p>A <b>large language model</b> (LLM) is a decoder transformer with billions of parameters, pretrained on trillions of tokens. Simplified: a very good autocomplete that has learned what plausibly comes next. Because that needs grammar, facts and relationships, it can do much more than complete text.</p>
  <ol>
    <li><b>Pretraining:</b> next-token prediction on huge amounts of text. Expensive (millions, a lot of energy), done by only a few companies. Result: a <b>foundation model</b>.</li>
    <li><b>Instruction tuning</b> (supervised fine-tuning): examples of an instruction and a good answer, so the model follows tasks instead of just continuing text.</li>
    <li><b>RLHF</b> (reinforcement learning from human feedback) or related methods: people compare answers, a reward model learns their preferences, the LLM is optimized for it (helpful, honest, harmless).</li>
  </ol>
  <p><b>Generating text:</b> the model outputs a score (logit) for every token in the vocabulary, the softmax turns these into probabilities, and one token is drawn. <b>Temperature</b> and <b>top-k</b> (or top-p) control how boldly it draws.</p>
  <div class="demo" id="trSDemo">
    <div class="tag">Demo</div><h4>Temperature and top-k: “The coffee this morning is very …”</h4>
    <p class="hint">The logits are fixed. A temperature near 0 almost always takes the most likely token (deterministic, monotonous). A high temperature makes rare tokens more likely (creative, but also nonsense like <i>blue</i>). Top-k drops everything except the k best tokens.</p>
    <div class="ctl"><label for="trST">Temperature</label><input type="range" id="trST" min="0.1" max="2.5" step="0.1" value="1"><output id="trSTO"></output></div>
    <div class="ctl"><label for="trSK">Top-k</label><input type="range" id="trSK" min="0" max="8" step="1" value="0"><output id="trSKO"></output></div>
    <div class="nlp-bars" id="trSBars" aria-live="polite"></div>
    <div class="btnrow"><button type="button" class="pri" id="trSGo">Draw 10 times</button></div>
    <p class="nlp-gen" id="trSOut" aria-live="polite"></p>
  </div>
  <div class="falle"><b>Limits of LLMs</b><p><b>Hallucinations:</b> the model generates plausible text, not checked facts, and so sometimes invents sources, numbers or quotes. <b>Bias</b> from the training data. <b>Knowledge cutoff:</b> it does not know what happened after training unless you give it in the prompt (retrieval augmented generation, topic on 08.01.). <b>Cost and privacy:</b> API calls cost per token, and confidential data does not belong unchecked with a third-party provider.</p></div>

  <h3 id="trans-transfer">6 · Transfer learning with transformers</h3>
  <p>As with the <a href="#cnn-transfer">CNN</a>, the valuable part is the pretrained model. You rarely train a transformer yourself. Instead you pick the smallest stage that is enough:</p>
  <div class="tablewrap"><table>
    <tr><th>Stage</th><th>Labels</th><th>How</th></tr>
    <tr><td><b>Zero-shot</b></td><td>none</td><td>A ready pipeline (e.g. sentiment) or zero-shot classification: an NLI model checks whether “This text is about {label}” fits the text. Or an LLM with a prompt.</td></tr>
    <tr><td><b>Embeddings + head</b></td><td>a few hundred</td><td>A sentence transformer as a fixed feature extractor, logistic regression on top. Fast, possible on a CPU.</td></tr>
    <tr><td><b>Few-shot: SetFit</b></td><td>8 to 64 per class</td><td>A sentence transformer is fine-tuned contrastively with sentence pairs (same class → close, different → far), then a classification head. Surprisingly good with very few labels, without prompts.</td></tr>
    <tr><td><b>Fine-tuning</b></td><td>thousands</td><td>Train the whole model (e.g. BERT) further with a new head and a small learning rate (about 2e-5) for 2 to 4 epochs. With LLMs usually only small extra matrices (LoRA, topic on 08.01.).</td></tr>
  </table></div>
  <pre><code>from setfit import SetFitModel, Trainer, TrainingArguments
model = SetFitModel.from_pretrained("sentence-transformers/paraphrase-mpnet-base-v2")
trainer = Trainer(model=model, args=TrainingArguments(num_epochs=1), train_dataset=train_ds)   # columns text, label
trainer.train()
model.predict(["The battery dies after one hour."])</code></pre>

  <h3 id="trans-hf">7 · Hugging Face in practice</h3>
  <p>The <b>Hugging Face Hub</b> has over two million models. The <code>transformers</code> library loads any of them in a few lines. The simplest level is the <code>pipeline</code>: tokenizer, model and post-processing in one.</p>
  <pre><code>from transformers import pipeline
clf = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
clf("The plot was not bad at all.")          # [{'label': 'POSITIVE', 'score': 0.9...}]

ner = pipeline("ner", aggregation_strategy="simple")
ner("Elena works at HSLU in Lucerne.")        # PER, ORG, LOC

zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
zs("My card was charged twice.", candidate_labels=["billing", "delivery", "technical issue"])</code></pre>
  <p><b>Choosing a model:</b> filter by task (“Text Classification”, “Token Classification” …), language (for German a multilingual or German model), size and licence. The <b>model card</b> says what the model was trained on and where it is weak. Then compare two or three candidates on your own validation data, do not choose by downloads or benchmark. <b>Looking at attention:</b> with <code>bertviz</code> you can display the attention weights of every head of a real model.</p>

  <h3 id="trans-best">8 · Best practices</h3>
  <div class="grid2">
    <div class="sb"><h4>Best possible quality</h4><ul>
      <li>TF-IDF baseline first, so you know what the transformer adds</li>
      <li>Staircase: zero-shot → embeddings + head → SetFit → fine-tuning</li>
      <li>With LLMs: a prompt with a clear task, context and examples, compared systematically on fixed test cases</li>
      <li>Use the model’s tokenizer and preprocessing, mind the maximum length</li>
      <li>Choose on your own data, read the model card and the licence</li>
    </ul></div>
    <div class="sb"><h4>Cost and risks</h4><ul>
      <li>Optimize cost only once the quality is right</li>
      <li>Smaller models, distillation (a small model learns from the big one), quantization (8 or 4 bit)</li>
      <li>Check answers for hallucinations and bias, ask for sources</li>
      <li>No confidential data unchecked to third-party APIs</li>
      <li>Note the seed, model version and prompt: results should be reproducible</li>
    </ul></div>
  </div>
  <div class="merk"><b>Key point</b><p>Self-attention gives every token context. Encoders understand, decoders generate. In practice take a pretrained model and adapt it only as far as validation demands.</p></div>
`,
  quiz: [
    { q: `What do TF-IDF and Word2Vec lack that the transformer solves?`, a: `<b>Context</b>: every word has a fixed vector (or a count), whatever the sentence. Self-attention gives every token a vector that depends on the whole sentence.`, k: [['context', 'context'], ['self-attention', 'attention']], c: [`Context: the same vector in every sentence`, `Speed: both are too slow`, `The word count`, `A vocabulary`] },
    { q: `Why do transformers split text into subwords rather than whole words?`, a: `Whole words would give a huge vocabulary and unknown words (names, typos, new forms). With subwords the vocabulary stays fixed (30,000 to 200,000), and every word can be built from parts.`, c: [`Fixed vocabulary and no unknown words`, `Because letters carry more meaning`, `So that stopwords disappear`, `Because GPUs can only compute short words`] },
    { q: `Why must you use the model’s tokenizer?`, a: `The model has learned what every token ID means. Another tokenizer gives other IDs, and the model sees nonsense.`, c: [`Another tokenizer gives other IDs`, `Otherwise the text is too long`, `Because the tokenizer removes stopwords`, `It does not matter, all tokenizers are the same`] },
    { q: `What is the difference between a static and a contextual embedding?`, a: `Static (Word2Vec): one vector per word, always the same. Contextual (BERT): one vector per token, different per sentence, e.g. for <i>bank</i> by the river and at the stock exchange.`, c: [`Static: one vector per word; contextual: different per sentence`, `Static is larger than contextual`, `Contextual means the vectors are set by hand`, `There is no difference`] },
    { q: `What do you use sentence transformers for?`, a: `To represent whole sentences as vectors so that the same meaning lies close: semantic search, finding duplicates, clustering, retrieval for RAG, features for a simple classifier.`, c: [`Semantic search, similarity, clustering, features`, `Generating images`, `Translating text`, `Removing stopwords`] },
    { q: `What do query, key and value do in self-attention?`, a: `The <b>query</b> says what a token looks for, the <b>key</b> what a token offers. q · k gives the score, a softmax the weights. The new embedding is the weighted sum of the <b>values</b>.`, k: [['query looks for', 'query', 'look'], ['key offers', 'key'], ['weighted sum of values', 'value', 'sum']], c: [`Query looks for, key offers, weighted sum of the values`, `Query, key and value are three words in the sentence`, `Key looks for, query offers, value is the loss`, `They are three layers of a CNN`] },
    { q: `What is the formula of scaled dot-product attention, and what is √d_k for?`, a: `<code>softmax(Q · Kᵀ / √d_k) · V</code>. The division keeps the scores small. Otherwise the softmax would return almost only 0 and 1 with many dimensions, and the gradients would vanish.`, c: [`<code>softmax(QKᵀ/√d_k)·V</code>; √d_k prevents a too sharp softmax`, `<code>QKᵀ + V</code>; √d_k is the learning rate`, `<code>softmax(V)·QK</code>; √d_k counts the heads`, `<code>Q·K·V</code>; √d_k is the batch size`] },
    { q: `Why does a transformer need a positional encoding?`, a: `Attention alone ignores the order: “dog bites man” and “man bites dog” would give the same. The added position brings the order back.`, c: [`Attention alone knows no order`, `To make the text shorter`, `To mark stopwords`, `To make the model compute faster`] },
    { q: `What does multi-head attention bring?`, a: `Several heads compute in parallel with their own matrices and can learn different kinds of relations (e.g. pronouns, verb–object). The results are concatenated.`, c: [`Different heads learn different relations`, `More heads means fewer parameters`, `Every head reads a different sentence`, `It makes the model deterministic`] },
    { q: `What is the drawback of attention for long texts?`, a: `Every token looks at every other: compute time and memory grow quadratically with the text length. That is why there is a maximum context length.`, c: [`Cost grows quadratically with the length`, `Attention forgets the start of the text`, `Long texts need labels`, `There is no drawback`] },
    { q: `Encoder-only, decoder-only, encoder-decoder: what is each family good for?`, a: `<b>Encoder</b> (BERT): understanding, i.e. classification, NER, search. <b>Decoder</b> (GPT, Claude, Llama): generating, i.e. chat, answers, code. <b>Encoder-decoder</b> (T5, BART): text to text such as translating and summarizing.`, k: [['encoders understand', 'understand', 'classification'], ['decoders generate', 'generat'], ['encoder-decoder translate', 'translat', 'summar']], c: [`Encoders understand, decoders generate, encoder-decoders translate`, `Encoders generate, decoders understand`, `All three can only classify`, `Encoders for images, decoders for text, encoder-decoders for audio`] },
    { q: `Which task are BERT and GPT pretrained on, and why do they need no labels?`, a: `BERT: masked language modeling (guess hidden words). GPT: next-token prediction. The target is in the text itself (self-supervised), so any amount of unlabelled text is enough.`, c: [`BERT: masked LM, GPT: next token; the target is in the text`, `Both with sentiment labels`, `BERT: next token, GPT: masked LM; with labels from people`, `Both with image captions`] },
    { q: `Which three stages does a chat LLM go through?`, a: `<b>Pretraining</b> (next token on huge amounts of text, foundation model), <b>instruction tuning</b> (examples of instruction and answer) and <b>RLHF</b> (people compare answers, a reward model steers training).`, c: [`Pretraining, instruction tuning, RLHF`, `Tokenization, stemming, lemmatization`, `Train, validation, test`, `Encoder, decoder, cross-attention`] },
    { q: `What happens at a temperature near 0 and at a high temperature?`, a: `Near 0: almost always the most likely token (deterministic, monotonous). High: flatter distribution, rare tokens become more likely (more creative, more nonsense).`, c: [`Near 0 deterministic, high more varied and confused`, `Near 0 creative, high deterministic`, `Temperature only changes the text length`, `Temperature changes the model weights`] },
    { q: `What is a hallucination, and why does it happen?`, a: `The LLM invents plausible but false facts, sources or numbers. It is trained to produce likely text, not checked facts.`, c: [`Invented, plausible facts, because the model produces likely text`, `An error in the tokenizer`, `When the temperature is 0`, `When the model has too few parameters, never with big models`] },
    { q: `You have 20 labelled examples per class. Which stage do you try?`, a: `Zero-shot as a comparison, then <b>SetFit</b>: a sentence transformer is fine-tuned contrastively with sentence pairs, then a classification head. 20 examples are too few for full fine-tuning.`, c: [`SetFit (after a zero-shot comparison)`, `Train a transformer from scratch`, `Fine-tune all of BERT for 50 epochs`, `A bigram model`] },
    { q: `How does zero-shot classification with an NLI model work?`, a: `For every label a hypothesis is formed (“This text is about billing.”). The model checks how well it follows from the text. The label with the highest score wins, without any training.`, c: [`One hypothesis per label, the model checks whether it follows from the text`, `The model guesses at random`, `It needs one training example per label`, `It counts words like TF-IDF`] },
    { q: `How do you lower the cost of a transformer system, and when?`, a: `Only once the quality is right: a smaller model, distillation (a small model learns from the big one), quantization (8 or 4 bit), batching. Measure latency and cost.`, c: [`Once the quality is reached: smaller, distillation, quantization`, `Right at the start, the smallest model unchecked`, `With a higher temperature`, `With longer prompts`] },
  ],
});

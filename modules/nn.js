/* Module: Neural Networks (Modul 3, Einführung). Content lives in the html field; the demos live in assets/demos-nn.js. */
(function () {
  LernApp.register({
    id: 'nn',
    order: 92,
    nav: 'Neural Networks',
    title: `Neural Networks: Einführung`,
    kicker: `Modul 3 · Neural Networks · Fr 13. und Sa 14.11.`,
    summary: `Neuron, Activation Functions, Backpropagation, Optimizer, Dropout, Early Stopping`,
    html: `  <p>Ein Neural Network ist nichts Neues, sondern ein Stapel aus Bausteinen, die du schon kennst: Jedes Neuron rechnet wie die <a href="#klass-modelle">logistische Regression</a> eine gewichtete Summe, die Gewichte werden mit <a href="#ml-gd">Gradient Descent</a> gelernt, und über Erfolg entscheidet wie bisher die Validation. Neu sind die <b>vielen Schichten</b> und die Frage, wie der Gradient bis zur ersten Schicht gelangt (Backpropagation).</p>
  <p class="note">Dieses Kapitel deckt die Einführung ab (Perceptron bis Regularisierung). Bilder und CNNs folgen im Kapitel <a href="#cnn">Convolutional Neural Networks</a>. Die Demos laufen im Browser mit einem kleinen, selbst gerechneten Netz, die Keras-Codeblöcke am Schluss dagegen nicht.</p>

  <h3 id="nn-ablauf">Der ganze Ablauf auf einen Blick</h3>
  <p>Der Ablauf ist derselbe wie beim <a href="#ml-ablauf">Supervised Learning</a>. Neu ist der Trainings-Loop in der Mitte: Vorhersagen, Fehler messen, Gradienten rückwärts berechnen, Gewichte anpassen, und das viele Male.</p>
  <p class="hint">Klicke auf einen Schritt in der Grafik: Darunter klappt die Erklärung auf, mit Links zu den passenden Stellen im Kapitel.</p>
  <figure class="fig ab-fig" id="nnFlowFig">
    <div class="ab-scroll">
    <svg viewBox="0 0 680 650" role="img" aria-label="Ablauf eines Neural-Network-Projekts: Daten vorbereiten, Architektur wählen, Loss und Optimizer festlegen, dann der Trainings-Loop aus Forward pass, Loss, Backpropagation und Update, danach Validation prüfen mit Tuning-Schleife und zum Schluss einmal testen">
      ${LernApp.nnFlow({
        aria: 'Schritt %: Erklärung aufklappen',
        steps: [
          ['Daten vorbereiten', 'Train, Validation, Test; skalieren'],
          ['Architektur wählen', 'Hidden Layers, Neuronen, Activation'],
          ['Loss und Optimizer', 'Cross-Entropy oder MSE, Adam, Learning Rate'],
          ['Forward Pass', 'Eingabe durch das Netz bis zur Vorhersage ŷ'],
          ['Loss berechnen', 'Abstand zwischen ŷ und der richtigen Antwort y'],
          ['Backpropagation', 'Gradienten von hinten nach vorn'],
          ['Parameter aktualisieren', 'w ← w − α · ∂L/∂w'],
          ['Validation prüfen', 'Loss-Kurven, Overfitting?'],
          ['Einmal testen', 'Testset, erst ganz am Schluss'],
        ],
        loopA: ['pro Mini-Batch,', 'viele Epochs'],
        loopB: ['Tuning:', 'andere Architektur,', 'andere Hyperparameter'],
      })}
    </svg>
    </div>
    <div class="ab-detail" id="nbDetail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Schliessen">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>Die Schritte 4 bis 7 (orange gestrichelt, innen) laufen für jeden Mini-Batch, alle Batches zusammen sind eine Epoch. Der äussere Loop ist das Tuning: Du vergleichst Setups auf der Validation. Das Testset (orange) wird nicht zum Wählen benutzt.</figcaption>
  </figure>

  <h3 id="nn-konzept">Das Hauptkonzept: Input, Hidden Layers, Backpropagation</h3>
  <p>Jedes Neural Network besteht aus <b>drei Teilen</b> und einer Lernschleife. Die Grafik zeigt ein kleines Netz mit 2 Eingängen, zwei Hidden Layers zu je 3 Neuronen und 2 Ausgängen (nach der Kursfolie «Error Analysis»).</p>
  <ul>
    <li><b>Input Layer:</b> nimmt die Rohwerte entgegen (Pixel, Preise, Messwerte) und reicht sie weiter. Hier wird nichts gelernt.</li>
    <li><b>Hidden Layers:</b> rechnen je Neuron eine gewichtete Summe und eine Activation Function. Jede Schicht baut aus den Merkmalen der vorherigen neue, abstraktere Merkmale (Pixel → Kanten → Formen → Ziffer).</li>
    <li><b>Output Layer:</b> liefert die Vorhersage <code>ŷ</code>. Sie wird mit der richtigen Antwort <code>y</code> verglichen, die Loss <code>L</code> misst die Abweichung.</li>
    <li><b>Backpropagation:</b> der Rückweg. Aus der Loss wird für <i>jedes</i> Gewicht berechnet, wie es den Fehler beeinflusst hat; danach wird jedes Gewicht ein kleines Stück korrigiert.</li>
  </ul>
  <p class="hint">Klicke auf einen Teil der Grafik: Die Erklärung öffnet sich darunter.</p>
  <figure class="fig ab-fig" id="nnConceptFig">
    <div class="ab-scroll">
    <svg viewBox="0 0 760 345" role="img" aria-label="Aufbau eines Neural Networks: Input Layer, zwei Hidden Layers, Output Layer mit ŷ und y, Loss, Forward pass nach rechts und Backpropagation nach links">
      ${LernApp.nnConcept({
        aria: 'Teil «%»: Erklärung öffnen',
        parts: { in: 'Input Layer', h1: 'Hidden Layer 1', h2: 'Hidden Layer 2', out: 'Output Layer', loss: 'Loss', fw: 'Forward Pass', bp: 'Backpropagation' },
        fw: 'Forward Pass: x → z1 → a1 → z2 → a2 → z3 → ŷ',
        bp: 'Backpropagation: ∂J/∂W₂ → ∂J/∂W₁ → ∂J/∂W₀',
      })}
    </svg>
    </div>
    <div class="ab-detail" id="nnConDetail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Schliessen">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>Blau: der Weg der Daten nach vorne (Forward Pass). Orange gestrichelt: der Weg des Fehlers nach hinten (Backpropagation). Die Formel unten ist die Loss über alle <code>n</code> Beispiele, <code>W</code> sind alle Gewichte des Netzes.</figcaption>
  </figure>
  <p>In Formeln, Schicht für Schicht (<code>f</code> ist die Activation Function, <code>g</code> die der Ausgabe):</p>
  <pre><code>z1 = W₀·x  + b₀      a1 = f(z1)
z2 = W₁·a1 + b₁      a2 = f(z2)
z3 = W₂·a2 + b₂      ŷ  = g(z3)
J(W) = 1/n · Σ L(ŷᵢ, yᵢ)      # Loss über alle Beispiele</code></pre>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Ein Zahlenbeispiel von Hand</h4>
  <p>Netz mit 2 Eingängen, 2 Hidden-Neuronen (ReLU) und 1 Ausgang (Sigmoid). Eingabe <code>x = (1.0, 0.5)</code>, richtige Klasse <code>y = 1</code>, Learning Rate <code>α = 0.1</code>. Gewichte: Hidden Layer <code>W₀ = [[0.4, 0.2], [−0.3, 0.8]]</code>, <code>b₀ = (0, 0.1)</code>; Ausgabe <code>W₁ = (0.6, −0.5)</code>, <code>b₁ = 0.1</code>.</p>
  <pre><code># 1 · Forward pass
z1 = (0.4·1.0 + 0.2·0.5 + 0,   −0.3·1.0 + 0.8·0.5 + 0.1) = (0.5, 0.2)
a1 = ReLU(z1) = (0.5, 0.2)
z2 = 0.6·0.5 − 0.5·0.2 + 0.1 = 0.3          ŷ = sigmoid(0.3) = 0.574

# 2 · Loss
L = −log(0.574) = 0.554

# 3 · Backpropagation (Kettenregel, von hinten nach vorne)
δ_out = ŷ − y = −0.426                      # Sigmoid + Cross-Entropy
∂L/∂W₁ = δ_out · a1 = (−0.213, −0.085)      ∂L/∂b₁ = −0.426
δ_hid  = δ_out · W₁ · ReLU'(z1) = (−0.255, 0.213)   # Fehler nach hinten gereicht
∂L/∂W₀ = δ_hid · xᵀ = [[−0.255, −0.128], [0.213, 0.106]]

# 4 · Update  (w ← w − α · ∂L/∂w)
W₁ = (0.621, −0.491)   b₁ = 0.143
W₀ = [[0.426, 0.213], [−0.321, 0.789]]   b₀ = (0.026, 0.079)

# Nochmal vorwärts: ŷ = 0.602, Loss = 0.507  (vorher 0.554)</code></pre>
  <p>Ein einziger Schritt hat die Loss gesenkt. Das Training wiederholt genau das für tausende Mini-Batches; die <a href="#nsDemo">Demo in Abschnitt 3</a> lässt dich jede Phase einzeln anklicken.</p>
  <div class="merk"><b>Merksatz</b><p>Vorwärts rechnet das Netz eine Vorhersage, die Loss misst den Fehler, rückwärts verteilt Backpropagation den Fehler als Gradient auf jedes Gewicht, und der Optimizer korrigiert die Gewichte. Diese Schleife ist das ganze Lernen.</p></div>

  <h3 id="nn-neuron">1 · Vom Neuron zum Netz</h3>
  <p>Ein künstliches Neuron macht zwei Dinge. Es bildet eine gewichtete Summe seiner Eingaben plus <b>Bias</b>, <code>z = w1·x1 + w2·x2 + … + b</code>, und schickt sie durch eine <b>Activation Function</b>: <code>a = f(z)</code>. Die lineare Regression ist ein Neuron mit <code>f(z) = z</code>, die logistische Regression ein Neuron mit Sigmoid.</p>
  <div class="tablewrap"><table>
    <tr><th>Activation</th><th>Formel</th><th>Bereich</th><th>Merke</th></tr>
    <tr><td><b>Sigmoid</b></td><td><code>1 / (1 + e^(−z))</code></td><td>0 bis 1</td><td>Saturiert bei grossem |z| (Steigung fast 0). Heute vor allem in der Ausgabe bei 2 Klassen.</td></tr>
    <tr><td><b>Tanh</b></td><td><code>tanh(z)</code></td><td>−1 bis 1</td><td>Um 0 zentriert, saturiert aber ebenfalls.</td></tr>
    <tr><td><b>ReLU</b></td><td><code>max(0, z)</code></td><td>0 bis ∞</td><td>Standard in Hidden Layers: schnell, saturiert für z &gt; 0 nicht. Für z &lt; 0 ist die Steigung 0, das Neuron kann «sterben».</td></tr>
    <tr><td><b>Leaky ReLU</b></td><td><code>z</code>, sonst <code>0.01·z</code></td><td>−∞ bis ∞</td><td>Kleine Steigung für z &lt; 0, das Neuron stirbt nicht ganz.</td></tr>
    <tr><td><b>Linear</b></td><td><code>z</code></td><td>−∞ bis ∞</td><td>Ausgabe bei Regression.</td></tr>
    <tr><td><b>Softmax</b></td><td><code>e^(zi) / Σ e^(zj)</code></td><td>0 bis 1, Summe 1</td><td>Ausgabe bei mehreren Klassen: eine Wahrscheinlichkeit pro Klasse.</td></tr>
  </table></div>
  <div class="demo" id="nnActDemo">
    <div class="tag">Demo</div><h4>Ein Neuron und seine Activation Function</h4>
    <p class="hint">Wähle eine Activation Function und schiebe Eingabe, Gewicht und Bias. Der orange Punkt ist das Neuron: Er sitzt bei <code>z = w·x + b</code> auf der Kurve. Gestrichelt ist die Steigung, also das Signal, das beim Training zurückfliesst.</p>
    <div class="btnrow" id="nnActBtns" role="group" aria-label="Activation Function"><button data-a="sigmoid" class="pri" aria-pressed="true">Sigmoid</button><button data-a="tanh" aria-pressed="false">Tanh</button><button data-a="relu" aria-pressed="false">ReLU</button><button data-a="leaky" aria-pressed="false">Leaky ReLU</button><button data-a="linear" aria-pressed="false">Linear</button></div>
    <svg class="plot" id="nnActSvg" viewBox="0 0 320 190" role="img" aria-label="Kurve der gewählten Activation Function mit dem Neuron als Punkt"></svg>
    <div class="ctl"><label for="nnActX">Eingabe x</label><input type="range" id="nnActX" min="-3" max="3" step="0.1" value="1"><output id="nnActXO"></output></div>
    <div class="ctl"><label for="nnActW">Gewicht w</label><input type="range" id="nnActW" min="-3" max="3" step="0.1" value="1.5"><output id="nnActWO"></output></div>
    <div class="ctl"><label for="nnActB">Bias b</label><input type="range" id="nnActB" min="-3" max="3" step="0.1" value="0"><output id="nnActBO"></output></div>
    <div class="stats"><span>z = w·x + b <b id="nnActZ"></b></span><span>a = f(z) <b id="nnActA"></b></span><span>Steigung f′(z) <b id="nnActD"></b></span></div>
    <p class="hint" id="nnActMsg"></p>
  </div>
  <div class="merk"><b>Merksatz</b><p>Ohne nicht-lineare Activation Functions wäre ein Netz mit beliebig vielen Schichten nur eine einzige lineare Funktion, denn <code>W2·(W1·x) = (W2·W1)·x</code>. Erst die Nicht-Linearität erlaubt gekrümmte Grenzen.</p></div>

  <h3 id="nn-arch">2 · Architektur: Schichten und Parameter</h3>
  <p>Neuronen nebeneinander bilden eine <b>Schicht (Layer)</b>, Schichten hintereinander ein Netz. Die Eingabe-Schicht (Input Layer) reicht nur die Werte weiter, dazwischen liegen die <b>Hidden Layers</b>, am Ende die Ausgabe-Schicht (Output Layer). Sind alle Neuronen einer Schicht mit allen der nächsten verbunden, heisst das Netz <i>fully connected</i> oder <i>Multilayer Perceptron</i> (MLP); in Keras ist das <code>Dense</code>.</p>
  <p>Jede Verbindung hat ein Gewicht, jedes Neuron einen Bias. Eine <code>Dense</code>-Schicht mit <code>n_in</code> Eingängen und <code>n_out</code> Neuronen hat daher <code>(n_in + 1) · n_out</code> Parameter. Die Ausgabe-Schicht hängt von der Aufgabe ab:</p>
  <div class="tablewrap"><table>
    <tr><th>Aufgabe</th><th>Neuronen in der Ausgabe</th><th>Activation</th><th>Loss</th></tr>
    <tr><td>2 Klassen (Betrug ja/nein)</td><td>1</td><td>Sigmoid</td><td>Binary Cross-Entropy</td></tr>
    <tr><td>k Klassen (Ziffern 0 bis 9)</td><td>k</td><td>Softmax</td><td>Cross-Entropy</td></tr>
    <tr><td>Zahl (Preis)</td><td>1</td><td>Linear</td><td>MSE oder MAE</td></tr>
  </table></div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Warum mehrere Neuronen und Schichten?</h4>
  <p>Ein einzelnes Neuron mit ReLU ist ein «Knick»: flach, dann eine Gerade. Eine Hidden Layer mit <code>N</code> Neuronen addiert <code>N</code> solche Knicke, jeder mit eigener Lage (Bias), Steigung (Gewicht) und Gewichtung im Ausgang. Damit lässt sich jede glatte Kurve beliebig genau annähern (<i>Universal Approximation Theorem</i>). Mehr Schichten erreichen das oft mit weniger Neuronen, weil spätere Schichten die Muster der früheren wiederverwenden.</p>
  <div class="demo" id="nuDemo">
    <div class="tag">Demo</div><h4>Eine Kurve aus ReLU-Knicken</h4>
    <p class="hint">Wähle eine Zielkurve und erhöhe die Zahl der Neuronen. Die dünnen orangen Linien sind die Beiträge der einzelnen Neuronen, die blaue Linie ist ihre Summe, also die Ausgabe des Netzes. Gestrichelt ist die Zielkurve. Die Ausgangsgewichte sind hier exakt berechnet (kleinste Quadrate), nicht trainiert: Du siehst, was die Schicht darstellen <i>kann</i>.</p>
    <div class="btnrow" id="nuBtns" role="group" aria-label="Zielkurve"><button data-t="sine" class="pri" aria-pressed="true">Sinus</button><button data-t="bump" aria-pressed="false">Glocke</button><button data-t="step" aria-pressed="false">Stufe</button></div>
    <svg class="plot" id="nuSvg" viewBox="0 0 320 190" role="img" aria-label="Zielkurve und Ausgabe eines Netzes mit einer Hidden Layer aus ReLU-Neuronen"></svg>
    <div class="ctl"><label for="nuN">Neuronen in der Hidden Layer</label><input type="range" id="nuN" min="1" max="12" step="1" value="3"><output id="nuNO"></output></div>
    <div class="stats"><span>Neuronen <b id="nuK"></b></span><span>Parameter <b id="nuPar"></b></span><span>Fehler (RMSE) <b id="nuErr"></b></span></div>
    <p class="hint" id="nuMsg"></p>
  </div>
  <div class="demo" id="npDemo">
    <div class="tag">Demo</div><h4>Parameter zählen</h4>
    <p class="hint">Stelle ein Netz zusammen. Die Startwerte (784 Eingänge, eine Hidden Layer mit 128 Neuronen, 10 Ausgänge) sind ein Netz für 28×28-Bilder von Ziffern wie in den Keras-Beispielen. Die Tabelle entspricht <code>model.summary()</code>.</p>
    <div class="ctl"><label for="npIn">Eingänge</label><input type="range" id="npIn" min="1" max="784" step="1" value="784"><output id="npInO"></output></div>
    <div class="ctl"><label for="npL">Hidden Layers</label><input type="range" id="npL" min="1" max="4" step="1" value="1"><output id="npLO"></output></div>
    <div class="ctl"><label for="npH">Neuronen je Schicht</label><input type="range" id="npH" min="1" max="256" step="1" value="128"><output id="npHO"></output></div>
    <div class="ctl"><label for="npOut">Ausgänge</label><input type="range" id="npOut" min="1" max="10" step="1" value="10"><output id="npOutO"></output></div>
    <div class="tablewrap"><table id="npTab" style="min-width:0"></table></div>
    <div class="stats"><span>Parameter gesamt <b id="npTot"></b></span><span><b id="npSplit"></b></span></div>
  </div>
  <div class="falle"><b>Falle</b><p>Mehr Parameter als Trainingsbeispiele heisst: Das Netz kann die Trainingsdaten auswendig lernen (Overfitting). Das schon kleine Beispiel oben hat über 100'000 Parameter. Wie viele Neuronen es braucht, entscheidest du über die Validation, nicht über die Anschauung.</p></div>

  <h3 id="nn-training">3 · Training: Loss, Backpropagation, Gradient Descent</h3>
  <p>Das Training ist dieselbe Schleife wie bei der linearen Regression, nur mit viel mehr Parametern:</p>
  <ol>
    <li><b>Forward Pass:</b> Eingabe Schicht für Schicht durchs Netz, <code>z = W·a + b</code>, <code>a = f(z)</code>, am Ende die Vorhersage <code>ŷ</code>.</li>
    <li><b>Loss:</b> eine Zahl, die misst, wie weit <code>ŷ</code> von der richtigen Antwort <code>y</code> entfernt ist. Bei Klassifikation Cross-Entropy, bei Regression MSE oder MAE.</li>
    <li><b>Backpropagation:</b> Mit der Kettenregel wird der Gradient der Loss nach jedem Gewicht berechnet, von der Ausgabe nach hinten. Die Zwischenergebnisse jeder Schicht werden wiederverwendet, darum ist das schnell.</li>
    <li><b>Update:</b> <code>w ← w − α · ∂L/∂w</code> mit der <b>Learning Rate</b> α, ein kleiner Schritt gegen den Gradienten.</li>
  </ol>
  <h4>Loss und Accuracy: zwei Zahlen für zwei Zwecke</h4>
  <p>Beispiel: eine Prüfung mit 4 Fragen, bei jeder gibst du an, wie sicher du dir bist. Die Spalte «p richtig» ist die Sicherheit, die du der <i>richtigen</i> Antwort gegeben hast.</p>
  <div class="tablewrap"><table>
    <tr><th>Frage</th><th>Richtig</th><th>Dein Tipp</th><th>Sicherheit auf Tipp</th><th>p richtig</th><th>Treffer</th><th>Loss <code>−log(p)</code></th></tr>
    <tr><td>1</td><td>3</td><td>3</td><td>90 %</td><td>0.90</td><td>ja</td><td>0.11</td></tr>
    <tr><td>2</td><td>7</td><td>7</td><td>51 %</td><td>0.51</td><td>ja</td><td>0.67</td></tr>
    <tr><td>3</td><td>1</td><td>4</td><td>60 %</td><td>0.10</td><td>nein</td><td>2.30</td></tr>
    <tr><td>4</td><td>5</td><td>5</td><td>80 %</td><td>0.80</td><td>ja</td><td>0.22</td></tr>
    <tr><td colspan="5"><b>Mittel</b></td><td><b>3 von 4 = 75 %</b></td><td><b>0.83</b></td></tr>
  </table></div>
  <ul>
    <li><b>Accuracy</b> zählt nur, ob der Tipp stimmt. Sie ist leicht zu lesen, springt aber nur, wenn ein Tipp von falsch auf richtig kippt, und taugt darum nicht zum Lernen.</li>
    <li><b>Loss</b> belohnt Sicherheit bei der richtigen und bestraft Sicherheit bei der falschen Antwort. Steigt die Sicherheit bei Frage 2 von 51 % auf 90 %, bleibt die Accuracy bei 75 %, die Loss sinkt aber von 0.67 auf 0.11. Diese kleinen Veränderungen geben dem Training die Richtung.</li>
  </ul>
  <div class="merk"><b>Merksatz</b><p>Das Netz lernt mit der Loss, du beurteilst mit der Accuracy. Bei Ganzzahl-Labels (<code>3</code>) nimmst du in Keras <code>sparse_categorical_crossentropy</code>, bei One-Hot-Labels (<code>[0,0,0,1,0,…]</code>) <code>categorical_crossentropy</code>; beide rechnen dasselbe <code>−log(p richtig)</code>.</p></div>
  <div class="demo" id="nsDemo">
    <div class="tag">Demo</div><h4>Ein Trainingsschritt in einem winzigen Netz</h4>
    <p class="hint">Netz mit 2 Eingängen, 2 Hidden-Neuronen (Sigmoid) und 1 Ausgang. Beispiel: <code>x = (1.0, 0.5)</code>, richtige Klasse <code>y = 1</code>. Klicke durch die vier Phasen. «Update» ändert die Gewichte wirklich, danach siehst du in «1 · Forward» die neuen Werte.</p>
    <div class="btnrow"><button id="nsB1" class="pri">1 · Forward</button><button id="nsB2">2 · Loss</button><button id="nsB3">3 · Backward</button><button id="nsB4">4 · Update</button></div>
    <pre><code id="nsOut"></code></pre>
    <div class="ctl"><label for="nsLr">Learning Rate α</label><input type="range" id="nsLr" min="0.1" max="2" step="0.1" value="0.5"><output id="nsLrO"></output></div>
    <div class="btnrow"><button id="nsTen">10 Runden trainieren</button><button id="nsReset">Zurücksetzen</button></div>
    <svg class="plot" id="nsSvg" viewBox="0 0 320 110" role="img" aria-label="Loss pro Runde, sinkt mit jedem Update"></svg>
    <div class="stats"><span>Runde <b id="nsN"></b></span><span>Vorhersage ŷ <b id="nsPred"></b></span><span>Loss <b id="nsLoss"></b></span></div>
    <p class="hint">Die Gradienten sind von Hand nach der Kettenregel gerechnet und stimmen mit numerisch berechneten Gradienten überein. Bei Sigmoid-Ausgabe mit Cross-Entropy ist der Fehler am Ausgang einfach <code>δ = ŷ − y</code>.</p>
  </div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Backpropagation genauer</h4>
  <p>Die Loss hängt über viele Zwischenschritte von jedem Gewicht ab: <code>L(ŷ(z3(a2(z2(a1(z1(W₀)))))))</code>. Die <b>Kettenregel</b> zerlegt die Ableitung in ein Produkt lokaler Ableitungen. Damit nichts doppelt gerechnet wird, läuft man von hinten nach vorne und reicht einen Fehlerterm <code>δ</code> weiter:</p>
  <pre><code>δ_out = ŷ − y                          # am Ausgang (Sigmoid/Softmax + Cross-Entropy)
δ_l   = (W_(l+1)ᵀ · δ_(l+1)) ⊙ f'(z_l)   # eine Schicht zurück: Gewichte transponiert, mal Steigung
∂L/∂W_l = δ_l · a_(l−1)ᵀ                # Gradient der Gewichte dieser Schicht
∂L/∂b_l = δ_l</code></pre>
  <p>Jede Schicht braucht dafür ihre Werte aus dem Forward Pass (<code>z</code> und <code>a</code>); darum werden sie beim Training gespeichert. Der Aufwand ist etwa so gross wie ein Forward Pass.</p>
  <p><b>Vanishing Gradients:</b> Auf dem Rückweg wird in jeder Schicht mit <code>f'(z)</code> multipliziert. Die Sigmoid hat höchstens die Steigung 0.25; nach 10 Schichten bleibt von δ weniger als <code>0.25¹⁰ ≈ 10⁻⁶</code> übrig, und die ersten Schichten lernen kaum noch. Gegenmittel: ReLU (Steigung 1 für z &gt; 0), passende Startgewichte (Xavier, He) und skalierte Eingaben.</p>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Loss je nach Aufgabe</h4>
  <p>Bei <b>Klassifikation</b> gibt die Ausgabe-Schicht Wahrscheinlichkeiten aus (Sigmoid oder Softmax), die Loss ist die <b>Cross-Entropy</b>: <code>L = −[ y·log(ŷ) + (1−y)·log(1−ŷ) ]</code> (Mittel über alle Beispiele). Bei <b>Regression</b> ist die Ausgabe linear (oder Sigmoid, wenn der Bereich begrenzt ist), die Loss ist MSE oder MAE. Warum Cross-Entropy besser zur Klassifikation passt als MSE, zeigt die Demo im Kapitel <a href="#klass">Klassifikation</a>.</p>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Startgewichte</h4>
  <p>Die Gewichte starten mit <b>kleinen Zufallswerten</b> aus einer Normalverteilung um 0, Bias oft mit 0. Alle gleich zu setzen wäre falsch: Dann bekämen alle Neuronen einer Schicht dieselben Gradienten und blieben gleich. Die Streuung zählt, damit die Signale von Schicht zu Schicht weder schwinden noch explodieren (Vanishing und Exploding Gradients). Übliche Faustregeln: <b>Xavier</b> mit Varianz <code>1/n_in</code> (für Sigmoid und Tanh) und <b>Kaiming (He)</b> mit <code>2/n_in</code> (für ReLU). Keras wählt das für dich (<code>glorot_uniform</code> als Standard).</p>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Warum das Ergebnis nicht jedes Mal gleich ist</h4>
  <p>Die Loss-Fläche eines Netzes ist stark gekrümmt, mit vielen Tälern, Plateaus und Sattelpunkten. Gradient Descent garantiert kein globales Minimum, und weil die Startgewichte zufällig sind, landet jeder Lauf woanders. In der Praxis funktioniert das trotzdem gut. Setze für vergleichbare Läufe einen <b>Seed</b> und wiederhole wichtige Vergleiche mit mehreren Seeds.</p>
  <div class="merk"><b>Merksatz</b><p>Forward Pass, Loss, Backpropagation, Update. Das Netz lernt, indem der Fehler am Ausgang rückwärts in einen Gradienten pro Gewicht zerlegt wird. Skaliere die Eingaben (z. B. <code>StandardScaler</code>, nur auf den Trainingsdaten gelernt): Sonst steht ein Gewicht für einen riesigen Zahlenbereich und Gradient Descent kommt nur mühsam voran.</p></div>

  <h3 id="nn-opt">4 · Optimizer: schneller und stabiler zum Minimum</h3>
  <p>Reiner Gradient Descent rechnet den Gradienten über <i>alle</i> Daten, bevor er einen Schritt macht. Das ist langsam. Beim <b>Mini-Batch</b>-Verfahren werden die Daten gemischt und in Päckchen der Grösse <code>batch size</code> (zum Beispiel 32) geteilt; nach jedem Päckchen gibt es ein Update. Einmal alle Päckchen durch ist eine <b>Epoch</b>. Der Gradient eines Päckchens ist etwas verrauscht, aber viel billiger.</p>
  <div class="tablewrap"><table>
    <tr><th>Optimizer</th><th>Idee</th><th>Merke</th></tr>
    <tr><td><b>SGD</b></td><td><code>w ← w − α·g</code></td><td>Einfach, aber die Learning Rate muss zur steilsten Richtung passen: Ist sie zu gross, springt er weg.</td></tr>
    <tr><td><b>Momentum</b></td><td>Gleitender Mittelwert der letzten Gradienten (Faktor 0.9)</td><td>Dämpft das Zickzack quer zum Tal und beschleunigt in Richtungen mit gleichbleibendem Gradienten.</td></tr>
    <tr><td><b>RMSProp</b></td><td>Schritt geteilt durch den gleitenden Mittelwert von <code>g²</code> (Decay 0.9)</td><td>Jeder Parameter bekommt seine eigene Schrittgrösse: Grosse Gradienten werden gebremst, kleine verstärkt.</td></tr>
    <tr><td><b>Adam</b></td><td>Momentum und RMSProp zusammen</td><td>Meist der Standard. Voreinstellung im Paper: Faktoren 0.9 und 0.999, Learning Rate 0.001.</td></tr>
  </table></div>
  <div class="demo" id="noDemo">
    <div class="tag">Demo</div><h4>Optimizer im engen Tal</h4>
    <p class="hint">Alle vier starten am Ring links oben und minimieren <code>20·x² + 0.5·y²</code>: sehr steil in x, flach in y, wie ein enges Tal. Verändere die Learning Rate und die Schritte. Pfade, die aus dem Bild springen, sind am Rand abgeschnitten.</p>
    <svg class="plot" id="noSvg" viewBox="0 0 320 240" role="img" aria-label="Pfade von SGD, Momentum, RMSProp und Adam auf einem engen Tal"></svg>
    <div class="ctl"><label for="noLr">Learning Rate</label><input type="range" id="noLr" min="0.01" max="0.15" step="0.01" value="0.05"><output id="noLrO"></output></div>
    <div class="ctl"><label for="noSteps">Schritte</label><input type="range" id="noSteps" min="5" max="60" step="1" value="40"><output id="noStepsO"></output></div>
    <div class="tablewrap"><table id="noTab" style="min-width:0"></table></div>
    <p class="hint" id="noMsg"></p>
    <p class="hint">Mit kleiner Learning Rate sind RMSProp und Adam zu langsam, weil ihr Schritt etwa so gross wie die Learning Rate bleibt, egal wie steil es ist. Mit grosser springt SGD weg. Es gibt keinen Optimizer, der immer gewinnt, aber Adam ist robust und darum der Standard.</p>
  </div>
  <p class="note">Die Folien schreiben Momentum als <code>v = β·v + (1−β)·g</code>, Keras und PyTorch rechnen <code>v = β·v + g</code> ohne den Faktor (1−β). Das ist dasselbe mit anderer Learning Rate, und die Demo benutzt die Keras-Variante.</p>

  <h3 id="nn-valid">5 · Validierung und Tuning</h3>
  <p>Auch hier gilt der Split aus dem <a href="#ml-split">Supervised Learning</a>: <b>Train</b> zum Lernen der Gewichte, <b>Validation</b> zum Vergleichen von Setups (Architektur, Hyperparameter) und <b>Test</b> einmal ganz am Schluss. Weil ein Netz lange trainiert, schaust du die Loss auf Train und Validation <b>nach jeder Epoch</b> an:</p>
  <div class="tablewrap"><table>
    <tr><th>Beide Kurven …</th><th>Bedeutung</th><th>Was tun</th></tr>
    <tr><td>hoch, nah beieinander</td><td>Underfitting: Das Netz lernt zu wenig</td><td>Grösseres Netz, länger trainieren, Learning Rate prüfen</td></tr>
    <tr><td>Train tief, Validation weit darüber oder wieder steigend</td><td>Overfitting: Das Netz lernt die Trainingsdaten auswendig</td><td>Early Stopping, Dropout, kleineres Netz, mehr Daten, Data Augmentation</td></tr>
    <tr><td>tief, nah beieinander</td><td>gute Anpassung</td><td>Auf dem Testset einmal bestätigen</td></tr>
  </table></div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Regularisierung für Netze</h4>
  <ul>
    <li><b>Dropout:</b> Beim Training werden in jedem Schritt zufällig einige Aktivierungen auf 0 gesetzt (zum Beispiel 30 %). Das Netz kann sich nicht auf einzelne Neuronen verlassen. Bei der Vorhersage sind alle Neuronen aktiv; Keras skaliert beim Training, damit die Grössenordnung gleich bleibt.</li>
    <li><b>Early Stopping:</b> Du hörst auf, wenn die Validation-Loss nicht mehr sinkt, und behältst das Modell der besten Epoch (<code>restore_best_weights=True</code>).</li>
    <li><b>Data Augmentation:</b> Aus den vorhandenen Beispielen entstehen verschobene, gedrehte oder gespiegelte Varianten (vor allem bei Bildern). Das ist künstlich mehr Trainingsdaten.</li>
    <li><b>L2 (Weight Decay):</b> bestraft grosse Gewichte, wie Ridge in der <a href="#ml-reg">Regularisierung</a>.</li>
  </ul>
  <div class="demo" id="nfDemo">
    <div class="tag">Demo</div><h4>Ein Netz trainieren: Grösse, Dropout, Learning Rate</h4>
    <p class="hint">Zwei verschränkte Halbmonde mit Rauschen: 40 Trainingspunkte (Kreise) und 200 Validationspunkte (kleine Quadrate). Das Netz hat eine ReLU-Hidden-Layer und lernt mit Adam, Mini-Batch 10, skalierte Eingaben (aus den Trainingsdaten). Die schwarze Linie in der Kurve ist die gewählte Epoch. Ändere einen Regler nach dem anderen.</p>
    <svg class="plot" id="nfSvg" viewBox="0 0 320 240" role="img" aria-label="Entscheidungsgrenze des Netzes mit Trainings- und Validationspunkten"></svg>
    <svg class="plot" id="nfCurve" viewBox="0 0 320 150" role="img" aria-label="Loss auf Training und Validation je Epoch" style="margin-top:10px"></svg>
    <div class="ctl"><label for="nfEp">Epoch</label><input type="range" id="nfEp" min="0" max="300" step="1" value="300"><output id="nfEpO"></output></div>
    <div class="ctl"><label for="nfH">Neuronen in der Hidden Layer</label><input type="range" id="nfH" min="1" max="32" step="1" value="32"><output id="nfHO"></output></div>
    <div class="ctl"><label for="nfDrop">Dropout-Rate</label><input type="range" id="nfDrop" min="0" max="0.7" step="0.1" value="0"><output id="nfDropO"></output></div>
    <div class="ctl"><label for="nfLr">Learning Rate</label><input type="range" id="nfLr" min="0" max="4" step="1" value="3"><output id="nfLrO"></output></div>
    <div class="stats"><span>Loss Training <b id="nfTr"></b></span><span>Loss Validation <b id="nfVa"></b></span><span>Accuracy Validation <b id="nfAcc"></b></span><span>bestes Minimum bei Epoch <b id="nfBest"></b></span></div>
    <p class="hint" id="nfMsg"></p>
    <p class="hint">Probiere: 32 Neuronen ohne Dropout (Overfitting, die Grenze windet sich um einzelne Punkte), dann Dropout 0.5, dann nur 4 Neuronen. Mit Learning Rate 0.1 passiert alles schneller, mit 0.001 ist nach 300 Epochs noch nichts gelernt. Die Zahlen kommen aus einem echten Lauf im Browser mit festem Seed; ein anderer Seed gäbe etwas andere Kurven.</p>
  </div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Hyperparameter</h4>
  <div class="tablewrap"><table>
    <tr><th>Hyperparameter</th><th>Wirkung</th><th>Hinweis</th></tr>
    <tr><td><b>Learning Rate</b></td><td>Schrittgrösse beim Update</td><td>Der wichtigste Regler. Zu gross: Loss springt oder explodiert. Zu klein: Training kriecht. Bei Adam oft 0.001.</td></tr>
    <tr><td><b>Batch Size</b></td><td>Beispiele je Update</td><td>Klein: verrauscht, billig. Gross: ruhiger, aber teurer. Typisch 16 bis 256.</td></tr>
    <tr><td><b>Epochs</b></td><td>Wie oft alle Daten durchlaufen werden</td><td>Mit Early Stopping hoch ansetzen und das Training selbst enden lassen.</td></tr>
    <tr><td><b>Layers und Neuronen</b></td><td>Kapazität des Netzes</td><td>Mehr Kapazität lernt komplexere Muster, aber overfittet leichter.</td></tr>
    <tr><td><b>Dropout-Rate</b></td><td>Stärke der Regularisierung</td><td>Typisch 0.2 bis 0.5.</td></tr>
    <tr><td><b>Optimizer, Activation</b></td><td>Wie gelernt wird, welche Nicht-Linearität</td><td>Adam und ReLU sind sinnvolle Startwerte.</td></tr>
  </table></div>
  <p>Gehe wie bisher vor: ein Setup ändern, auf der Validation vergleichen, das beste behalten. Weil die Startgewichte zufällig sind, schwankt auch ein gleiches Setup etwas, also vergleiche nur deutliche Unterschiede oder mehrere Seeds.</p>
  <div class="falle"><b>Falle (Testset)</b><p>Wenn du nach jeder Änderung das Testset ansiehst und danach entscheidest, ist es kein Testset mehr, sondern eine zweite Validation (siehe <a href="#klass-leakage">Data Leakage</a>). Auch Early Stopping darf nur auf der Validation entscheiden.</p></div>

  <h3 id="nn-keras">6 · Keras in der Praxis</h3>
  <p>Im Kurs baust du die Netze mit <b>Keras</b>. Die Blöcke unten sind <b>nicht ausgeführt</b>, weil TensorFlow nicht Teil der Lernapp ist; sie zeigen, wie die Begriffe dieses Kapitels in Code aussehen.</p>
  <pre><code>from tensorflow import keras

model = keras.Sequential([
    keras.layers.Input(shape=(784,)),
    keras.layers.Dense(128, activation="relu"),     # hidden layer
    keras.layers.Dropout(0.3),                      # Dropout
    keras.layers.Dense(10, activation="softmax"),   # Ausgabe: 10 Klassen
])
model.compile(optimizer=keras.optimizers.Adam(learning_rate=0.001),
              loss="sparse_categorical_crossentropy", metrics=["accuracy"])
model.summary()      # 784*128+128 + 128*10+10 = 101'770 Parameter

stop = keras.callbacks.EarlyStopping(monitor="val_loss", patience=3, restore_best_weights=True)
history = model.fit(x_train, y_train, validation_split=0.2,
                    epochs=50, batch_size=32, callbacks=[stop])
model.evaluate(x_test, y_test)    # das Testset: genau einmal</code></pre>
  <div class="tablewrap"><table>
    <tr><th>Keras</th><th>Begriff aus dem Kapitel</th></tr>
    <tr><td><code>Dense(128, activation="relu")</code></td><td>Hidden Layer mit 128 Neuronen und ReLU, <code>(784+1)·128</code> Parameter</td></tr>
    <tr><td><code>Dropout(0.3)</code></td><td>Dropout-Rate 0.3 beim Training</td></tr>
    <tr><td><code>compile(optimizer, loss)</code></td><td>Optimizer und Loss festlegen (Schritt 3)</td></tr>
    <tr><td><code>fit(..., validation_split, epochs, batch_size)</code></td><td>Trainings-Loop (Schritte 4 bis 7) mit Validation je Epoch</td></tr>
    <tr><td><code>EarlyStopping(monitor="val_loss", ...)</code></td><td>Early Stopping auf der Validation-Loss</td></tr>
    <tr><td><code>evaluate(x_test, y_test)</code></td><td>Test (Schritt 9)</td></tr>
  </table></div>
  <p>Die <b>Functional API</b> baut dasselbe Netz als Graph und erlaubt Verzweigungen. Im <b>Custom Training Loop</b> schreibst du die vier Phasen der Demo selbst:</p>
  <pre><code># Functional API
inputs = keras.Input(shape=(784,))
x = keras.layers.Dense(128, activation="relu")(inputs)
outputs = keras.layers.Dense(10, activation="softmax")(x)
model = keras.Model(inputs, outputs)

# Custom Training Loop (TensorFlow)
for x_batch, y_batch in dataset:
    with tf.GradientTape() as tape:
        y_pred = model(x_batch, training=True)                 # forward pass
        loss = loss_fn(y_batch, y_pred)                        # Loss
    grads = tape.gradient(loss, model.trainable_weights)       # Backpropagation
    optimizer.apply_gradients(zip(grads, model.trainable_weights))   # Update</code></pre>
  <h3 id="nn-methoden">7 · Übersicht: Schritte und Methoden</h3>
  <p>Alle Schritte des Ablaufs mit den Methoden, die du dort wählst, und dem passenden Keras-Aufruf. Die Nummern entsprechen der Grafik «Der ganze Ablauf auf einen Blick».</p>
  <div class="tablewrap"><table>
    <tr><th>Schritt</th><th>Methoden zur Wahl</th><th>Wann welche</th><th>Keras</th></tr>
    <tr><td><b>1 · Daten</b></td><td>Split Train/Validation/Test, <code>StandardScaler</code> oder MinMax, One-Hot für Kategorien</td><td>Scaler nur auf Train lernen. Bilder oft durch 255 teilen.</td><td><code>validation_split</code>, <code>to_categorical</code></td></tr>
    <tr><td><b>2 · Architektur</b></td><td>Dense (MLP), Zahl der Schichten und Neuronen, Activation: ReLU, Leaky ReLU, Tanh, Sigmoid, Softmax, linear</td><td>Hidden: ReLU. Ausgabe: Sigmoid (2 Klassen), Softmax (k Klassen), linear (Zahl). Start klein, dann vergrössern.</td><td><code>Sequential</code>, <code>Dense</code>, <code>Input</code></td></tr>
    <tr><td><b>3 · Loss, Optimizer</b></td><td>Loss: Binary und Categorical Cross-Entropy, MSE, MAE. Optimizer: SGD, Momentum, RMSProp, Adam</td><td>Klassifikation: Cross-Entropy. Regression: MSE (MAE robuster gegen Ausreisser). Adam mit 0.001 als Start.</td><td><code>compile(optimizer, loss, metrics)</code></td></tr>
    <tr><td><b>4 · Forward Pass</b></td><td>Mini-Batch durchs Netz: <code>z = W·a + b</code>, <code>a = f(z)</code></td><td>Batch Size 16 bis 256, Daten pro Epoch mischen.</td><td><code>model(x)</code>, <code>predict</code></td></tr>
    <tr><td><b>5 · Loss berechnen</b></td><td>Mittel der Loss über den Mini-Batch</td><td>—</td><td><code>loss_fn(y, ŷ)</code></td></tr>
    <tr><td><b>6 · Backpropagation</b></td><td>Kettenregel, Gradient je Gewicht</td><td>Läuft automatisch (Automatic Differentiation).</td><td><code>fit</code>, <code>GradientTape</code></td></tr>
    <tr><td><b>7 · Update</b></td><td><code>w ← w − α·g</code>, mit Momentum oder Adam verfeinert</td><td>Learning Rate zuerst tunen. Zu gross: Loss springt. Zu klein: kriecht.</td><td><code>optimizer.apply_gradients</code></td></tr>
    <tr><td><b>8 · Validation</b></td><td>Loss-Kurven Train und Validation, Dropout, L2, Early Stopping, Data Augmentation, anderes Setup</td><td>Kurven weit auseinander: Overfitting. Beide hoch: Underfitting.</td><td><code>history</code>, <code>Dropout</code>, <code>EarlyStopping</code></td></tr>
    <tr><td><b>9 · Test</b></td><td>Einmalige Auswertung mit Accuracy, Loss, Confusion Matrix</td><td>Erst wenn das Setup feststeht.</td><td><code>evaluate</code></td></tr>
  </table></div>
  <p class="note">Schritte 4 bis 7 laufen je Mini-Batch, alle Batches zusammen sind eine Epoch (<code>fit(epochs=…)</code>). Schritt 8 nach jeder Epoch.</p>
  <div class="merk"><b>Merksatz</b><p>Ein Neural Network ist ein Stapel von Neuronen (gewichtete Summe plus Activation Function), dessen Gewichte mit Backpropagation und einem Optimizer wie Adam gelernt werden. Gewählt wird es wie jedes Modell: auf der Validation, mit Early Stopping und Dropout gegen Overfitting, und das Testset einmal am Schluss.</p></div>

  <h3 id="nn-best">8 · Best Practices</h3>
  <p>Ergänzend zu den allgemeinen <a href="#ml-best">Best Practices aus Supervised ML</a> gilt bei Neural Networks:</p>
  <div class="bp-check">
    <div><b>Bevor du ein Netz baust</b><ul>
      <li>Eine Baseline rechnen (häufigste Klasse, logistische Regression). Bei Tabellendaten ist Gradient Boosting oft genauso gut oder besser als ein Netz.</li>
      <li>Eingaben skalieren, den Scaler nur auf den Trainingsdaten lernen.</li>
      <li>Output-Activation und Loss passend wählen: Sigmoid mit Binary Cross-Entropy, Softmax mit Cross-Entropy, linear mit MSE.</li>
    </ul></div>
    <div><b>Training</b><ul>
      <li>Klein anfangen und prüfen, ob das Netz einen einzigen Batch auswendig lernen kann. Wenn nicht, ist etwas im Code falsch.</li>
      <li>Adam mit Learning Rate 0.001 als Start, die Learning Rate als Erstes tunen.</li>
      <li>Early Stopping mit <code>restore_best_weights=True</code>. Dropout oder L2 erst, wenn die Kurven Overfitting zeigen.</li>
    </ul></div>
    <div><b>Auswerten</b><ul>
      <li>Loss-Kurven von Train und Validation immer ansehen, nicht nur die letzte Zahl.</li>
      <li>Netze streuen von Lauf zu Lauf: Seed fixieren (<code>keras.utils.set_random_seed</code>) und wichtige Vergleiche mit mehreren Seeds wiederholen.</li>
      <li>Hyperparameter auf der Validation wählen, das Testset einmal am Schluss.</li>
    </ul></div>
  </div>
  <div class="merk"><b>Merksatz</b><p>Baseline zuerst, klein anfangen, einen Batch overfitten, Learning Rate zuerst tunen, Kurven ansehen und mit Early Stopping das beste Modell behalten.</p></div>
`,
    notebooks: [
      { file: 'beispiele/08_Neuronale_Netze.ipynb', desc: `Netz von Hand in NumPy (Gradienten gegen numerische Gradienten geprüft) und mit scikit-learn: Vergleich mit Baseline und logistischer Regression, Grösse, Learning Rate, L2, Early Stopping, Loss-Kurven.` },
    ],
    quiz: [
      { q: `Welche drei Teile hat ein Neural Network, und was macht jeder?`, a: `Input Layer: nimmt die Rohwerte entgegen, lernt nichts. Hidden Layers: gewichtete Summe plus Activation Function, bauen schrittweise Merkmale. Output Layer: liefert die Vorhersage <code>ŷ</code>, die mit <code>y</code> in der Loss verglichen wird.` },
      { q: `Was berechnet Backpropagation, und womit?`, a: `Für jedes Gewicht den Gradienten der Loss, mit der Kettenregel von der Ausgabe nach hinten. Der Fehlerterm <code>δ</code> wird Schicht für Schicht zurückgereicht (<code>δ_l = (W_(l+1)ᵀ·δ_(l+1)) ⊙ f'(z_l)</code>) und mit den gespeicherten Werten des Forward Pass zum Gradienten kombiniert.` },
      { q: `Was sind Vanishing Gradients, und was hilft?`, a: `Beim Rückweg wird mit <code>f'(z)</code> multipliziert. Bei Sigmoid (höchstens 0.25) schrumpft der Gradient über viele Schichten, die ersten Schichten lernen kaum. ReLU, Xavier/He-Startgewichte und skalierte Eingaben helfen.` },
      { q: `Warum kann eine Hidden Layer eine gekrümmte Kurve darstellen?`, a: `Jedes ReLU-Neuron ist ein Knick. Die Summe vieler Knicke mit verschiedener Lage und Steigung nähert jede glatte Kurve an. Mehr Neuronen heisst genauer, aber auch mehr Parameter und mehr Overfitting-Risiko.` },
      { q: `Was passiert, wenn alle Activation Functions in den Hidden Layers linear sind?`, a: `Das ganze Netz bleibt eine einzige lineare Funktion, egal wie viele Schichten es hat (<code>W2·(W1·x) = (W2·W1)·x</code>). Erst nicht-lineare Activation Functions wie ReLU erlauben gekrümmte Grenzen.` },
      { q: `Wie viele Parameter hat eine Dense-Schicht mit 784 Eingängen und 128 Neuronen?`, a: `<code>(784 + 1) · 128 = 100'480</code>: 784·128 Gewichte plus 128 Bias.` },
      { q: `Welche Activation und welche Loss nimmst du in der Ausgabe bei 2 Klassen, bei 10 Klassen und bei einem Preis?`, a: `2 Klassen: 1 Neuron mit Sigmoid und Binary Cross-Entropy. 10 Klassen: 10 Neuronen mit Softmax und Cross-Entropy. Preis: 1 Neuron, linear, MSE oder MAE.` },
      { q: `Warum starten die Gewichte mit Zufallswerten und nicht alle bei 0?`, a: `Bei gleichen Startwerten würden alle Neuronen einer Schicht dieselben Gradienten erhalten und gleich bleiben. Zufall bricht diese Symmetrie. Die Streuung (Xavier, He) hält ausserdem die Signale stabil, damit Gradienten nicht verschwinden oder explodieren.` },
      { q: `Was sind Mini-Batch, Batch Size und Epoch?`, a: `Ein Mini-Batch ist eine Teilmenge der Trainingsdaten, nach der es ein Update gibt. Die Batch Size ist ihre Grösse. Eine Epoch ist ein Durchlauf, in dem das Netz alle Trainingsdaten einmal gesehen hat.` },
      { q: `Warum Momentum oder Adam statt reinem SGD?`, a: `Momentum mittelt die letzten Gradienten und dämpft das Zickzack. RMSProp gibt jedem Parameter eine eigene Schrittgrösse. Adam kombiniert beides und ist darum robust, wenn die Loss-Fläche steile und flache Richtungen hat.` },
      { q: `Die Training-Loss sinkt, die Validation-Loss steigt seit einigen Epochs wieder. Was bedeutet das, was tust du?`, a: `Overfitting. Early Stopping (bestes Modell beim Minimum der Validation-Loss behalten), Dropout, ein kleineres Netz, mehr Daten oder Data Augmentation.` },
      { q: `Wie arbeitet Dropout, und gilt es auch bei der Vorhersage?`, a: `Beim Training werden zufällig Aktivierungen auf 0 gesetzt (zum Beispiel 30 %). Das Netz kann sich nicht auf einzelne Neuronen verlassen. Bei der Vorhersage sind alle Neuronen aktiv.` },
      { q: `Warum skalierst du die Eingaben eines Netzes, und womit lernst du den Scaler?`, a: `Sehr verschiedene Zahlenbereiche machen Gradient Descent langsam und die Startgewichte unpassend. Der Scaler wird nur auf den Trainingsdaten gelernt (sonst Data Leakage) und danach auf Validation und Test angewendet.` },
      { q: `Warum darfst du Hyperparameter nicht am Testset wählen?`, a: `Das Testset würde indirekt mitlernen. Die Schätzung wäre zu optimistisch. Wähle auf der Validation, teste einmal ganz am Schluss.` },
      { q: `Wie gross ist ein Netz mit 25,6 Mio. Parametern in float32 ungefähr?`, a: `25,6 Mio. × 4 Bytes ≈ 102 MB, also etwa 100 MB.` },
      { q: `Was ist Catastrophic Forgetting?`, a: `Ein Netz, das nur auf neuen Daten weitertrainiert wird, verlernt, was es auf den alten Daten konnte. Gegenmittel: alte und neue Daten mischen, kleine Learning Rate, auf einem festen alten Testset prüfen.` },
      { q: `Was rechnet ein einzelnes künstliches Neuron?`, a: `Eine gewichtete Summe seiner Eingaben plus Bias, <code>z = w1·x1 + w2·x2 + … + b</code>, und schickt sie durch eine Activation Function, <code>a = f(z)</code>. Mit Sigmoid ist das genau die logistische Regression.` },
      { q: `Was wird im Input Layer gelernt?`, a: `Nichts. Er nimmt die Rohwerte entgegen und reicht sie weiter. Gewichte und Bias sitzen in den Hidden Layers und im Output Layer.`, c: [`Nichts, er reicht die Werte nur weiter`, `Die Gewichte der ersten Schicht`, `Der Bias jedes Eingangs`, `Die Skalierung der Eingaben`] },
      { q: `Welche vier Schritte hat ein Trainingsschritt eines Netzes?`, a: `Forward Pass (Vorhersage ŷ), Loss (Abstand zu y), Backpropagation (Gradient der Loss nach jedem Gewicht, mit der Kettenregel von hinten) und Update (<code>w ← w − α · ∂L/∂w</code>).`, c: [`Forward Pass`, `Loss berechnen`, `Backpropagation`, `Gewichte updaten`, `Testset auswerten`], ok: 4 },
      { q: `Warum lernt das Netz mit der Loss und nicht mit der Accuracy?`, a: `Die Accuracy springt nur, wenn ein Tipp von falsch auf richtig kippt; sie hat keine brauchbare Steigung. Die Loss belohnt schon steigende Sicherheit bei der richtigen Antwort und lässt sich ableiten. Du beurteilst danach mit der Accuracy.`, c: [`Die Accuracy ändert sich nur sprunghaft und hat keine brauchbare Steigung`, `Die Loss belohnt schon wachsende Sicherheit bei der richtigen Antwort`, `Die Accuracy lässt sich nur auf dem Testset berechnen`, `Die Loss ist immer zwischen 0 und 1`], ok: 2 },
      { q: `<code>sparse_categorical_crossentropy</code> oder <code>categorical_crossentropy</code>: Wann nimmst du welche?`, a: `<code>sparse_…</code> bei Ganzzahl-Labels (zum Beispiel <code>3</code>), <code>categorical_…</code> bei One-Hot-Labels (<code>[0, 0, 0, 1, …]</code>). Die Loss ist dieselbe, nur das Format der Labels unterscheidet sich.` },
      { q: `Warum ist das Ergebnis eines Netzes nicht bei jedem Training gleich, und was tust du dagegen?`, a: `Die Loss-Fläche hat viele Täler, Plateaus und Sattelpunkte; zufällige Startgewichte und zufällig gemischte Mini-Batches führen in verschiedene Täler. Seed fixieren (<code>keras.utils.set_random_seed</code>) und wichtige Vergleiche mit mehreren Seeds wiederholen.`, c: [`Zufällige Startgewichte und gemischte Mini-Batches`, `Die Loss-Fläche hat viele Täler und Sattelpunkte`, `Keras rundet die Gewichte zufällig`, `Die Testdaten ändern sich bei jedem Lauf`], ok: 2 },
      { q: `Was macht Early Stopping, und wozu dient <code>restore_best_weights=True</code>?`, a: `Das Training hört auf, wenn die Validation-Loss nicht mehr sinkt. <code>restore_best_weights=True</code> behält die Gewichte der besten Epoch statt der letzten.` },
      { q: `Welche Regularisierungen gibt es für Netze?`, a: `Dropout (zufällig Aktivierungen auf 0), Early Stopping (bei der besten Validation-Loss aufhören), Data Augmentation (künstlich mehr Trainingsdaten) und L2 bzw. Weight Decay (Strafe für grosse Gewichte).`, c: [`Dropout`, `Early Stopping`, `Data Augmentation`, `L2 (Weight Decay)`, `Mehr Neuronen pro Schicht`], ok: 4 },
      { q: `Was ist ein sinnvoller erster Test, bevor du ein Netz lange trainierst?`, a: `Klein anfangen und prüfen, ob das Netz einen einzigen Batch auswendig lernen kann (Loss gegen 0). Schafft es das nicht, ist etwas im Code falsch.` },
      { q: `Womit startest du beim Optimizer, und welchen Hyperparameter tunst du zuerst?`, a: `Adam mit Learning Rate 0,001 als Start; die Learning Rate tunst du als Erstes.`, c: [`Adam mit Learning Rate 0,001, zuerst die Learning Rate tunen`, `SGD mit Learning Rate 1, zuerst die Zahl der Schichten tunen`, `Adam mit Learning Rate 0,1, zuerst den Dropout tunen`, `RMSProp, zuerst die Batch Size tunen`] },
      { q: `Du schaust nach jeder Änderung auf das Testset und entscheidest danach. Was ist das Problem?`, a: `Dann ist es kein Testset mehr, sondern eine zweite Validation: Die Wahl passt sich an den Test an, und die Schätzung am Schluss ist zu optimistisch (Data Leakage). Hyperparameter nur auf der Validation wählen, das Testset einmal am Schluss.` },
      { q: `Neural Network oder Gradient Boosting: Was ist bei Tabellendaten oft die bessere erste Wahl?`, a: `Gradient Boosting ist bei Tabellendaten oft genauso gut oder besser als ein Netz, braucht keine Skalierung und weniger Tuning. Netze lohnen sich vor allem bei Bildern, Text und Audio.` },
    ],
    init() {
      LernApp.demos.nn();
      // Clickable figures: click a part to open its explanation (same pattern as the other chapters)
      const t=LernApp.t;
      function wire(fig,S){
        if(!fig)return;
        const panel=fig.querySelector('.ab-detail'),steps=fig.querySelectorAll('.ab-step');
        let cur=null;
        function close(){
          panel.hidden=true;cur=null;
          steps.forEach(function(g){g.classList.remove('on');g.setAttribute('aria-expanded','false')});
        }
        function open(k){
          if(cur===k){close();return}
          const d=S[k];if(!d)return;
          cur=k;
          panel.querySelector('.ab-dh b').textContent=d[0];
          panel.querySelector('.ab-db').innerHTML=d[1];
          panel.querySelector('.ab-dl').innerHTML=d[2].map(function(l){return '<a href="'+l[1]+'">'+l[0]+' →</a>'}).join('');
          panel.hidden=false;
          steps.forEach(function(g){const on=g.getAttribute('data-s')===k;g.classList.toggle('on',on);g.setAttribute('aria-expanded',on?'true':'false')});
        }
        steps.forEach(function(g){
          g.addEventListener('click',function(){open(g.getAttribute('data-s'))});
          g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(g.getAttribute('data-s'))}});
        });
        panel.querySelector('.ab-x').addEventListener('click',close);
      }
      wire(document.getElementById('nnFlowFig'),(function(){
        return {
          '1':[t('1 · Daten vorbereiten','1 · Prepare the data'),t('Wie beim Supervised Learning: Aufteilen in <b>Train</b> (Gewichte lernen), <b>Validation</b> (Setups vergleichen) und <b>Test</b> (einmal am Schluss). Eingaben skalieren, zum Beispiel mit <code>StandardScaler</code>, nur auf Train gelernt. Kategorien als One-Hot. Netze reagieren empfindlich auf sehr verschiedene Zahlenbereiche.','As in supervised learning: split into <b>train</b> (learn the weights), <b>validation</b> (compare setups) and <b>test</b> (once at the end). Scale the inputs, for example with <code>StandardScaler</code>, learned on train only. Categories as one-hot. Networks are sensitive to very different number ranges.'),[[t('Train, Validation, Test','Train, validation, test'),'#ml-split'],[t('Skalieren','Scaling'),'#ml-scaling']]],
          '2':[t('2 · Architektur wählen','2 · Choose the architecture'),t('Wie viele <b>Hidden Layers</b> und Neuronen, welche <b>Activation Function</b>: ReLU ist der Standard in Hidden Layers. Die Ausgabe hängt von der Aufgabe ab: Sigmoid (2 Klassen), Softmax (mehrere Klassen), linear (Zahl). Zähle die Parameter, <code>(n_in + 1) · n_out</code> je Schicht.','How many <b>hidden layers</b> and neurons, which <b>activation function</b>: ReLU is the default in hidden layers. The output depends on the task: sigmoid (2 classes), softmax (several classes), linear (a number). Count the parameters, <code>(n_in + 1) · n_out</code> per layer.'),[[t('Vom Neuron zum Netz','From neuron to network'),'#nn-neuron'],[t('Parameter zählen','Count parameters'),'#nn-arch']]],
          '3':[t('3 · Loss und Optimizer','3 · Loss and optimizer'),t('Die <b>Loss</b> misst den Fehler: Cross-Entropy bei Klassifikation, MSE oder MAE bei Regression. Der <b>Optimizer</b> bestimmt, wie aus dem Gradienten ein Update wird: Adam ist ein guter Start. Dazu die Hyperparameter <b>Learning Rate</b>, <b>Batch Size</b> und Zahl der <b>Epochs</b>.','The <b>loss</b> measures the error: cross-entropy for classification, MSE or MAE for regression. The <b>optimizer</b> decides how a gradient becomes an update: Adam is a good start. Plus the hyperparameters <b>learning rate</b>, <b>batch size</b> and number of <b>epochs</b>.'),[[t('Loss je Aufgabe','Loss per task'),'#nn-training'],[t('Optimizer','Optimizers'),'#nn-opt']]],
          '4':[t('4 · Forward Pass','4 · Forward pass'),t('Ein Mini-Batch geht Schicht für Schicht durchs Netz: <code>z = W·a + b</code>, <code>a = f(z)</code>. Am Ende steht die Vorhersage <code>ŷ</code>. Beim Training merkt sich jede Schicht ihre Zwischenwerte, weil Backpropagation sie braucht.','A mini-batch goes through the network layer by layer: <code>z = W·a + b</code>, <code>a = f(z)</code>. At the end comes the prediction <code>ŷ</code>. During training each layer remembers its intermediate values, because backpropagation needs them.'),[[t('Demo: ein Trainingsschritt','Demo: one training step'),'#nsDemo']]],
          '5':[t('5 · Loss berechnen','5 · Compute the loss'),t('Aus <code>ŷ</code> und der richtigen Antwort <code>y</code> wird eine einzige Zahl: der Fehler dieses Mini-Batches. Je kleiner, desto besser. Das ist die Zahl, die das Training senken will.','From <code>ŷ</code> and the correct answer <code>y</code> comes a single number: the error of this mini-batch. The smaller, the better. This is the number that training wants to lower.'),[[t('Demo: ein Trainingsschritt','Demo: one training step'),'#nsDemo']]],
          '6':[t('6 · Backpropagation','6 · Backpropagation'),t('Mit der <b>Kettenregel</b> wird der Gradient der Loss nach jedem Gewicht berechnet, von der Ausgabe nach hinten: Der Fehler am Ausgang wird auf die Schicht davor zurückgerechnet, dann weiter zurück. Die Zwischenergebnisse werden wiederverwendet, darum ist das schnell. In Keras macht das <code>fit</code> oder <code>GradientTape</code> für dich.','With the <b>chain rule</b> the gradient of the loss with respect to every weight is computed, from the output backwards: the error at the output is passed back to the layer before it, then further back. Intermediate results are reused, which is why it is fast. In Keras, <code>fit</code> or <code>GradientTape</code> does this for you.'),[[t('Demo: ein Trainingsschritt','Demo: one training step'),'#nsDemo'],[t('Ableitung','Derivative'),'mathe-ausfuehrlich.html']]],
          '7':[t('7 · Parameter aktualisieren','7 · Update the parameters'),t('<code>w ← w − α · ∂L/∂w</code>: ein kleiner Schritt gegen den Gradienten, mit der <b>Learning Rate</b> α. Adam oder Momentum verfeinern diesen Schritt. Die Schritte 4 bis 7 wiederholen sich für jeden Mini-Batch; alle Batches zusammen sind eine <b>Epoch</b>, und man trainiert viele Epochs.','<code>w ← w − α · ∂L/∂w</code>: a small step against the gradient, with the <b>learning rate</b> α. Adam or momentum refine this step. Steps 4 to 7 repeat for every mini-batch; all batches together are one <b>epoch</b>, and you train many epochs.'),[['Gradient Descent','#ml-gd'],[t('Optimizer','Optimizers'),'#nn-opt']]],
          '8':[t('8 · Validation prüfen','8 · Check validation'),t('Nach jeder Epoch den Loss auf Train und Validation ansehen. Sinkt die Validation-Loss nicht mehr oder steigt sie wieder, ist das <b>Overfitting</b>: Early Stopping, Dropout, kleineres Netz, mehr Daten. Bleibt alles hoch, ist es Underfitting. Danach zurück zu Schritt 2 oder 3 mit einem anderen Setup.','After every epoch look at the loss on train and validation. If the validation loss stops falling or rises again, that is <b>overfitting</b>: early stopping, dropout, a smaller network, more data. If everything stays high, it is underfitting. Then back to step 2 or 3 with a different setup.'),[[t('Validierung und Tuning','Validation and tuning'),'#nn-valid'],['Bias und Variance','#ml-bv']]],
          '9':[t('9 · Einmal testen','9 · Test once'),t('Das Testset wird genau einmal benutzt, wenn Architektur und Hyperparameter feststehen. Wer danach noch am Setup dreht, benutzt das Testset zum Wählen und bekommt eine zu optimistische Schätzung.','The test set is used exactly once, when architecture and hyperparameters are fixed. Anyone who keeps changing the setup afterwards uses the test set for choosing and gets an overly optimistic estimate.'),[['Data Leakage','#klass-leakage']]],
        };
      })());
      wire(document.getElementById('nnConceptFig'),{
        'in':[t('Input Layer','Input Layer'),t('Die Eingabe-Schicht hat ein Neuron pro Merkmal (<code>feature</code>): bei 28×28-Bildern 784, bei einer Tabelle eine Spalte je Feature. Sie rechnet nichts, sondern reicht <code>x</code> an die erste Hidden Layer. Skaliere die Eingaben vorher.','The input layer has one neuron per feature: 784 for 28×28 images, one per column for a table. It computes nothing and passes <code>x</code> on to the first hidden layer. Scale the inputs beforehand.'),[[t('Daten vorbereiten','Prepare the data'),'#ml-scaling'],[t('Architektur','Architecture'),'#nn-arch']]],
        'h1':[t('Hidden Layer 1','Hidden Layer 1'),t('Jedes Neuron bildet <code>z1 = W₀·x + b₀</code> und dann <code>a1 = f(z1)</code>. Die Neuronen sind Detektoren für einfache Muster (bei Bildern etwa Kanten). Alle Neuronen sehen alle Eingaben (<code>Dense</code>); jede Verbindung hat ein eigenes Gewicht.','Each neuron forms <code>z1 = W₀·x + b₀</code> and then <code>a1 = f(z1)</code>. The neurons are detectors for simple patterns (edges in images, for example). Every neuron sees all inputs (<code>Dense</code>); each connection has its own weight.'),[[t('Vom Neuron zum Netz','From neuron to network'),'#nn-neuron'],[t('Warum mehrere Neuronen?','Why several neurons?'),'#nuDemo']]],
        'h2':[t('Hidden Layer 2','Hidden Layer 2'),t('Die zweite Schicht bekommt <code>a1</code> statt der Rohwerte: <code>z2 = W₁·a1 + b₁</code>, <code>a2 = f(z2)</code>. Sie kombiniert die einfachen Muster zu komplexeren (Kanten → Ecken → Formen). Mehr Schichten heisst «tiefer» (Deep Learning), aber auch mehr Parameter und schwierigeres Training.','The second layer receives <code>a1</code> instead of the raw values: <code>z2 = W₁·a1 + b₁</code>, <code>a2 = f(z2)</code>. It combines the simple patterns into more complex ones (edges → corners → shapes). More layers means «deeper» (deep learning), but also more parameters and harder training.'),[[t('Parameter zählen','Count parameters'),'#npDemo'],['Dropout','#nn-valid']]],
        'out':[t('Output Layer','Output Layer'),t('<code>z3 = W₂·a2 + b₂</code>, dann die Ausgabe-Activation <code>g</code>: Sigmoid (2 Klassen), Softmax (k Klassen) oder linear (Zahl). Das Ergebnis ist die Vorhersage <code>ŷ</code>. Im Bild gibt es 2 Ausgänge, zum Beispiel 2 Klassen mit Softmax.','<code>z3 = W₂·a2 + b₂</code>, then the output activation <code>g</code>: sigmoid (2 classes), softmax (k classes) or linear (a number). The result is the prediction <code>ŷ</code>. The picture has 2 outputs, for example 2 classes with softmax.'),[[t('Ausgabe je Aufgabe','Output per task'),'#nn-arch']]],
        'loss':[t('Loss','Loss'),t('Vergleicht <code>ŷ</code> (orange) mit der richtigen Antwort <code>y</code> (grün) und macht daraus eine Zahl <code>L</code>. Gemittelt über alle <code>n</code> Beispiele ist das <code>J(W)</code>, die Funktion, die das Training minimiert. Klassifikation: Cross-Entropy. Regression: MSE oder MAE.','Compares <code>ŷ</code> (orange) with the correct answer <code>y</code> (green) and turns it into one number <code>L</code>. Averaged over all <code>n</code> examples this is <code>J(W)</code>, the function that training minimises. Classification: cross-entropy. Regression: MSE or MAE.'),[[t('Loss je Aufgabe','Loss per task'),'#nn-training']]],
        'fw':[t('Forward Pass','Forward pass'),t('Die Daten laufen von links nach rechts: <code>x → z1 → a1 → z2 → a2 → z3 → ŷ</code>. Nur Matrixmultiplikation, Bias und Activation Function. Dabei werden <code>z</code> und <code>a</code> jeder Schicht gespeichert, weil Backpropagation sie braucht. Nach dem Training ist das auch die ganze Vorhersage.','The data flows from left to right: <code>x → z1 → a1 → z2 → a2 → z3 → ŷ</code>. Only matrix multiplication, bias and activation function. The <code>z</code> and <code>a</code> of every layer are stored, because backpropagation needs them. After training this is also the whole prediction.'),[[t('Demo: ein Trainingsschritt','Demo: one training step'),'#nsDemo']]],
        'bp':[t('Backpropagation','Backpropagation'),t('Der Fehler läuft von rechts nach links. Mit der Kettenregel entsteht für jedes Gewicht der Gradient <code>∂J/∂W</code>: erst <code>W₂</code>, dann <code>W₁</code>, dann <code>W₀</code>, wobei jede Schicht den Fehlerterm <code>δ</code> an die davor weiterreicht. Danach schiebt der Optimizer jedes Gewicht gegen seinen Gradienten: <code>w ← w − α·∂J/∂w</code>.','The error flows from right to left. With the chain rule every weight gets its gradient <code>∂J/∂W</code>: first <code>W₂</code>, then <code>W₁</code>, then <code>W₀</code>, each layer passing the error term <code>δ</code> on to the one before. Then the optimizer moves every weight against its gradient: <code>w ← w − α·∂J/∂w</code>.'),[[t('Backpropagation genauer','Backpropagation in detail'),'#nn-training'],[t('Optimizer','Optimizers'),'#nn-opt']]],
      });
    },
  });
})();

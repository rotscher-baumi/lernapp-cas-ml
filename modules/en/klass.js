/* English texts for the module "klass" (Supervised Learning: classification). Fields replace the German ones when the language is EN. */
LernApp.translate('klass', {
  nav: 'Classification',
  title: `Supervised Learning: classification`,
  kicker: `Module 2 · Supervised Learning: classification · Fri 30.10.`,
  summary: `Logistic regression, metrics, ROC and AUC, imbalance, trees, ensembles, leakage`,
  html: `  <p>Same idea as on day 1 (examples with a known answer), but the answer is now a <b>class</b> instead of a number: fraud yes/no, spam yes/no, cat/dog/bird. Everything from day 1 still applies: train/test, cross-validation, scaling, regularisation, hyperparameter search.</p>
  <div class="grid2">
    <div><h4>Regression</h4><p>Predicts a number (price, temperature). Error: MSE, MAE.</p></div>
    <div><h4>Classification</h4><p>Predicts a class (yes/no, A/B/C). Error: cross-entropy, metrics such as Precision and Recall.</p></div>
  </div>
  <p class="note">Every regression problem can be turned into classes by dividing the target into ranges («bins»), for example blood pressure into normal / raised / high. This simplifies things and makes results easier to explain, but it costs information.</p>

  <h3 id="klass-ablauf">The whole workflow at a glance</h3>
  <p>The workflow is the same as for <a href="#ml-ablauf">regression</a>. Three things are new: the split with <code>stratify</code>, handling imbalanced classes and the threshold that turns probabilities into classes.</p>
  <p class="hint">Click a step in the figure: the explanation opens below, with links to the matching places in the chapter.</p>
  <figure class="fig ab-fig" id="klassFlowFig">
    <div class="ab-scroll">
    <svg viewBox="0 0 680 650" role="img" aria-label="Workflow of a classification project: data and split with stratify, choose a model, preprocessing in the pipeline, handle imbalance, train with cross-validation, predict probabilities, metrics on validation, choose the threshold, test once. Loops back to the imbalance step and to the model choice">
      ${LernApp.nnFlow({
        id: 'kf',
        aria: 'Step %: open explanation',
        steps: [
          ['Data and split', 'class proportions, stratify, test set away'],
          ['Choose a model', 'baseline, logistic regression, trees'],
          ['Preprocessing', 'imputer, one-hot, scaler in the pipeline'],
          ['Imbalance', 'class_weight, resampling in training only'],
          ['Train', 'fit, cross-validation'],
          ['Probabilities', 'predict_proba'],
          ['Metrics', 'confusion matrix, precision, recall, F1'],
          ['Choose the threshold', 'by the cost of errors'],
          ['Test once', 'test set, only at the very end'],
        ],
        loopA: ['metric poor:', 'weights, resampling'],
        loopB: ['tuning:', 'model,', 'hyperparameters'],
      })}
    </svg>
    </div>
    <div class="ab-detail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Close">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>The inner loop (orange dashed) adjusts how the imbalance is handled. The outer loop is tuning model and hyperparameters on validation. The test set (orange) is not used for choosing.</figcaption>
  </figure>

  <h3 id="klass-logreg">1 · Logistic regression</h3>
  <p>Despite the name, a classifier. The idea: compute <code>z = w·x + b</code> as in linear regression. This z can be arbitrarily large or small. The <b>sigmoid function</b> squeezes it into the range 0 to 1 and turns it into a <b>probability</b>:</p>
  <pre><code>p = 1 / (1 + e^(-z))      z = w1*x1 + w2*x2 + ... + b</code></pre>
  <p>A <b>threshold</b> (default 0.5) turns the probability into a class: p above the threshold means «positive», otherwise «negative». The point where p is exactly 0.5 (z = 0) is the <b>decision boundary</b>.</p>
  <div class="demo" id="sgDemo">
    <div class="tag">Demo</div><h4>Sigmoid and decision boundary</h4>
    <svg class="plot" id="sgSvg" viewBox="0 0 320 190" role="img" aria-label="Sigmoid curve with data points of classes 0 and 1"></svg>
    <div class="ctl"><label for="sgW">Steepness w</label><input type="range" id="sgW" min="0.2" max="4" step="0.1" value="1"><output id="sgWO"></output></div>
    <div class="ctl"><label for="sgB">Shift b</label><input type="range" id="sgB" min="-4" max="4" step="0.1" value="0"><output id="sgBO"></output></div>
    <div class="ctl"><label for="sgT">Threshold</label><input type="range" id="sgT" min="0.05" max="0.95" step="0.01" value="0.5"><output id="sgTO"></output></div>
    <div class="stats"><span>Boundary at x = <b id="sgBd"></b></span><span>correctly classified <b id="sgAcc"></b></span></div>
    <p class="hint">Filled points are class 1, empty ones class 0. The curve is the predicted probability for class 1. <b>b</b> is the intercept (bias) in <code>z = w·x + b</code>: it shifts the curve left or right without changing its steepness. With the default threshold the boundary is at <code>x = −b / w</code>. <b>Threshold:</b> everything where the curve lies above the dashed line is predicted as class 1. Move the line down and the boundary moves left: more points become «1», including wrong ones. Move it up and the model gets more cautious and misses more class-1 points. A large steepness makes the model more «certain», but also harsher on the two mixed points around x = 0. Training does not use MSE but <b>cross-entropy</b> (it punishes confident wrong answers very hard) and gradient descent as on day 1.</p>
  </div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Continued: the 10 apartments from day 1</h4>
  <p>Same apartments, same axis (m²), only the question changes. Day 1: <i>How much does the apartment cost?</i> Now: <i>Is it expensive?</i> For this you set a price threshold, <code>expensive = 1</code> if the price is above it, otherwise 0. Both models compute the same <code>z = b + w·m²</code>. The only difference is what happens to z:</p>
  <div class="tablewrap"><table>
    <tr><th></th><th>Linear regression</th><th>Logistic regression</th></tr>
    <tr><td>Question</td><td>How expensive?</td><td>Expensive yes/no?</td></tr>
    <tr><td>Output</td><td><code>price = z</code></td><td><code>P(expensive) = 1 / (1 + e^(-z))</code></td></tr>
    <tr><td>Range of values</td><td>any, including negative</td><td>always between 0 and 1</td></tr>
    <tr><td>Target in the data</td><td>real price</td><td>0 or 1</td></tr>
    <tr><td>Error measure</td><td>MSE (distance to the line)</td><td>Cross-entropy</td></tr>
  </table></div>
  <div class="demo" id="lgDemo">
    <div class="tag">Demo</div><h4>From the price line to a probability</h4>
    <svg class="plot" id="lgSvg" viewBox="0 0 320 230" role="img" aria-label="10 apartments: m² against price with a line, or m² against probability of expensive with a sigmoid curve"></svg>
    <div class="btnrow"><button class="pri" id="lgLin">Price (linear)</button><button id="lgLog">Expensive yes/no (logistic)</button></div>
    <div class="ctl"><label for="lgT">Price threshold «expensive»</label><input type="range" id="lgT" min="1500" max="2300" step="50" value="1800"><output id="lgTO"></output></div>
    <div class="stats"><span id="lgForm"></span></div>
    <div class="stats"><span>Boundary at <b id="lgBd"></b> m²</span><span id="lgOdds"></span></div>
    <p class="hint">Filled points are «expensive». <b>Linear:</b> The line is the model from day 1, the dashed line is the price threshold. Where the line crosses the threshold there is a kind of boundary, but the line only tells you a price, not a probability. <b>Logistic:</b> The same z goes through the sigmoid function, and the curve is P(expensive). The boundary is where P = 0.5 (z = 0). If you move the threshold, classes and boundary move with it. The weights come from gradient descent with light regularisation (without it, w would grow to infinity on cleanly separable data).</p>
  </div>
  <div class="falle"><b>Pitfall (fitting a line to 0/1)</b><p>You could also fit a linear regression directly to the values 0 and 1. It then gives values below 0 and above 1, which cannot be read as a probability, and single extreme apartments pull the line, and with it the boundary, away. The sigmoid curve stays between 0 and 1.</p></div>
  <p><b>What does the weight w mean?</b> In linear regression: «10 m² more, on average w·10 CHF more». In logistic regression, w acts on the <b>log-odds</b>: <code>ln(p / (1 - p)) = z</code>. These are linear in m². 10 m² more increase z by 10·w, and the odds (p against 1-p) are multiplied by the factor <code>e^(10·w)</code>.</p>
  <div class="demo" id="lsDemo">
    <div class="tag">Demo</div><h4>Why cross-entropy instead of MSE?</h4>
    <svg class="plot" id="lsSvg" viewBox="0 0 320 190" role="img" aria-label="Error as a function of the predicted probability for an apartment that really is expensive"></svg>
    <div class="ctl"><label for="lsP">Predicted P(expensive)</label><input type="range" id="lsP" min="1" max="99" step="1" value="10"><output id="lsPO"></output></div>
    <div class="stats"><span>Cross-entropy <b id="lsCE"></b></span><span>MSE <b id="lsMS"></b></span></div>
    <p class="hint"><b>What you see:</b> The apartment really is expensive (y = 1). The slider sets how much probability the model gives to «expensive». The lines show the penalty for that prediction: the higher the line, the worse.</p>
    <p class="hint"><b>What happens:</b> If the model is right (p near 1), both penalties are small. If it is confidently wrong (p near 0), the cross-entropy (−ln p, solid) grows without limit, while the MSE ((1−p)², dashed) stays at 1 at most. Try p = 0.01: cross-entropy 4.6, MSE only 0.98.</p>
    <div class="merk"><b>Why it matters</b><p>The model learns by moving its weights to where the penalty gets smaller. For that it needs a slope. With MSE the slope is almost zero for confident wrong predictions, because the sigmoid curve is flat there, and the model stays stuck in its mistake. With cross-entropy the slope stays large, and the model corrects itself quickly.</p></div>
  </div>
  <pre><code>from sklearn.linear_model import LogisticRegression
clf = LogisticRegression().fit(X_train, y_train)
clf.predict(X_test)          # classes (0/1)
clf.predict_proba(X_test)    # probabilities per class</code></pre>
  <div class="merk"><b>Key point</b><p>Logistic regression = linear regression + sigmoid. The model first gives a probability; the class only comes from the threshold. The threshold is your decision, not the model's.</p></div>

  <h3 id="klass-metriken">2 · How good is a classifier? Confusion Matrix and metrics</h3>
  <p>Every prediction falls into one of four boxes. Memory aid: the second letter is what the model says (positive/negative), the first is whether it is correct (True/False).</p>
  <div class="tablewrap"><table>
    <tr><th></th><th>Model says positive</th><th>Model says negative</th></tr>
    <tr><td><b>actually positive</b></td><td class="b">TP (correctly detected)</td><td class="r">FN (missed)</td></tr>
    <tr><td><b>actually negative</b></td><td class="r">FP (false alarm)</td><td class="b">TN (correctly rejected)</td></tr>
  </table></div>
  <div class="tablewrap"><table>
    <tr><th>Measure</th><th>Formula</th><th>Question behind it</th></tr>
    <tr><td>Accuracy</td><td><code>(TP+TN) / all</code></td><td>How often am I right overall?</td></tr>
    <tr><td>Precision</td><td><code>TP / (TP+FP)</code></td><td>When I say «positive»: how often is that right?</td></tr>
    <tr><td>Recall (sensitivity)</td><td><code>TP / (TP+FN)</code></td><td>How many of the real positives do I find?</td></tr>
    <tr><td>F1</td><td><code>2·TP / (2·TP+FP+FN)</code></td><td>An average of Precision and Recall</td></tr>
  </table></div>
  <div class="falle"><b>Pitfall (accuracy)</b><p>With rare classes, accuracy is misleading. A model that always says «no fraud» has 99 % accuracy with 1 fraud in 100 cases, but never finds a fraud (Recall 0, F1 0). With imbalanced data, look at Precision, Recall, F1 and AUC.</p></div>

  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Moving the threshold: Precision against Recall</h4>
  <p>If you lower the threshold, the model says «positive» more often: more TP, but also more FP. Recall rises (or stays the same), Precision usually falls. It is a <b>trade-off</b>, and which side matters more depends on the problem. In early cancer detection you hardly want to miss anything (high Recall); in a spam filter you do not want to delete any real mail (high Precision).</p>
  <p>The <b>ROC curve</b> plots, for all thresholds, the hit rate (TPR = Recall) against the false alarm rate (FPR). A perfect model lies at the top left, guessing lies on the diagonal. The <b>AUC</b> is the area under the curve: 1 is perfect, 0.5 is chance. How the curve comes about and what the number means exactly is shown in <a href="#klass-auc">section 3</a>.</p>
  <div class="demo" id="thDemo">
    <div class="tag">Demo</div><h4>Threshold, Confusion Matrix and ROC</h4>
    <p class="hint">Choose how many actual positives and negatives there are (sliders are logarithmic, 1 to 1000). The shape of the model probabilities stays the same: most cases are clear-cut, only a few are borderline (exactly 4 at 10 and 10).</p>
    <div class="btnrow"><button class="pri" id="thP1">10 : 10 (balanced)</button><button id="thP2">10 : 1000 (rare)</button><button id="thP3">1 : 1000 (very rare)</button></div>
    <div class="ctl"><label for="thNP">Number of actual positives</label><input type="range" id="thNP" min="0" max="3" step="0.05" value="1"><output id="thNPO"></output></div>
    <div class="ctl"><label for="thNN">Number of actual negatives</label><input type="range" id="thNN" min="0" max="3" step="0.05" value="1"><output id="thNNO"></output></div>
    <svg class="plot" id="thSvg" viewBox="0 0 320 170" role="img" aria-label="Probabilities of all cases on one axis with threshold"></svg>
    <div class="ctl"><label for="thT">Threshold</label><input type="range" id="thT" min="0.02" max="0.98" step="0.01" value="0.5"><output id="thTO"></output></div>
    <div class="tablewrap"><table style="min-width:0">
      <tr><th></th><th class="num">says positive</th><th class="num">says negative</th></tr>
      <tr><td>actually positive</td><td class="num b" id="thTP"></td><td class="num r" id="thFN"></td></tr>
      <tr><td>actually negative</td><td class="num r" id="thFP"></td><td class="num b" id="thTN"></td></tr>
    </table></div>
    <div class="tablewrap"><table style="min-width:0">
      <tr><th>Metric</th><th>Formula</th><th class="num">with numbers</th><th class="num">Value</th></tr>
      <tr><td>Accuracy</td><td><code>(TP+TN) / all</code></td><td class="num" id="thAccF"></td><td class="num b" id="thAcc"></td></tr>
      <tr><td>Precision</td><td><code>TP / (TP+FP)</code></td><td class="num" id="thPreF"></td><td class="num b" id="thPre"></td></tr>
      <tr><td>Recall (TPR)</td><td><code>TP / (TP+FN)</code></td><td class="num" id="thRecF"></td><td class="num b" id="thRec"></td></tr>
      <tr><td>False Alarm Rate (FPR)</td><td><code>FP / (FP+TN)</code></td><td class="num" id="thFprF"></td><td class="num b" id="thFpr"></td></tr>
      <tr><td>F1</td><td><code>2·TP / (2·TP+FP+FN)</code></td><td class="num" id="thF1F"></td><td class="num b" id="thF1"></td></tr>
    </table></div>
    <div class="stats"><span>AUC <b id="thAuc"></b></span><span>Share of positives <b id="thPrev"></b></span><span>Accuracy of «always negative» <b id="thBase"></b></span></div>
    <p class="hint" id="thMsg">&nbsp;</p>
    <svg class="plot" id="thRoc" viewBox="0 0 320 210" role="img" aria-label="ROC curve with the current threshold point" style="margin-top:12px"></svg>
    <p class="hint">Top: circle = actually positive, square = actually negative (with many cases only a selection is drawn). Everything to the right of the line is predicted as positive. Bottom: the orange point moves along the ROC curve as you slide the threshold: a higher threshold (line to the right) moves it down and to the left, a lower threshold up and to the right.</p>
  </div>
  <div class="merk"><b>Summary: threshold, ROC, AUC</b><ul>
    <li><b>Threshold:</b> The model gives probabilities; only the threshold turns them into classes. Lower threshold = more Recall, more false alarms.</li>
    <li><b>ROC:</b> Each threshold gives a point (FPR, TPR). The ROC curve connects all points.</li>
    <li><b>AUC:</b> Area under the ROC curve, independent of the threshold. 1 = perfect, 0.5 = chance. You then choose the threshold based on the costs of the errors. <a href="#klass-auc">In detail →</a></li>
  </ul></div>

  <h3 id="klass-auc">3 · Understanding the ROC curve and AUC</h3>
  <p>Precision, recall and F1 from section 2 always hold for <b>one</b> threshold. The <b>AUC</b> (area under the curve) rates the model before you pick that threshold. It asks only one thing: does the model put the cases in the right <b>order</b>, the actual positives ahead of the actual negatives? That makes it a good way to compare models. You choose the threshold afterwards.</p>

  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">The ROC curve step by step</h4>
  <ol>
    <li>Sort all cases by the model's score (e.g. <code>predict_proba</code>), highest first.</li>
    <li>Start at (0, 0): the threshold is above all scores, no case is positive.</li>
    <li>Lower the threshold case by case. If the next case is actually positive, the curve goes up by 1/P (one more TP). If it is actually negative, it goes right by 1/N (one more FP). P and N are the numbers of actual positives and negatives.</li>
    <li>End at (1, 1): the threshold is below all scores, every case is positive. Where several cases share a score, the curve goes diagonally.</li>
  </ol>
  <p>A perfect model first goes all the way up, then right (AUC 1). A model that guesses mixes both directions and stays close to the diagonal (AUC 0.5).</p>

  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">What the number means</h4>
  <p><b>The AUC is the probability that the model gives a randomly drawn positive case a higher score than a randomly drawn negative one.</b> Ties count half. An AUC of 0.8 therefore means: out of 100 pairs (one positive, one negative case), the positive one is ahead in 80. That is the same number as the area under the staircase: with P · N pairs, every pair is one cell of the unit square, and exactly the correctly ordered ones lie under the curve.</p>
  <div class="demo" id="auDemo">
    <div class="tag">Demo</div><h4>ROC curve as a staircase, AUC as a pair comparison</h4>
    <p class="hint">10 actually positive (circle) and 10 actually negative cases (square) on the score axis. «Separation» sets how far apart the scores of the two classes are. «Threshold step» lowers the threshold case by case: every circle right of the line is a step up, every square a step right.</p>
    <div class="btnrow"><button type="button" id="auNew">New sample</button><button type="button" id="auFlip">Flip the score</button></div>
    <div class="ctl"><label for="auSep">Separation</label><input type="range" id="auSep" min="0" max="4" step="0.1" value="1.5"><output id="auSepO"></output></div>
    <div class="ctl"><label for="auK">Threshold step</label><input type="range" id="auK" min="0" max="20" step="1" value="20"><output id="auKO"></output></div>
    <svg class="plot" id="auSvg" viewBox="0 0 320 130" role="img" aria-label="Scores of the positive and negative cases with threshold"></svg>
    <svg class="plot" id="auRoc" viewBox="0 0 320 240" role="img" aria-label="ROC curve as a staircase with the grid of pairs" style="margin-top:12px"></svg>
    <div class="stats"><span>AUC (area) <b id="auAuc"></b></span><span>Pairs in the right order <b id="auPairs"></b></span><span>TPR, FPR at this step <b id="auPt"></b></span></div>
    <p class="hint" id="auMsg">&nbsp;</p>
    <p class="hint">Every cell of the grid is a pair of one positive (row) and one negative case (column). Shaded are the pairs in which the positive case has the higher score. Their number divided by 100 is the AUC.</p>
  </div>

  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Rules of thumb</h4>
  <div class="tablewrap"><table>
    <tr><th>AUC</th><th>Meaning</th></tr>
    <tr><td>0.5</td><td>Chance: the model does not separate the classes.</td></tr>
    <tr><td>below 0.5</td><td>Worse than chance. Usually labels or score are swapped: with the flipped score the AUC would be 1 − AUC.</td></tr>
    <tr><td>0.7 to 0.8</td><td>usable</td></tr>
    <tr><td>0.8 to 0.9</td><td>good</td></tr>
    <tr><td>above 0.9</td><td>very good. If it is close to 1 on real data, rule out <a href="#klass-leakage">data leakage</a> first.</td></tr>
  </table></div>
  <p class="note">These are rules of thumb. What is enough depends on the problem: in fraud detection 0.75 can be worth a lot, in digit recognition 0.95 is weak. Always compare with a baseline on the same data.</p>

  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">ROC-AUC or PR-AUC?</h4>
  <p>The ROC only uses rates within each class (TPR among the positives, FPR among the negatives). That is why the ROC-AUC hardly changes when there are ten times more negatives. Try it in the <a href="#klass-metriken">demo of section 2</a> with 10 : 1000. Precision, on the other hand, collapses: with rare positives even a small false alarm rate gives more FP than TP. The <b>PR-AUC</b>, the area under the precision-recall curve (in scikit-learn <code>average_precision_score</code>), shows this. Its chance level is not 0.5 but the share of positives, e.g. 0.01 with 1 % positives. With <a href="#klass-imbal">imbalanced classes</a> report both.</p>

  <pre><code>from sklearn.metrics import roc_auc_score, average_precision_score, roc_curve

proba = model.predict_proba(X_val)[:, 1]          # score of the positive class, not predict()
print(roc_auc_score(y_val, proba))                # ROC-AUC: 0.5 = chance
print(average_precision_score(y_val, proba))      # PR-AUC: chance = share of positives
fpr, tpr, thresholds = roc_curve(y_val, proba)    # the points of the curve, e.g. for plotting</code></pre>
  <div class="falle"><b>Pitfall: what the AUC does not tell you</b><ul>
    <li><b>No threshold:</b> two models with the same AUC can be very different at the threshold you need. You choose the threshold separately on the validation set.</li>
    <li><b>No calibration:</b> only the order counts. If you square all scores, the AUC stays the same, but the scores are no longer meaningful probabilities.</li>
    <li><b>All thresholds count equally:</b> including regions you never use (e.g. 80 % false alarms). If only one region matters, compare there, e.g. the recall at a fixed false alarm rate.</li>
    <li><b><code>predict</code> instead of <code>predict_proba</code>:</b> with 0/1 predictions the curve has only one point (threshold 0.5), and the AUC is too low.</li>
    <li><b>More than two classes:</b> the AUC is defined for two classes. With several, compute one-vs-rest per class and average (<code>roc_auc_score(y, proba, multi_class="ovr")</code>).</li>
  </ul></div>
  <div class="merk"><b>Key point</b><p>The AUC measures the order: how often a positive case has a higher score than a negative one. 0.5 is chance, 1 is perfect. It compares models independently of the threshold. With rare positives also report the PR-AUC, and then choose the threshold on the validation set by the cost of the errors.</p></div>

  <h3 id="klass-multi">4 · More than two classes</h3>
  <ul>
    <li><b>One-vs-All</b>: One two-class model per class («this class against all others»). The class with the highest probability wins.</li>
    <li><b>Softmax</b>: The generalisation of the sigmoid function to several classes. All probabilities are positive and add up to 1.</li>
  </ul>
  <p>Evaluation is per class: you treat each class in turn as «positive» and all others as «negative», and so get TP, FP, FN, TN and Precision/Recall/F1 for each class. You can combine them in two ways:</p>
  <ul>
    <li><b>Micro</b>: First add up all TP, FP, FN over all classes, then compute the measures. If every case has exactly one label (normal multiclass), micro-Precision = micro-Recall = micro-F1 = accuracy.</li>
    <li><b>Macro</b>: Compute the measures per class and average them unweighted; every class counts the same.</li>
    <li><b>Weighted</b>: Like macro, but weighted by class size, so that large classes count more.</li>
  </ul>
  <pre><code>from sklearn.metrics import classification_report, confusion_matrix
print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred))   # Precision, Recall, F1 per class + averages</code></pre>

  <h3 id="klass-imbal">5 · Imbalanced classes</h3>
  <p>Often the interesting thing is rare: fraud, defects, diseases. A model can then ignore the minority and still look «good». Two things need doing: measure correctly (not accuracy) and adjust the data or the training.</p>
  <div class="demo" id="imDemo">
    <div class="tag">Demo</div><h4>Why accuracy deceives</h4>
    <div class="ctl"><label for="imP">Share of positives</label><input type="range" id="imP" min="0.5" max="50" step="0.5" value="1"><output id="imPO"></output></div>
    <p class="hint">1000 cases. Comparison: «Always negative» against a real model with 80 % Recall and 10 % false alarms among the negatives.</p>
    <div class="tablewrap"><table style="min-width:0">
      <tr><th></th><th class="num">Accuracy</th><th class="num">Precision</th><th class="num">Recall</th><th class="num">F1</th></tr>
      <tr><td>Always negative</td><td class="num" id="imA1"></td><td class="num" id="imP1"></td><td class="num" id="imR1"></td><td class="num" id="imF1"></td></tr>
      <tr><td>Real model</td><td class="num" id="imA2"></td><td class="num" id="imP2"></td><td class="num" id="imR2"></td><td class="num" id="imF2"></td></tr>
    </table></div>
    <p class="hint" id="imMsg"></p>
  </div>
  <div class="tablewrap"><table>
    <tr><th>Strategy</th><th>Idea</th><th>Risk</th></tr>
    <tr><td>Downsampling</td><td>Randomly take only as many cases from the majority class as the minority has</td><td>Throws information away</td></tr>
    <tr><td>Upsampling</td><td>Randomly duplicate minority cases (with replacement)</td><td>Overfitting on the duplicates</td></tr>
    <tr><td>SMOTE</td><td>Create new artificial minority cases between real neighbours: <code>s = x + (x' − x) · random</code></td><td>Can create noise; needs <code>imblearn</code></td></tr>
    <tr><td>Cost weighting</td><td>Errors on the minority count more (<code>class_weight="balanced"</code>)</td><td>Probabilities are distorted afterwards (no longer calibrated); otherwise often the simplest choice</td></tr>
  </table></div>
  <div class="falle"><b>Pitfall</b><p>Resampling (up/downsampling, SMOTE) belongs <b>only on the training data</b>, never on the test set. Otherwise you evaluate on artificial data and get numbers that look too good.</p></div>

  <h3 id="klass-modelle">6 · Non-linear classifiers</h3>
  <p>Logistic regression draws a <b>straight</b> boundary. If the classes cannot be separated that cleanly, you need more flexible models.</p>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">What does each model optimise?</h4>
  <div class="tablewrap"><table>
    <tr><th>Model</th><th>It optimises …</th><th>How</th></tr>
    <tr><td><b>Logistic regression</b></td><td>Log loss (cross-entropy)</td><td>Gradient descent on the weights, optionally with regularisation</td></tr>
    <tr><td><b>kNN</b></td><td>nothing (no training)</td><td>The data is only stored. You choose k and the distance measure via validation.</td></tr>
    <tr><td><b>Naive Bayes</b></td><td>Likelihood of the training data</td><td>Counting, or mean and spread per class, closed-form formula without iteration</td></tr>
    <tr><td><b>SVM</b></td><td>Hinge loss + wide margin (small ‖w‖²)</td><td>C weighs errors against the margin. The problem is convex, there is one global optimum.</td></tr>
    <tr><td><b>Decision tree</b></td><td>Impurity (Gini or entropy)</td><td>Greedy: at each node the split that lowers the impurity the most</td></tr>
    <tr><td><b>Random Forest</b></td><td>like the tree, per tree</td><td>Bagging: trees on samples, the majority decides. No joint optimisation.</td></tr>
    <tr><td><b>Boosting</b></td><td>Loss (e.g. log loss) over all trees</td><td>Each new tree follows the gradient of the loss, so it corrects the remaining error</td></tr>
    <tr><td><b>Neural network</b></td><td>Cross-entropy</td><td>Backpropagation and gradient descent on all weights</td></tr>
  </table></div>
  <p class="note"><b>Loss and metric are different things:</b> the model optimises a loss that can be differentiated (log loss, hinge, Gini). Afterwards it is judged with precision, recall, F1 or AUC. These are usually not optimised directly during training. You choose the threshold only afterwards.</p>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">What is each model good for, and what not?</h4>
  <div class="tablewrap"><table>
    <tr><th>Model</th><th>Good for …</th><th>Less good …</th></tr>
    <tr><td><b>Logistic regression</b></td><td><ul style="margin:0;padding-left:18px"><li>Probabilities and well explainable weights</li><li>a fast, stable starting point (baseline)</li></ul></td><td><ul style="margin:0;padding-left:18px"><li>Straight boundaries only: curved shapes need extra features</li><li>Needs scaling, sensitive to outliers</li></ul></td></tr>
    <tr><td><b>kNN</b></td><td><ul style="margin:0;padding-left:18px"><li>Simple, there is no training</li><li>follows curved, local patterns too</li></ul></td><td><ul style="margin:0;padding-left:18px"><li>Slow with lots of data: every prediction computes against all points</li><li>Weak with many features and unequal scales</li></ul></td></tr>
    <tr><td><b>Naive Bayes</b></td><td><ul style="margin:0;padding-left:18px"><li>Very fast, even with little data</li><li>Many features, e.g. text and spam</li></ul></td><td><ul style="margin:0;padding-left:18px"><li>The assumption of independent features rarely holds</li><li>Probabilities are often poorly calibrated</li></ul></td></tr>
    <tr><td><b>SVM</b></td><td><ul style="margin:0;padding-left:18px"><li>Strong with small to medium data and many features</li><li>Curved boundaries too with a kernel</li></ul></td><td><ul style="margin:0;padding-left:18px"><li>Slow with very many rows</li><li>No direct probabilities; scaling, C and kernel must be tuned</li></ul></td></tr>
    <tr><td><b>Decision tree</b></td><td><ul style="margin:0;padding-left:18px"><li>Easy to read and explain</li><li>No scaling needed, mixes numbers and categories</li></ul></td><td><ul style="margin:0;padding-left:18px"><li>Overfitting at large depth</li><li>Unstable: small data changes can give a different tree</li></ul></td></tr>
    <tr><td><b>Random Forest</b></td><td><ul style="margin:0;padding-left:18px"><li>Robust all-rounder with little tuning</li><li>Shows the importance of the features</li></ul></td><td><ul style="margin:0;padding-left:18px"><li>Harder to explain than a single tree</li><li>Larger and slower at prediction</li></ul></td></tr>
    <tr><td><b>Boosting</b></td><td><ul style="margin:0;padding-left:18px"><li>Often the best accuracy on tabular data</li><li>Copes well with mixed features and gaps</li></ul></td><td><ul style="margin:0;padding-left:18px"><li>More hyperparameters, can overfit noise</li><li>Trees are built one after the other, not in parallel</li></ul></td></tr>
    <tr><td><b>Neural network</b></td><td><ul style="margin:0;padding-left:18px"><li>Learns very complex patterns, especially in images, text and audio</li><li>Grows with the data: more data, better results</li></ul></td><td><ul style="margin:0;padding-left:18px"><li>Needs lots of data and computing time</li><li>Black box, many settings</li></ul></td></tr>
  </table></div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">k-nearest neighbours (kNN)</h4>
  <p>For a new point you look for the k nearest training points and take the majority class (for regression the average). There is no training, but prediction is slow with a lot of data. k controls bias and variance: <b>k = 1</b> follows every point (overfitting), <b>k = N</b> predicts the majority class for everyone (underfitting).</p>
  <div class="demo" id="knDemo">
    <div class="tag">Demo</div><h4>kNN: effect of k</h4>
    <svg class="plot" id="knSvg" viewBox="0 0 320 220" role="img" aria-label="Two groups of training points (blue and orange) and a start point with its k nearest neighbours"></svg>
    <div class="ctl"><label for="knK">k</label><input type="range" id="knK" min="1" max="39" step="2" value="1"><output id="knKO"></output></div>
    <div class="stats"><span>Training accuracy <b id="knTr"></b></span><span>Test accuracy (new points) <b id="knTe"></b></span></div>
    <p class="hint" id="knMsg"></p>
    <p class="hint">The diamond «Start point» = the new point whose class you are looking for (a click into the image moves it). The lines lead to its k nearest neighbours, the dashed circle shows the reach. The diamond takes the colour of the majority.</p>
  </div>
  <p class="note"><b>With the 10 apartments:</b> A new apartment with 76 m². The nearest neighbours on the m² axis are 78 m² (expensive), 70 m² (not expensive) and 85 m² (expensive). With <b>k = 1</b> the 78 m² one decides alone: expensive. With <b>k = 3</b>, 2 out of 3 vote for expensive. With <b>k = 10</b> (all) it is 5 to 5; there is no majority decision any more.</p>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Naive Bayes</h4>
  <p>Uses Bayes' theorem to compute how likely a class is given the observed features, and «naively» pretends the features are independent of each other. Example from the slides: do we play when it is sunny? Out of 14 days, 9 were play days and 5 were sunny; on 3 of the 9 play days the sun was shining.</p>
  <pre><code>P(Ja | sonnig) = P(sonnig | Ja) * P(Ja) / P(sonnig)
               = (3/9) * (9/14) / (5/14) = 0.60</code></pre>
  <p class="note"><b>With the 10 apartments:</b> Feature «large» = more than 74 m². 5 of 10 apartments are expensive, and all 5 are large, none of the other 5. So <code>P(large | expensive) = 5/5 = 1</code> and <code>P(large | not expensive) = 0/5 = 0</code>. This gives <code>P(expensive | large) = 1</code>: certain, only because we have never seen a combination. This is the <b>zero-frequency problem</b>. The remedy is smoothing (Laplace: add 1 to every count): <code>P(large | expensive) = 6/7</code>, <code>P(large | not expensive) = 1/7</code>, so <code>P(expensive | large) = 6/7 ≈ 0.86</code>.</p>
  <div class="demo" id="nbDemo">
    <div class="tag">Demo</div><h4>Naive Bayes: floor area and prior</h4>
    <svg class="plot" id="nbSvg" viewBox="0 0 320 170" role="img" aria-label="Two bell curves for expensive and not expensive flats, with the floor area of the new case"></svg>
    <div class="ctl"><label for="nbX">Floor area of the new case</label><input type="range" id="nbX" min="30" max="150" step="1" value="76"><output id="nbXO"></output></div>
    <div class="ctl"><label for="nbP">Prior P(expensive)</label><input type="range" id="nbP" min="5" max="95" step="5" value="50"><output id="nbPO"></output></div>
    <div class="stats"><span>P(expensive | x) <b id="nbPost"></b></span><span>Likelihood expensive <b id="nbLb"></b></span><span>Likelihood not expensive <b id="nbLa"></b></span></div>
    <p class="hint" id="nbMsg">&nbsp;</p>
    <p class="hint">Blue = expensive, orange = not expensive: one bell curve each, estimated from the 10 flats and weighted by the prior. The line is the new case. The class with the higher curve at that point wins.</p>
  </div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Support Vector Machine (SVM)</h4>
  <p>Looks for the dividing line with the <b>widest margin</b> to both classes. Only the points at the edge (support vectors) determine it. With <b>kernels</b> the data are conceptually lifted into a higher space where they can be separated by a straight line. Strong with many features.</p>
  <p class="note"><b>With the 10 apartments:</b> The largest non-expensive apartment has 70 m², the smallest expensive one 78 m². These two are the <b>support vectors</b>. The dividing line with the widest margin lies in the middle at <b>74 m²</b>, 4 m² away from each side. You could delete the other eight apartments and the boundary would stay the same.</p>
  <p><b>What does C do?</b> An SVM looks for a line with the widest possible «street» (margin) between the classes. With overlapping data this cannot be perfect: some points lie inside the street or on the wrong side. <b>C is the fine per such error.</b> Formally the SVM minimises <code>½·‖w‖² + C · Σ errors</code>: the first part wants a wide margin, the second few and small violations. Small C = cheap errors, so a wide margin that may be violated by many points. Large C = expensive errors, so a narrow margin that hardly any point violates.</p>
  <div class="demo" id="svDemo">
    <div class="tag">Demo</div><h4>SVM: effect of C</h4>
    <p class="hint">40 apartments with living area and location. Blue = expensive, orange = not expensive. The price depends on both, plus noise. Move C and watch the street (dashed) and the red lines: they show how far an apartment violates the margin.</p>
    <div class="btnrow"><button class="pri" id="svD0">Clean data</button><button id="svD1">Noisy data</button></div>
    <svg class="plot" id="svSvg" viewBox="0 0 320 240" role="img" aria-label="Living area against location with the separating line, margin, red violations and support vectors"></svg>
    <div class="ctl"><label for="svC">C (fine per error)</label><input type="range" id="svC" min="-1" max="3" step="0.25" value="0"><output id="svCO"></output></div>
    <div class="stats"><span>Support vectors <b id="svN"></b></span><span>Violations <b id="svV"></b></span><span>Margin width (plot width = 100 %) <b id="svM"></b></span></div>
    <div class="stats"><span>Accuracy training (40) <b id="svTr"></b></span><span>Accuracy test (2000 new) <b id="svTe"></b></span></div>
    <p class="hint" id="svMsg">&nbsp;</p>
    <p class="hint">Solid = separating line, dashed = edge of the margin. Thick rings = support vectors (on or inside the margin, only they determine the line). Red lines = violation: the distance an apartment is short of its margin edge. Violations also count apartments on the right side that only lie inside the margin. The test accuracy shows how well the line holds on new apartments. With clean data a large C helps, with noisy data a medium C is best.</p>
  </div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Decision tree</h4>
  <p>A chain of yes/no questions. At each node the question that best separates the classes is chosen (measure: Gini or information gain), until the leaves are «pure» or the maximum depth is reached. Easy to read, but a deep tree memorises the training data. Countermeasure: limit <code>max_depth</code> or prune.</p>
  <p>A decision tree needs <b>no linear regression</b> and no sigmoid function: it does not estimate weights but splits the data with thresholds on single features. It is therefore an <b>alternative</b> to logistic regression, not a replacement. Advantages: non-linear relationships, no feature scaling needed. Disadvantages: the boundaries are axis-parallel (step-shaped), deep trees overfit quickly, and the probabilities from the leaves are coarse.</p>
  <p class="note"><b>With the 10 apartments:</b> At the start, 5 expensive and 5 non-expensive apartments are mixed (Gini = 0.5, maximally impure). The best question is «More than 74 m²?»: on the left end up 5 non-expensive, on the right 5 expensive; both leaves are pure straight away (Gini = 0). A single split is enough, the tree has depth 1. The SVM also places its boundary exactly in the middle (74 m²), logistic regression roughly there (between 70 and 78 m²), just by a different route.</p>
  <div class="demo" id="dtDemo">
    <div class="tag">Demo</div><h4>Decision tree: effect of depth</h4>
    <svg class="plot" id="dtSvg" viewBox="0 0 320 220" role="img" aria-label="Rectangles of the tree with split lines and training points"></svg>
    <div class="ctl"><label for="dtD">Maximum depth</label><input type="range" id="dtD" min="1" max="8" step="1" value="2"><output id="dtDO"></output></div>
    <svg class="plot" id="dtTree" viewBox="0 0 320 175" role="img" aria-label="The tree as a diagram: questions in the nodes, classes in the leaves" style="margin-top:10px"></svg>
    <svg class="plot" id="dtCurve" viewBox="0 0 320 125" role="img" aria-label="Training and test accuracy for depths 1 to 8" style="margin-top:10px"></svg>
    <div class="stats"><span>Leaves <b id="dtL"></b></span><span>Training accuracy <b id="dtTr"></b></span><span>Test accuracy (new points) <b id="dtTe"></b></span></div>
    <p class="hint" id="dtMsg">&nbsp;</p>
    <p class="hint">Top: every question is a line, every region a leaf. The stronger the colour, the purer the leaf. Middle: the same tree as a diagram (question in the node, square = leaf, complete down to the chosen depth). Bottom: training (blue) always rises, test (orange) does not. Same data as for kNN.</p>
  </div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Neural networks</h4>
  <p>Layers of artificial neurons with weighted connections, trained by backpropagation (gradient descent across all layers). With very many layers it is called deep learning, which comes in the next module.</p>
  <p class="note"><b>With the 10 apartments:</b> A single neuron with sigmoid, <code>P(expensive) = sigmoid(w·m² + b)</code>, <i>is</i> the logistic regression from above. You do not need more layers here, because the classes can be separated by one split at 74 m². More layers only pay off for patterns that no single boundary can describe.</p>

  <div class="demo" id="nnDemo">
    <div class="tag">Demo</div><h4>Neural network: watching it learn neuron by neuron</h4>
    <div class="btnrow"><button class="pri" id="nnD1">Circle</button><button id="nnD2">XOR</button><button id="nnD3">Two groups</button></div>
    <svg class="plot" id="nnSvg" viewBox="0 0 320 220" role="img" aria-label="Decision region of the network with training points"></svg>
    <div class="ctl"><label for="nnH">Neurons in the hidden layer</label><input type="range" id="nnH" min="1" max="8" step="1" value="4"><output id="nnHO"></output></div>
    <div class="btnrow"><button class="pri" id="nnPlay">Start training</button><button id="nnStep">+100 rounds</button><button id="nnReset">Reset</button></div>
    <svg class="plot" id="nnNeu" viewBox="0 0 320 150" role="img" aria-label="Each hidden neuron with its own boundary" style="margin-top:10px"></svg>
    <svg class="plot" id="nnLoss" viewBox="0 0 320 120" role="img" aria-label="Training and test loss over the training rounds" style="margin-top:10px"></svg>
    <div class="stats"><span>Round (epoch) <b id="nnEp"></b></span><span>Training accuracy <b id="nnTr"></b></span><span>Test accuracy (new points) <b id="nnTe"></b></span><span>Loss (Train / Test) <b id="nnLs"></b></span></div>
    <p class="hint" id="nnMsg">&nbsp;</p>
    <p class="hint">Top: the decision region of the whole network. Middle: each neuron looks at the plane on its own (blue = positive activation, orange = negative); in brackets its weight towards the output. The network combines these simple pictures into the shape above. Bottom: the loss (error measure) falls while the network learns. «Two groups» needs just one neuron, «Circle» and XOR need several.</p>
  </div>
  <h3 id="klass-ens">7 · Ensembles: many weak models make a strong one</h3>
  <p>A single model makes mistakes, and a deep tree even memorises the training data. The idea of ensembles: take <b>many simple trees</b> instead of one big one and combine them. There are two ways, and the difference is the key question of this section: do the trees work <i>side by side</i> or <i>one after another</i>?</p>
  <div class="grid2">
    <div><h4>Bagging (random forest): the jury</h4>
      <p>Many trees are trained <b>independently and at the same time</b>. Each gets a slightly different version of the data and therefore arrives at a slightly different result. At the end they all vote (class) or you take the mean (number).</p>
      <ol>
        <li>Draw a random sample <i>with replacement</i> (some rows twice, some missing).</li>
        <li>Train a tree on it. In a random forest it may only look at a random selection of features at each split.</li>
        <li>Repeat steps 1 and 2 many times (for example 100 trees).</li>
        <li>Ask all trees: majority vote or mean.</li>
      </ol>
      <p><b>Picture:</b> A jury of many experts who each err now and then, but not all in the same place. On average the errors cancel out. This lowers the <b>variance</b>. It does not help against trees that are too simple (high bias).</p></div>
    <div><h4>Boosting (gradient boosting): the tutor</h4>
      <p>The trees are trained <b>one after another</b>. Each new tree only looks at what the previous ones still get wrong, the <b>residual error</b>, and tries to shrink exactly that.</p>
      <ol>
        <li>Start with a rough prediction (regression: the average).</li>
        <li>Compute the residual: true value minus current prediction.</li>
        <li>Train a small tree (often only depth 1 to 3) on these residuals.</li>
        <li>Add only a fraction of it, the <b>learning rate</b> (for example 0.3). Back to step 2 until the chosen number of rounds is reached.</li>
      </ol>
      <p><b>Picture:</b> A student does an exercise, the tutor only marks the mistakes, the student fixes exactly those, and it repeats. This lowers the <b>bias</b>. With too many rounds or too high a learning rate it ends up learning the noise as well.</p></div>
  </div>
  <div class="tablewrap"><table>
    <tr><th></th><th>Bagging</th><th>Boosting</th></tr>
    <tr><td>Order</td><td>parallel, the trees know nothing about each other</td><td>one after another, each builds on the errors of the others</td></tr>
    <tr><td>Trees</td><td>deep and «big» (each overfits on its own)</td><td>shallow and «weak» (too simple on their own)</td></tr>
    <tr><td>Helps against</td><td>high variance (overfitting)</td><td>high bias (underfitting)</td></tr>
    <tr><td>Risk</td><td>low, robust without much tuning</td><td>overfitting with too many rounds or too high a learning rate</td></tr>
  </table></div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">When do I use which?</h4>
  <p>The first question is not «which is better?» but «what is my model missing?». Compare the training score with the validation score.</p>
  <div class="grid2">
    <div><h4>Bagging (Random Forest), when …</h4>
      <ul>
        <li>the single tree <b>overfits</b>: very good on training, clearly worse on validation.</li>
        <li>you want a <b>strong first attempt without much tuning</b>. The defaults are often enough.</li>
        <li>the data is <b>noisy</b> or has outliers. The average over many trees smooths that out.</li>
        <li>you want fast training: the trees are independent and run in parallel (<code>n_jobs=-1</code>).</li>
      </ul></div>
    <div><h4>Boosting (Gradient Boosting), when …</h4>
      <ul>
        <li>the model is <b>too simple</b>: training and validation are both poor (underfitting).</li>
        <li>you need the <b>best possible accuracy</b> on tabular data and have time to tune.</li>
        <li>you can tune learning rate, number of rounds and depth with validation, ideally with <i>early stopping</i> (stop when the validation error rises again).</li>
        <li>the data is clean: boosting follows the residuals, so it also tries to learn wrong labels and outliers.</li>
      </ul></div>
  </div>
  <div class="falle"><b>When neither</b><p>If the relationship is almost linear, the simple line or logistic regression wins. With very few rows (under about 100) the effort does not pay off. If you have to explain the result, a single small tree is easier to read. For images and text, neural networks are the choice.</p></div>
  <div class="merk"><b>Rule of thumb</b><p>Start with a Random Forest as a strong baseline. If the accuracy is not enough, try boosting and tune it with validation. Diagnosis: good on training and poor on validation → bagging. Poor on both → boosting.</p></div>
  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Example: 100 apartments</h4>
  <p>The 10 apartments from day 1 are too few for ensembles: with 10 points and an almost linear price there is nothing to improve. So this example uses <b>100 apartments</b> (made up, with fixed random numbers, always the same ones). <b>70</b> of them are used for training and <b>30</b> for testing: the model never sees them, and the test error shows how well it fits <i>new</i> apartments. The target is again the <b>price</b> from the m² (ensembles exist for regression just the same). The price rises with the m² and jumps up from about 85 m², because large apartments are more expensive per m². On top comes noise (location, condition) that no model can predict.</p>
  <div class="tablewrap"><table>
    <tr><th>Model</th><th class="num">Error training (CHF)</th><th class="num">Error test (CHF)</th></tr>
    <tr><td>Line from day 1</td><td class="num">131</td><td class="num">154</td></tr>
    <tr><td>Single tree, depth 3</td><td class="num">76</td><td class="num">126</td></tr>
    <tr><td>Single tree, depth 6</td><td class="num">55</td><td class="num">128</td></tr>
    <tr><td>Bagging, 20 trees, depth 3</td><td class="num">72</td><td class="num">107</td></tr>
    <tr><td>Boosting, 30 rounds, depth 1, learning rate 0.3</td><td class="num">70</td><td class="num">104</td></tr>
    <tr><td>Boosting, 50 rounds, depth 3, learning rate 1</td><td class="num">40</td><td class="num">131</td></tr>
  </table></div>
  <ul>
    <li><b>Single tree:</b> The line cannot reproduce the jump at 85 m² (bias). A deep tree (depth 6), on the other hand, also learns the noise: on the 70 training apartments the error is small (55 CHF), on the 30 new ones clearly larger (128 CHF). This gap is the overfitting.</li>
    <li><b>Bagging:</b> Each tree gets 70 apartments drawn <i>with replacement</i>. Some appear twice, others not at all (on average about 63 % are distinct). Each tree errs differently; the mean over 20 trees is smoother and memorises less noise: the test error falls from 126 to 107 CHF although the trees are equally deep (variance).</li>
    <li><b>Boosting, round by round:</b> The start is the average price, <b>1480 CHF</b> for every apartment. But the smallest apartment (30 m²) costs only 940, so its residual is <b>−540</b>. Round 1: a depth-1 tree splits at 86 m². On the left (38 apartments) the mean residual is −396, on the right (32 apartments) +470. With learning rate 0.3 only a part is added: the 30 m² apartment does not jump to 1084 but to 1480 − 0.3·396 ≈ <b>1361</b>. Its residual shrinks from −540 to about <b>−420</b>. Round 2 splits at 80 m² and corrects the new residuals, round 3 at 90 m², after which the residual is about −260. After 3 rounds the test error is still high (204 CHF, underfitting), after 30 rounds it falls to 104 CHF (bias). With depth 3 and learning rate 1, boosting learns the noise as well: training 40, test 131 CHF.</li>
  </ul>
  <div class="demo" id="enDemo">
    <div class="tag">Demo</div><h4>Single tree, bagging and boosting on 100 apartments</h4>
    <svg class="plot" id="enSvg" viewBox="0 0 320 230" role="img" aria-label="100 apartments: m² against price with the prediction of a single tree, of bagging or of boosting. Filled points are training apartments, empty ones test apartments"></svg>
    <div class="btnrow"><button class="pri" id="enM1">Single tree</button><button id="enM2">Bagging</button><button id="enM3">Boosting</button></div>
    <div class="ctl"><label for="enD">Depth of the trees</label><input type="range" id="enD" min="1" max="4" step="1" value="3"><output id="enDO"></output></div>
    <div class="ctl" id="enNW"><label for="enN">Number of trees</label><input type="range" id="enN" min="1" max="50" step="1" value="20"><output id="enNO"></output></div>
    <div class="ctl" id="enLW"><label for="enL">Learning rate</label><input type="range" id="enL" min="0.05" max="1" step="0.05" value="0.3"><output id="enLO"></output></div>
    <div class="stats"><span>Error training (70, filled) <b id="enTr"></b> CHF</span><span>Error test (30, empty) <b id="enLo"></b> CHF</span></div>
    <p class="hint" id="enMsg"></p>
  </div>
  <p class="hint">The test error is the honest one: it measures how well the model fits apartments it has never seen (RMSE). It cannot fall below the noise in the data (about 90 CHF here). The line from day 1 is at 154 CHF; the ensembles beat it because the price has a jump. If the relationship were almost linear, the simpler model would win. With 30 test apartments the values fluctuate a bit, so look at the gap between training and test.</p>
  <pre><code>from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
# X = m² of the training apartments (column), y = price
rf = RandomForestRegressor(n_estimators=200, random_state=0).fit(X, y)
gb = GradientBoostingRegressor(n_estimators=50, max_depth=1, learning_rate=0.3).fit(X, y)
# For «expensive yes/no»: RandomForestClassifier / GradientBoostingClassifier</code></pre>

  <h3 id="klass-leakage">8 · Data Leakage</h3>
  <p>Leakage means: during training the model sees information it would not have for the real prediction. Result: wonderful test scores and a model that fails in use.</p>
  <ul>
    <li><b>Target leakage</b>: A feature already contains the answer. Example from the lecture: a churn model with 100 % hits, because calls to customer service («I want to cancel») only happen <i>after</i> the cancellation.</li>
    <li><b>Random key</b>: The account number predicts something because it depends on the order of the customers (e.g. new customers have higher numbers).</li>
    <li><b>Preprocessing before the split</b>: Scaling, imputing or feature selection on all data before splitting. Solution: <code>Pipeline</code>.</li>
    <li><b>Time series</b>: Future in the training. Always split by time.</li>
  </ul>
  <div class="merk"><b>Key point</b><p>Distrust numbers that are too good. Ask for every feature: «Would I really have this value at the time of the prediction?» Suspicious signs are strikingly good validation or test scores (which collapse in production) and a single feature with an enormous weight. A large gap between training and validation, on the other hand, is overfitting, not leakage.</p></div>

  <h3 id="klass-methoden">9 · Overview: steps and methods</h3>
  <p>All steps of the workflow with the methods you choose there and the matching scikit-learn call. The numbers match the figure «The whole workflow at a glance».</p>
  <div class="tablewrap"><table>
    <tr><th>Step</th><th>Methods to choose from</th><th>When which</th><th>scikit-learn</th></tr>
    <tr><td><b>1 · Data and split</b></td><td>check class proportions, split stratified</td><td>Always <code>stratify=y</code>.</td><td><code>train_test_split(…, stratify=y)</code></td></tr>
    <tr><td><b>2 · Choose a model</b></td><td>most frequent class, logistic regression, kNN, naive Bayes, SVM, tree, random forest, gradient boosting</td><td>Baseline and logistic regression first. Tables: ensembles.</td><td><code>DummyClassifier</code>, <code>LogisticRegression</code>, …</td></tr>
    <tr><td><b>3 · Preprocessing</b></td><td>imputer, one-hot, scaler</td><td>Scale for logistic regression, kNN, SVM.</td><td><code>ColumnTransformer</code>, <code>Pipeline</code></td></tr>
    <tr><td><b>4 · Imbalance</b></td><td><code>class_weight</code>, SMOTE, undersampling</td><td>Weights first. Resampling in training only.</td><td><code>class_weight="balanced"</code>, <code>imblearn</code></td></tr>
    <tr><td><b>5 · Train</b></td><td>split or stratified k-fold CV</td><td>Hyperparameters such as <code>C</code>, <code>max_depth</code> in the CV.</td><td><code>GridSearchCV</code>, <code>StratifiedKFold</code></td></tr>
    <tr><td><b>6 · Probabilities</b></td><td>sigmoid (2 classes), softmax (several)</td><td>For threshold and ranking.</td><td><code>predict_proba</code></td></tr>
    <tr><td><b>7 · Metrics</b></td><td>accuracy, precision, recall, F1, ROC-AUC, PR-AUC</td><td>Imbalanced: F1 or PR-AUC. Always the confusion matrix.</td><td><code>classification_report</code>, <code>roc_auc_score</code></td></tr>
    <tr><td><b>8 · Threshold</b></td><td>threshold by the cost of errors</td><td>On validation, never on the test set.</td><td><code>precision_recall_curve</code></td></tr>
    <tr><td><b>9 · Test once</b></td><td>metrics with the chosen threshold</td><td>Exactly once, with baseline.</td><td><code>confusion_matrix</code></td></tr>
  </table></div>
  <div class="merk"><b>Key point</b><p>Classification is regression plus three decisions: split stratified, handle the imbalance and choose the threshold by the cost of errors.</p></div>

  <h3 id="klass-best">10 · Best practices</h3>
  <p>On top of the general <a href="#ml-best">best practices from Supervised ML</a>, for classification:</p>
  <div class="bp-check">
    <div><b>Metric and threshold</b><ul>
      <li>Accuracy only with balanced classes. Otherwise precision, recall, F1 or PR-AUC, depending on which error is more costly.</li>
      <li>Fix the cost of false positives and false negatives and choose the <b>threshold</b> on validation instead of blindly taking 0.5.</li>
      <li>Always look at the confusion matrix, not just one number.</li>
    </ul></div>
    <div><b>Split and imbalance</b><ul>
      <li><code>stratify=y</code> when splitting, so the class proportions stay the same.</li>
      <li>Try <code>class_weight="balanced"</code> first. Resampling (SMOTE, undersampling) only on the training data, inside the pipeline.</li>
      <li>The baseline is the most frequent class: with 95 % «no», 95 % accuracy is worthless.</li>
    </ul></div>
    <div><b>Models</b><ul>
      <li>Logistic regression as the first model: fast, easy to explain, gives probabilities.</li>
      <li>kNN, SVM and logistic regression need scaled features, trees do not.</li>
      <li>On tabular data, random forest and gradient boosting are usually the strongest choice. If the probabilities themselves are used, check the calibration.</li>
    </ul></div>
    <div><b>Leakage</b><ul>
      <li>Distrust numbers that are too good and check the most important features: would I have this value at the time of the prediction?</li>
      <li>With time data split by time, with several rows per person split by person (<code>GroupKFold</code>).</li>
    </ul></div>
  </div>
  <div class="merk"><b>Key point</b><p>Choose the metric by the cost of errors, set the threshold on validation, compare against the most frequent class and resample only in training.</p></div>
`,
  quiz: [
    { q: `Why is accuracy a bad measure with 1 % fraud cases?`, k: [["a model that never reports fraud has 99 %", "never report", "never flag", "always negative", "always no", "majority class", "99"], ["better: Precision, Recall, F1, AUC", "precision", "recall", "f1", "auc"], ["rare class", "rare", "imbalanced", "imbalance"]], c: ["A model that never reports fraud has 99 % accuracy and is useless; better use Precision, Recall, F1 and AUC.", "Accuracy can reach at most 50 % with fraud cases.", "Accuracy is only defined for regression.", "Accuracy does not depend on the number of cases, so it is unreliable."], a: `A model that never reports fraud has 99 % accuracy and is still useless. Precision, Recall, F1 and AUC show how well the rare class is detected.` },
    { q: `You lower the threshold from 0.5 to 0.2. What happens to Recall and Precision?`, k: [["Recall rises", "recall rises", "recall goes up", "recall increases", "higher recall", "more recall"], ["Precision falls", "precision falls", "precision usually falls", "precision drops", "precision decreases", "lower precision", "less precision", "precision goes down"], ["more false alarms", "false alarm", "false positive", "more positive"]], c: ["Recall rises, Precision usually falls, because more false alarms are added.", "Recall falls, Precision rises.", "Both rise.", "Both stay the same, only the AUC changes."], a: `More cases become positive: Recall rises (or stays the same), Precision usually falls, because more false alarms are added.` },
    { q: `What does an AUC of 0.5 mean, and what does 1 mean?`, k: [["0.5 = chance (diagonal)", "chance", "random", "diagonal", "guess"], ["1 = perfect", "perfect", "flawless", "all positives ahead"]], c: ["0.5 is chance (ROC on the diagonal), 1 is a perfect classifier.", "0.5 is perfect, 1 is chance.", "0.5 means 50 % accuracy, 1 means 100 % precision.", "0.5 means overfitting, 1 underfitting."], a: `0.5 is chance (ROC curve on the diagonal), 1 is a perfect classifier (all positives ahead of all negatives).` },
    { q: `What does the AUC measure, expressed as a probability?`, k: [["positive case gets a higher score than a negative one", "higher score", "ahead of the negative", "ahead"], ["randomly drawn pair", "random", "pair"], ["order, no threshold", "order", "ranking", "independent of the threshold"]], c: ["The probability that a random positive case gets a higher score than a random negative one.", "The share of correctly classified cases at threshold 0.5.", "The probability that a case is positive.", "The mean precision over all classes."], a: `The probability that the model gives a randomly drawn positive case a higher score than a randomly drawn negative one (a random pair, ties count half). It only rates the order, independent of the threshold.` },
    { q: `With 1 % positives your model has a ROC-AUC of 0.93. Why is that not enough, and what do you report as well?`, k: [["ROC uses rates, many negatives go unnoticed", "rates", "many negatives", "fpr"], ["precision can still be low", "precision"], ["PR-AUC, chance = share of positives", "pr auc", "average precision", "average_precision"]], c: ["The ROC only uses rates; despite a high AUC, precision can be low. Also report the PR-AUC (chance = share of positives).", "0.93 is too low, a model is only usable from 0.99.", "The AUC is not defined for rare classes.", "You also report the accuracy, because it is more precise with rare classes."], a: `The ROC only uses rates within each class. With so many negatives even a small FPR gives more false alarms than hits, so precision can be low. Also report the PR-AUC (<code>average_precision_score</code>); its chance level is the share of positives, here 0.01.` },
    { q: `Why is <code>roc_auc_score(y_val, model.predict(X_val))</code> wrong?`, k: [["predict only returns 0/1", "0 1", "only classes", "classes instead"], ["curve with only one point", "one point", "threshold 0 5"], ["use predict_proba", "predict proba"]], c: ["predict only returns 0/1: the curve has one point, the AUC is too low. Correct: predict_proba(X_val)[:, 1].", "roc_auc_score needs the training data, not the validation data.", "The arguments are swapped, y_val must come second.", "It is correct, predict and predict_proba give the same AUC."], a: `<code>predict</code> only returns 0/1, i.e. only the classes at threshold 0.5. The ROC curve then has one point, and the AUC is too low. Use the score instead: <code>predict_proba(X_val)[:, 1]</code>.` },
    { q: `What happens in kNN with k = 1 and with k = N?`, k: [["k = 1: follows every training point, overfitting", "overfit", "training point", "every point", "memoris", "memoriz"], ["k = N: always the majority class", "majority", "most common class", "always the same", "underfit"]], c: ["k = 1 overfits (follows every point), k = N always predicts the majority class.", "k = 1 always predicts the majority class, k = N overfits.", "Both values give the same result.", "k = 1 is underfitting, k = N is perfect on training."], a: `k = 1 follows every training point (overfitting, perfect on training). k = N always predicts the majority class (underfitting).` },
    { q: `How do bagging and boosting differ?`, k: [["bagging: parallel, averaging", "parallel", "average", "mean", "random sample", "bootstrap"], ["boosting: one after another, remaining errors", "one after another", "sequential", "residual", "remaining error", "corrects", "correct the"], ["variance resp. bias", "variance", "bias"]], c: ["Bagging: parallel on samples, averages (variance ↓). Boosting: one after another, corrects remaining errors (bias ↓).", "Bagging: one after another, corrects errors. Boosting: parallel and averages.", "Bagging uses a single tree, boosting many.", "Both train in parallel, only the depth of the trees differs."], a: `Bagging trains many models in parallel on random samples and averages them (reduces variance). Boosting trains one after another; each model corrects the remaining errors of the overall model so far (reduces bias, more prone to noise).` },
    { q: `How does data leakage arise, and how do you prevent it with scaling and imputation?`, k: [["information from test or future data in training", "test", "future"], ["fit only on the training data", "training data", "only train", "fit only", "only on train"], ["Pipeline / cross-validation", "pipeline", "cross validation"]], c: ["Test knowledge flows into training; fit everything that learns only on the training data, best inside a Pipeline.", "The model trains too long; you stop earlier.", "There is too little data; you collect more.", "The classes are imbalanced; you apply SMOTE."], a: `Information from test or future data flows into the training. Fit all learning preprocessing steps only on the training data, most easily with a Pipeline inside the cross-validation.` },
    { q: `When may you apply resampling (e.g. SMOTE)?`, k: [["only on the training data", "only training", "training data", "only on train"], ["not on validation or test", "validation", "test", "artificial"]], c: ["Only on the training data, never on validation or test.", "Always before the split so all data is alike.", "Only on the test set to balance it.", "On all data, because more examples never hurt."], a: `Only on the training data, never on validation or test. Otherwise you evaluate on artificial data.` },
    { q: `Why is a kNN model as large as its training data?`, k: [["learns no parameters", "no parameters", "learns nothing", "stores"], ["stores all training points", "all training points", "all training data", "whole dataset", "entire dataset", "all points"], ["searches the k nearest", "nearest", "neighbor", "neighbour", "distance"]], c: ["kNN stores all training points and searches the k nearest for every prediction.", "kNN has as many parameters as features times classes.", "kNN stores only the class centres.", "kNN first compresses the data with PCA."], a: `kNN learns no parameters; it stores all training points and searches the k nearest of them for every prediction. The model <i>is</i> the dataset.` },
    { q: `What is a feedback loop in retraining?`, k: [["model decides which cases get a label", "model decides", "model determines", "which cases", "selection"], ["training only sees cases let through", "let through", "only approved", "only the approved", "only the cases"], ["cannot correct its errors", "cannot correct", "can not correct", "cannot see its", "blind", "reinforces"]], c: ["The model decides which cases get labels; the new training only sees those and cannot correct its errors.", "The new model is trained on the old model's predictions and becomes slower.", "The data drifts because the world changes.", "The model is trained several times on the same training set."], a: `The model decides which cases get a label (e.g. only approved loans show whether they are repaid). The new training then only sees the cases the old model let through and cannot correct its errors.` },
    { q: `What does the sigmoid function do in logistic regression?`, a: `It squeezes the arbitrarily large value <code>z = w·x + b</code> into the range 0 to 1 so it can be read as a probability: <code>p = 1 / (1 + e^(−z))</code>. A threshold (default 0.5) turns it into a class.` },
    { q: `Why are classifiers trained with cross-entropy instead of MSE?`, a: `For a confidently wrong prediction (p near 0 for y = 1) the cross-entropy (−ln p) grows without bound and has a steep slope. With MSE the slope there is almost zero, so the model would barely learn from its worst mistakes.`, c: [`For confidently wrong predictions the slope of cross-entropy is large`, `With MSE the slope there is almost zero`, `Cross-entropy is faster to compute`, `MSE cannot be differentiated`], ok: 2 },
    { q: `What do TP, FP, FN and TN mean, and how do you remember them?`, a: `The second letter is what the model says (positive/negative), the first whether it is right (true/false). FP = model says positive, wrong (false alarm); FN = model says negative, wrong (missed case).`, c: [`FP: model says positive and is wrong (false alarm)`, `FN: model says negative and is wrong (missed case)`, `FP: model says negative and is wrong`, `TN: model says positive and is right`], ok: 2 },
    { q: `How are precision and recall computed from the confusion matrix?`, a: `Precision = TP / (TP + FP): of all alarms, how many are right? Recall = TP / (TP + FN): of all real cases, how many does the model find? F1 is their harmonic mean.`, c: [`Precision = TP / (TP + FP)`, `Recall = TP / (TP + FN)`, `Precision = TP / (TP + FN)`, `Recall = TN / (TN + FP)`], ok: 2 },
    { q: `What is the difference between micro, macro and weighted averaging with several classes?`, a: `Micro: add up all TP, FP, FN across classes, then compute. Macro: compute the measures per class and average them unweighted, every class counts equally. Weighted: like macro, but weighted by class size.`, c: [`Macro: every class counts equally`, `Weighted: weighted by class size`, `Micro: every class counts equally`, `Macro: weighted by class size`], ok: 2 },
    { q: `What is softmax, and what is one-vs-all?`, a: `Softmax generalises the sigmoid function to several classes: all probabilities are positive and sum to 1. One-vs-all trains a two-class model per class against all others; the highest probability wins.` },
    { q: `What is “naive” about naive Bayes?`, a: `It pretends the features are independent of each other. Then the per-feature probabilities can simply be multiplied and combined with Bayes’ theorem and the prior into the class probability.`, c: [`It assumes the features are independent of each other`, `It ignores the prior`, `It needs no training data`, `It knows only one feature`] },
    { q: `What are support vectors, and what does the parameter C of an SVM control?`, a: `The points on the edge of the margin; only they determine the separating line. C controls how costly margin violations are: large C = narrow street, few errors allowed (risk of overfitting); small C = wide street, more errors tolerated.`, c: [`Only the support vectors determine the separating line`, `Large C: narrow street, few violations allowed`, `Large C: wide street, many violations allowed`, `All points determine the line equally`], ok: 2 },
    { q: `How does a decision tree choose the question at a node, and what is the Gini value of a node with 5 and 5?`, a: `It picks the question (feature and threshold) that separates the classes best, measured by Gini or information gain. 5 against 5 is maximally impure: Gini = 0.5.` },
    { q: `Why does a random forest need samples with replacement and random features per split?`, a: `So that the trees become different and do not all err in the same place. On average their errors cancel out; this lowers the variance.`, c: [`So that the trees become different`, `So that their errors cancel out on average (less variance)`, `So that every tree sees all the data`, `So that the trees learn the residuals one after another`], ok: 2 },
    { q: `What does each new tree learn in gradient boosting, and what is the learning rate for?`, a: `It learns the residual error (true value minus the prediction so far). Only a fraction of it is added, the learning rate, so that no single tree gets too much weight. Boosting mainly lowers the bias.`, c: [`Each new tree learns the residual error`, `The learning rate adds only a fraction of each tree`, `All trees are trained at the same time and independently`, `Boosting mainly lowers the variance`], ok: 2 },
    { q: `What is the difference between loss and metric for a classifier?`, a: `The loss (log loss, hinge, Gini) is optimised during training and must be differentiable. The metric (precision, recall, F1, AUC) judges the model afterwards and should fit the problem.` },
    { q: `What is <code>stratify=y</code> for in the split?`, a: `Train and test get the same class proportions as the whole data. With rare classes, otherwise hardly any positives may end up in the test set by chance.` },
  ],
});

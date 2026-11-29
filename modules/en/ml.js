/* English texts for the module "ml" (Supervised Learning: regression). Fields replace the German ones when the language is EN. */
LernApp.translate('ml', {
  nav: 'Supervised ML',
  title: `Supervised Learning: regression`,
  kicker: `Module 2 · Supervised Learning: regression · Fri 23.10.`,
  summary: `Gradient descent to hyperparameters`,
  html: `  <p>In supervised learning you give the model examples with a known answer. In <b>regression</b> the answer is a number (e.g. a house price). The model should learn from this to make good guesses for <i>new</i> cases. One rule applies: the quality of the data limits the quality of the model (<i>garbage in, garbage out</i>), and this holds for the features just as much as for the labels.</p>

  <p class="note">Prerequisite: the chapter «Maths basics» explains what a derivative and the gradient are. Here we start straight away with learning.</p>

  <h3 id="ml-ablauf">The whole workflow at a glance</h3>
  <p>Every model starts with exploratory data analysis (EDA). It shows which preprocessing is needed and which model makes sense.</p>
  <p class="hint">Click a step in the diagram: the explanation opens below it, with links to the matching places in the chapter.</p>
  <figure class="fig ab-fig">
    <div class="ab-scroll">
    <svg viewBox="-50 0 830 858" role="img" aria-label="Workflow of an ML project: raw data, 80/20 split, EDA on the training data, manual feature selection with domain knowledge, compute preprocessing and scaling on the training data only, automatic feature selection in the pipeline, training and validation with a loop over hyperparameters, choose the best model, test data exactly once at the end.">
      <defs>
        <marker id="ab-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" style="fill:var(--line)"/>
        </marker>
        <marker id="ab-al" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" style="fill:var(--warn)"/>
        </marker>
      </defs>

      <g class="ab-step" data-s="1" tabindex="0" role="button" aria-expanded="false" aria-label="Step 1: show explanation">
      <rect x="60" y="20" width="300" height="52" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="42" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">1 · Load raw data</text>
      <text x="210" y="60" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">check rows, columns, data types</text>
      </g>
      <line x1="210" y1="72" x2="210" y2="104" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>

      <g class="ab-step" data-s="2" tabindex="0" role="button" aria-expanded="false" aria-label="Step 2: show explanation">
      <rect x="60" y="104" width="300" height="52" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="126" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">2 · Split</text>
      <text x="210" y="144" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">separate first, before analysing anything</text>
      </g>
      <line x1="360" y1="130" x2="440" y2="130" marker-end="url(#ab-al)" style="stroke:var(--warn);stroke-width:1.5;stroke-dasharray:6 4;fill:none"/>
      <text x="400" y="122" text-anchor="middle" style="fill:var(--warn);font-size:11.5px;font-family:var(--f-mono)">20 %</text>
      <g class="ab-step" data-s="t" tabindex="0" role="button" aria-expanded="false" aria-label="Test set: show explanation">
      <rect x="440" y="104" width="240" height="52" rx="6" style="fill:var(--warn-soft);stroke:var(--warn);stroke-width:1.5;stroke-dasharray:6 4"/>
      <text x="560" y="126" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body);fill:var(--warn)">Test set: locked</text>
      <text x="560" y="144" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">don't look, don't touch</text>
      </g>
      <path d="M680,130 H745 V826 H360" marker-end="url(#ab-al)" style="stroke:var(--warn);stroke-width:1.5;stroke-dasharray:6 4;fill:none"/>

      <line x1="210" y1="156" x2="210" y2="188" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>
      <text x="222" y="177" style="fill:var(--muted);font-size:11.5px;font-family:var(--f-mono)">80 % Train + Val</text>

      <g class="ab-step" data-s="3" tabindex="0" role="button" aria-expanded="false" aria-label="Step 3: show explanation">
      <rect x="60" y="188" width="300" height="52" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="210" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">3 · Look at the data (EDA)</text>
      <text x="210" y="228" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">only on the 80 %, without a model</text>
      </g>
      <line x1="360" y1="214" x2="410" y2="214" marker-end="url(#ab-a)" style="stroke:var(--accent);stroke-width:1.5;fill:none"/>

      <rect x="410" y="168" width="300" height="130" rx="8" style="fill:none;stroke:var(--accent);stroke-width:1.5;stroke-dasharray:3 4"/>
      <text x="424" y="188" style="fill:var(--accent);font-size:12px;font-weight:600;font-family:var(--f-body)">What you look for</text>

      <g transform="translate(428,200)">
        <rect x="0" y="34" width="9" height="12" style="fill:var(--accent)"/>
        <rect x="11" y="20" width="9" height="26" style="fill:var(--accent)"/>
        <rect x="22" y="4" width="9" height="42" style="fill:var(--accent)"/>
        <rect x="33" y="14" width="9" height="32" style="fill:var(--accent)"/>
        <rect x="44" y="30" width="9" height="16" style="fill:var(--accent)"/>
        <rect x="55" y="42" width="9" height="4" style="fill:var(--accent)"/>
        <line x1="0" y1="46.5" x2="66" y2="46.5" style="stroke:var(--line);stroke-width:1.5;fill:none"/>
      </g>
      <text x="461" y="268" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">Distributions</text>
      <text x="461" y="283" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">Outliers</text>

      <g transform="translate(538,200)">
        <line x1="0" y1="46.5" x2="66" y2="46.5" style="stroke:var(--line);stroke-width:1.5;fill:none"/>
        <line x1="0.5" y1="0" x2="0.5" y2="46" style="stroke:var(--line);stroke-width:1.5;fill:none"/>
        <circle cx="10" cy="38" r="2.5" style="fill:var(--accent)"/><circle cx="18" cy="32" r="2.5" style="fill:var(--accent)"/>
        <circle cx="26" cy="35" r="2.5" style="fill:var(--accent)"/><circle cx="32" cy="24" r="2.5" style="fill:var(--accent)"/>
        <circle cx="42" cy="20" r="2.5" style="fill:var(--accent)"/><circle cx="48" cy="26" r="2.5" style="fill:var(--accent)"/>
        <circle cx="56" cy="10" r="2.5" style="fill:var(--accent)"/><circle cx="62" cy="14" r="2.5" style="fill:var(--accent)"/>
      </g>
      <text x="571" y="268" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">Relationship</text>
      <text x="571" y="283" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">feature ↔ target</text>

      <g transform="translate(648,200)">
        <rect x="0" y="0" width="20" height="14" opacity="1" style="fill:var(--accent)"/>
        <rect x="22" y="0" width="20" height="14" opacity="0.2" style="fill:var(--accent)"/>
        <rect x="44" y="0" width="20" height="14" opacity="0.75" style="fill:var(--accent)"/>
        <rect x="0" y="16" width="20" height="14" opacity="0.2" style="fill:var(--accent)"/>
        <rect x="22" y="16" width="20" height="14" opacity="1" style="fill:var(--accent)"/>
        <rect x="44" y="16" width="20" height="14" opacity="0.35" style="fill:var(--accent)"/>
        <rect x="0" y="32" width="20" height="14" opacity="0.75" style="fill:var(--accent)"/>
        <rect x="22" y="32" width="20" height="14" opacity="0.35" style="fill:var(--accent)"/>
        <rect x="44" y="32" width="20" height="14" opacity="1" style="fill:var(--accent)"/>
      </g>
      <text x="680" y="268" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">Correlations</text>
      <text x="680" y="283" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">Missing values</text>

      <line x1="210" y1="240" x2="210" y2="300" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>
      <text x="222" y="274" style="fill:var(--muted);font-size:11.5px;font-family:var(--f-mono)">this sets the strategy</text>

      <g class="ab-step" data-s="4" tabindex="0" role="button" aria-expanded="false" aria-label="Step 4: show explanation">
      <rect x="60" y="300" width="300" height="52" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="322" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">4 · Feature selection (manual)</text>
      <text x="210" y="340" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">expertise + EDA: drop IDs, leakage, duplicates</text>
      </g>
      <line x1="210" y1="352" x2="210" y2="384" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>

      <g class="ab-step" data-s="5" tabindex="0" role="button" aria-expanded="false" aria-label="Step 5: show explanation">
      <rect x="60" y="384" width="300" height="52" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="406" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">5 · Define preprocessing</text>
      <text x="210" y="424" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">e.g. median from training data only (fit)</text>
      </g>
      <line x1="210" y1="436" x2="210" y2="468" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>

      <g class="ab-step" data-s="6" tabindex="0" role="button" aria-expanded="false" aria-label="Step 6: show explanation">
      <rect x="60" y="468" width="300" height="52" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="490" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">6 · Scale</text>
      <text x="210" y="508" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">fit the scaler on training data only, too</text>
      </g>
      <line x1="210" y1="520" x2="210" y2="552" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>

      <g class="ab-step" data-s="7" tabindex="0" role="button" aria-expanded="false" aria-label="Step 7: show explanation">
      <rect x="60" y="552" width="300" height="52" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="574" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">7 · Feature selection (automatic)</text>
      <text x="210" y="592" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">optional · filter, wrapper, embedded in the pipeline</text>
      </g>
      <line x1="210" y1="604" x2="210" y2="636" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>
      <line x1="360" y1="578" x2="410" y2="578" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>
      <rect x="410" y="560" width="300" height="94" rx="8" style="fill:none;stroke:var(--accent);stroke-width:1.5;stroke-dasharray:3 4;stroke:var(--line)"/>
      <text x="424" y="580" style="fill:var(--muted);font-size:12px;font-family:var(--f-body);font-weight:600">Filter</text>
      <text x="494" y="580" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">correlation or F-test with target</text>
      <text x="424" y="602" style="fill:var(--muted);font-size:12px;font-family:var(--f-body);font-weight:600">Wrapper</text>
      <text x="494" y="602" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">RFE: model drops features</text>
      <text x="424" y="624" style="fill:var(--muted);font-size:12px;font-family:var(--f-body);font-weight:600">Embedded</text>
      <text x="494" y="624" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">L1 (Lasso), tree importance</text>
      <text x="424" y="644" style="fill:var(--muted);font-size:11.5px;font-family:var(--f-mono)">not the same: PCA creates new features</text>

      <g class="ab-step" data-s="8" tabindex="0" role="button" aria-expanded="false" aria-label="Step 8: show explanation">
      <rect x="60" y="636" width="300" height="60" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="659" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">8 · Train and validate</text>
      <text x="210" y="677" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">75:25 split or cross-validation</text>
      </g>
      <path d="M60,680 H34 V652 H60" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>
      <text x="26" y="666" text-anchor="end" style="fill:var(--muted);font-size:11.5px;font-family:var(--f-mono)">Hyper-</text>
      <text x="26" y="680" text-anchor="end" style="fill:var(--muted);font-size:11.5px;font-family:var(--f-mono)">parameters</text>
      <line x1="210" y1="696" x2="210" y2="728" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>

      <g class="ab-step" data-s="9" tabindex="0" role="button" aria-expanded="false" aria-label="Step 9: show explanation">
      <rect x="60" y="728" width="300" height="52" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="750" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">9 · Choose the best model</text>
      <text x="210" y="768" text-anchor="middle" style="fill:var(--muted);font-size:12px;font-family:var(--f-body)">based on validation, retrain on the 80 %</text>
      </g>
      <line x1="210" y1="780" x2="210" y2="806" marker-end="url(#ab-a)" style="stroke:var(--line);stroke-width:1.5;fill:none"/>

      <g class="ab-step" data-s="10" tabindex="0" role="button" aria-expanded="false" aria-label="Step 10: show explanation">
      <rect x="60" y="806" width="300" height="40" rx="6" style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"/>
      <text x="210" y="831" text-anchor="middle" style="fill:var(--fg);font-size:14px;font-weight:600;font-family:var(--f-body)">10 · Evaluate once on the test set</text>
      </g>
      <text x="738" y="816" text-anchor="end" style="fill:var(--warn);font-size:11.5px;font-family:var(--f-mono)">transform with train median and train scaler</text>
    </svg>
    </div>
    <div class="ab-detail" id="abDetail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Close">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>EDA (blue) comes before preprocessing and the model. The test set (orange) is split off right at the start and only used in the last step, so that the test result is not distorted by knowledge from the test data.</figcaption>
  </figure>
  <div class="merk"><b>Look at the data first</b><p>Without EDA you don't know whether values are missing, whether outliers distort the median or mean, whether you need to scale, or whether the classes are unevenly distributed. The EDA determines steps 4 to 8.</p></div>
  <div class="falle"><b>Data leakage</b><p>Do the EDA on the 80 % only, too. Feature selection, median and scaler are computed, like the model, from the training data only, most safely inside each cross-validation round. Otherwise knowledge from the test data leaks in and the validation is too optimistic.</p></div>

  <h3 id="ml-gd">1 · Gradient descent: how a model «learns»</h3>
  <p>Imagine fog on a mountain. You want to get down to the valley, but you can only see how steep the ground under your feet is. So you keep taking a step downhill. That is exactly what the algorithm does.</p>
  <pre><code>x_neu = x_alt - lernrate * steigung_bei(x_alt)</code></pre>
  <p>The <b>slope</b> (the derivative, see the chapter «Maths basics») tells you the direction. The <b>learning rate</b> sets the step size. Too small: you hardly make progress. Too large: you jump past the valley. Here is the function <code>y = x²</code>, the valley is at 0:</p>

  <div class="demo" id="gdDemo">
    <div class="tag">Demo</div><h4>Gradient descent on y = x²</h4>
    <svg class="plot" id="gdSvg" viewBox="0 0 320 200" role="img" aria-label="Parabola with gradient descent steps"></svg>
    <div class="ctl"><label for="gdLr">Learning rate</label><input type="range" id="gdLr" min="0.05" max="1.1" step="0.05" value="0.2"><output id="gdLrO"></output></div>
    <div class="btnrow"><button class="pri" id="gdStep">1 step</button><button id="gdTen">10 steps</button><button id="gdReset">Reset</button></div>
    <div class="stats"><span>Step <b id="gdN">0</b></span><span>x = <b id="gdX"></b></span><span>y = <b id="gdY"></b></span></div>
    <p class="hint" id="gdMsg"></p>
  </div>
  <p>Try 0.1, 0.5, 1.0 and 1.05. At 1.0 it only jumps back and forth; above that it moves further and further away. Real problems also have many valleys (local minima). One strategy is to reduce the learning rate over time.</p>

  <p class="note"><b>With the 10 apartments:</b> Here we are not looking for x, but for the slope <code>w</code> and the intercept <code>b</code> of the price line <code>price = b + w·m²</code> (we look at <code>w</code>, <code>b</code> moves along). The error (MSE) depends on <code>w</code> the way <code>y = x²</code> depends on x: a valley. If you start at <code>w = 0</code> (a horizontal line at the average price of 1841 CHF), the MSE is about 151,000. Gradient descent pushes <code>w</code> downhill step by step until, at <code>w ≈ 13.6</code> CHF per m², the MSE is only about 10,600.</p>

  <h3 id="ml-linreg">2 · Linear regression: the best line</h3>
  <p>We are looking for the line <code>y = a·x + b</code> that lies as close as possible to all points. How close is measured by the <b>loss function</b>. The deviation of a point from the line is called the <b>residual</b>.</p>
  <div class="tablewrap"><table>
    <tr><th>Measure</th><th>Meaning</th></tr>
    <tr><td><b>MAE</b></td><td>mean absolute error: average of the absolute values of the residuals</td></tr>
    <tr><td><b>MSE</b></td><td>mean squared error: punishes large outliers much more (RMSE = its square root, back in the unit of y)</td></tr>
    <tr><td><b>R²</b></td><td>what percentage of the error the regression removes compared with «always guess the mean». 0 = no better than the mean, 1 = perfect. On new data R² can also be negative (worse than the mean)</td></tr>
  </table></div>
  <p class="note"><b>With the 10 apartments:</b> The best line through all 10 apartments is <code>price = 799 + 13.6·m²</code>. Each extra square metre costs 13.6 CHF on average. The errors: <b>R² = 0.93</b>, <b>MAE ≈ 86 CHF</b>, <b>RMSE ≈ 103 CHF</b> (the square root of the MSE of 10,600). Without a model, using the average price of 1841 CHF for all, R² would be 0.</p>
  <div class="demo" id="lrDemo">
    <div class="tag">Demo</div><h4>Fit the line yourself</h4>
    <svg class="plot" id="lrSvg" viewBox="0 0 320 220" role="img" aria-label="Points with regression line and red residuals"></svg>
    <div class="ctl"><label for="lrA">Slope</label><input type="range" id="lrA" min="-1" max="2" step="0.05" value="0"><output id="lrAO"></output></div>
    <div class="ctl"><label for="lrB">Intercept</label><input type="range" id="lrB" min="-2" max="8" step="0.1" value="5"><output id="lrBO"></output></div>
    <div class="btnrow"><button class="pri" id="lrBest">Best line (least squares)</button><button id="lrMean">Mean only</button></div>
    <div class="stats"><span>MAE <b id="lrMae"></b></span><span>MSE <b id="lrMse"></b></span><span>R² <b id="lrR2"></b></span></div>
    <p class="hint">The red lines are the residuals. If you only take the mean, R² is exactly 0. The best line minimises the squared error.</p>
  </div>
  <p>Gradient descent is how a computer finds these values: start with random coefficients, measure the error, change the coefficients slightly, repeat until it stops getting better. <b>Several features</b> simply mean more coefficients. For curves you use <b>polynomial regression</b> (x, x², x³ as features).</p>

  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">Example: 10 apartments, several features</h4>
  <p>The price is the target <code>y</code>, the features are <code>qm</code> (m²), <code>Zimmer</code> (rooms) and <code>Lage</code> (location, 1 = poor to 5 = top; encoded as a number). You can only draw two axes: here x = m², y = price, the <b>point size</b> shows the rooms and the <b>colour strength</b> the location.</p>
  <div class="demo" id="whDemo">
    <div class="tag">Demo</div><h4>10 apartments: one feature or three</h4>
    <svg class="plot" id="whSvg" viewBox="0 0 320 230" role="img" aria-label="Scatter plot of m² against price with regression line or predictions and residuals"></svg>
    <div class="btnrow"><button class="pri" id="whOne">m² only</button><button id="whAll">m², rooms, location</button></div>
    <div class="stats"><span>R² <b id="whR2"></b></span><span>Error (MAE) <b id="whMae"></b> CHF</span></div>
    <div class="tablewrap"><table id="whTab"></table></div>
    <p class="hint">With one feature this is a line in 2D. With three features there is no longer a line you can draw: the model predicts a price for each apartment (empty circles), and the red lines are the deviations. The table shows the weights after the StandardScaler: the larger the absolute value, the more strongly the feature drives the price, as long as the features are not strongly correlated. For m² and rooms (r = 0.996) the split between the two is almost arbitrary, see regularisation. Note: R² is measured on the training data here; with 10 apartments and 4 numbers in the model, this is only a demo.</p>
  </div>

  <p>Take two features (m² and rooms), and each apartment becomes a point in a <b>3D space</b>: one axis per feature, the third axis is the price. The model is no longer a line but a <b>plane</b>.</p>
  <div class="demo" id="r3Demo">
    <div class="tag">Demo</div><h4>3D space: m², rooms, price</h4>
    <svg class="plot" id="r3Svg" viewBox="0 0 320 316" role="img" aria-label="3D view: 10 apartments as points and the regression plane" style="touch-action:none;cursor:grab;max-width:430px;margin:0 auto;position:sticky;top:8px;z-index:1"></svg>
    <div class="ctl"><label for="r3Az">Rotate</label><input type="range" id="r3Az" min="-180" max="180" step="1" value="-35"><output id="r3AzO"></output></div>
    <div class="ctl"><label for="r3El">Tilt</label><input type="range" id="r3El" min="0" max="80" step="1" value="25"><output id="r3ElO"></output></div>
    <div class="btnrow"><button id="r3Top">View m² / price</button><button id="r3Side">View rooms / price</button><button id="r3Reset">Reset</button></div>
    <div class="stats"><span>R² (m² + rooms) <b id="r3R2"></b></span></div>
    <p class="hint">You can also drag in the picture. Filled points are the real prices, the red line is the distance to the plane. The buttons show you the flat 2D views: from the front you see m² against price as in the chart above, from the side rooms against price. The 3D space contains both at once. Location is missing here because a 4th axis could no longer be drawn.</p>
  </div>

  <h4 style="margin:12px 0 4px;font-family:var(--f-display)">What <code>fit()</code> does: learning the weights</h4>
  <p>Many models (e.g. <code>SGDRegressor</code>, neural networks) learn with gradient descent. <code>LinearRegression</code>, by contrast, computes the solution directly, but ends up at the same result. Gradient descent starts with weights at 0, measures the error, pushes each weight a little in the direction that reduces the error (the gradient from the maths chapter), and repeats. Here you see it on the 10 apartments with the <b>scaled</b> features. The price is in 1000 CHF.</p>
  <div class="demo" id="ftDemo">
    <div class="tag">Demo</div><h4>Learning the weights, step by step</h4>
    <svg class="plot" id="ftSvg" viewBox="0 0 320 270" role="img" aria-label="Bars of the three weights and error curve over the learning steps"></svg>
    <div class="ctl"><label for="ftLr">Step size</label><input type="range" id="ftLr" min="0.02" max="0.6" step="0.01" value="0.1"><output id="ftLrO"></output></div>
    <div class="btnrow"><button class="pri" id="ftStep">1 step</button><button id="ftRun">Learn (animation)</button><button id="ftReset">Reset</button></div>
    <div class="stats"><span>Step <b id="ftN"></b></span><span>Error (MSE) <b id="ftMse"></b></span></div>
    <p class="hint" id="ftEq"></p>
    <p class="hint">Bars: current weights. The vertical lines are the values that the exact solution (<code>LinearRegression</code>) finds. <b>So weighting means:</b> each step moves a weight against its gradient until the error stops falling. Steps that are too large overshoot the target (the error explodes), steps that are too small take a very long time. m² and rooms are related, which is why they find their values more slowly.</p>
  </div>

  <h3 id="ml-prep">3 · Preparing the data</h3>
  <h4 id="ml-missing" style="margin:12px 0 4px;font-family:var(--f-display)">Missing values</h4>
  <ul>
    <li><b>Delete</b>: simple, but you lose data.</li>
    <li><b>Fill in (imputation)</b>: mean/median (fast, ignores relationships), mode or constant (also for categories, can distort), k-nearest neighbours (more accurate, expensive), regression or interpolation.</li>
  </ul>
  <p>Missing values may occur in training, validation and test. Important: an imputation rule that is computed from data is <b>learned from the training data only</b>. For example, the imputer computes the median there and then uses exactly this median for validation and test too:</p>
  <pre><code>from sklearn.impute import SimpleImputer

imputer = SimpleImputer(strategy="median")
X_train_clean = imputer.fit_transform(X_train)  # learns medians and fills training
X_val_clean = imputer.transform(X_val)          # uses the same medians
X_test_clean = imputer.transform(X_test)        # uses the same medians</code></pre>
  <div class="merk"><b>Key point</b><p><code>fit</code> only on training data, <code>transform</code> on all data sets. This way, for example, the test median is not used and data leakage is avoided. The separate notebook shows this with 10 rows and 4 features.</p></div>
  <p class="note"><b>With the 10 apartments:</b> If the m² value is missing for the largest apartment (130 m², 5.5 rooms), the mean of the other nine gives 71 m²: far off, because it ignores the rooms. A regression of m² on rooms estimates 132 m², and k-nearest neighbours (the apartment with the most similar number of rooms, 4.5 rooms) gives 110 m². Both use the relationship between the features.</p>
  <h4 id="ml-scaling" style="margin:12px 0 4px;font-family:var(--f-display)">Scaling</h4>
  <p>Features have very different orders of magnitude (consumption 8 l/100km, engine size 3600 cc). Without scaling, the large numbers dominate. That is why you bring them all onto a comparable scale.</p>
  <div class="tablewrap"><table>
    <tr><th>Method</th><th>Result</th></tr>
    <tr><td>Standard Scaling</td><td>mean 0, standard deviation 1 (shape of the distribution stays)</td></tr>
    <tr><td>Min-Max Scaling</td><td>values between 0 and 1</td></tr>
    <tr><td>Mean Normalization</td><td>mean 0, values between -1 and 1</td></tr>
  </table></div>
  <p class="note"><b>With the 10 apartments:</b> <code>qm</code> lies between 35 and 130, <code>Zimmer</code> between 1.5 and 5.5, <code>Lage</code> between 2 and 5. Without scaling, the m² numbers would dominate every distance-based model (kNN, SVM) and gradient descent. With standard scaling (mean 76.8 m², spread 27.7 m²) the 130 m² apartment becomes <code>(130 − 76.8) / 27.7 ≈ 1.9</code>. With min-max it becomes 1, the 35 m² apartment 0 and the 70 m² apartment 0.37.</p>
  <h4 id="ml-cat" style="margin:12px 0 4px;font-family:var(--f-display)">Categories as numbers</h4>
  <p>Never encode weekdays simply as 1, 2, 3: that would claim «Wednesday is greater than Monday». Use <b>one-hot encoding</b> instead: one column per category with 0 or 1.</p>
  <p class="note"><b>With the 10 apartments:</b> <code>Lage</code> (location) is a rating from 1 to 5 here and therefore already a number with an order, which is fine. If the location were a district (Altstadt, Seefeld, Hardau), there would be no order: then each district gets its own 0/1 column (one-hot), not 1, 2, 3.</p>
  <pre><code>from sklearn.preprocessing import StandardScaler
X = pd.DataFrame(StandardScaler().fit_transform(data), columns=data.columns)

data["einkommen_klasse"] = pd.cut(data["MedInc"], bins=[-1, 3, 6, 16],
                                  labels=["low", "medium", "high"])
data = pd.get_dummies(data, columns=["einkommen_klasse"])   # one-hot</code></pre>
  <div class="falle"><b>Pitfall (data leakage)</b><p>In the slides' example, scaling is done <i>before</i> splitting to keep things simple. The clean way is to fit the scaler on the training data only, because the scaler is also «trained»: it learns the mean and spread. If validation or test data flow in, their information leaks into the model (data leakage). This is exactly what <code>Pipeline</code> is for (see below). More on data leakage comes on the course day on classification.</p></div>

  <h3 id="ml-split">4 · Train, validation, test and cross-validation</h3>
  <p>A model that does well on its training data can still fail on new data. We want to know the performance on <b>unseen</b> data (generalisation). That is why we split the data randomly, e.g. 60/20/20:</p>
  <div class="steps">
    <div class="st"><b>Training (60 %)</b><span>The model learns here.</span></div>
    <div class="st"><b>Validation (20 %)</b><span>Compare models and settings.</span></div>
    <div class="st"><b>Test (20 %)</b><span>At the end, only once.</span></div>
  </div>
  <p>Why not use the test set right away? Because you look at the validation set often while fine-tuning, and so it is indirectly learned too. The test is the exam you only sit at the end. Before that, you retrain the best model on training and validation together (more data helps) and only evaluate this model once on the test set. By the way, 60/20/20 is the same as 80/20 and then 75:25 of that.</p>
  <p><b>Cross-validation (k-fold)</b>: The data is split into k equal parts. k times you train on k−1 parts and test on the remaining one, then you take the average. This uses the data better, but costs k times more computing time. Variants: stratified (same class proportions per part) and leave-one-out.</p>
  <div class="merk"><b>CV produces k different models</b><p>With 5-fold CV you get <b>5 separately trained models</b> with the same settings (algorithm and hyperparameters), but different learned parameters, because each sees different training data. They are only used for measuring and are discarded afterwards. What remains is the average of the k errors as an estimate for this configuration. The final model only comes into being when you retrain the best configuration once on all the training data.</p></div>
  <p class="note"><b>With the 10 apartments:</b> With 10 apartments, 10-fold is the same as <b>leave-one-out</b>: ten times you train on 9 apartments and test on the tenth. The line from above has an RMSE of 103 CHF on the known apartments, and <b>123 CHF</b> on the apartment left out each time. This second value is the more honest number.</p>
  <pre><code>from sklearn.pipeline import Pipeline
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score

pipe = Pipeline([("scaler", StandardScaler()), ("model", LinearRegression())])
scores = cross_val_score(pipe, X, y, cv=10,    # 10 folds
                         scoring="neg_root_mean_squared_error")   # without scoring: R²
-scores.mean(), scores.std()                   # RMSE (sklearn returns it negative)</code></pre>
  <p class="hint"><code>-scores.mean()</code> averages the RMSE of the individual folds. With leave-one-out each fold has only one apartment, so the average is the mean absolute error (here 105 CHF). The 123 CHF above is the root of the mean squared error over all 10 predictions (<code>cross_val_predict</code>, then RMSE).</p>
  <p><b>How many runs?</b> With k folds there are k runs; each row is validation exactly once and training k−1 times. In each run a <b>new</b> model (and with a pipeline also a new imputer/scaler) is trained from scratch, evaluated and discarded. Nothing is «optimised further 4 times». The mean of the k scores rates the <b>setup</b> (model type, hyperparameters, preprocessing), the spread shows its stability. The test set is not part of the CV. You then train the final model once on all development data (training + validation) and test it once. A search over n candidates means n × k trainings (<code>GridSearchCV</code> with <code>refit=True</code> retrains by itself at the end).</p>
  <div class="demo" id="cvDemo">
    <div class="tag">Demo</div><h4>Cross-validation step by step</h4>
    <p class="hint">40 points (sine curve plus noise): 10 of them are the <b>test</b> (orange, fixed, locked), the other 30 are split into k folds. Choose k and the polynomial degree, then step through the runs with «Run». In each run a different fold is the <b>validation</b> (green), and a <b>new</b> model (scaler and polynomial) learns from the rest. The test is used once, after the last run.</p>
    <svg class="plot" id="cvStrip" viewBox="0 0 320 34" role="img" aria-label="All data: training with k folds and a fixed test. One row per run with a green validation fold, the final evaluation once on the test at the bottom"></svg>
    <p class="hint" id="cvStripMsg"></p>
    <svg class="plot" id="cvSvg" viewBox="0 0 320 220" role="img" aria-label="Training points, validation points, fixed test points and the polynomial learned in this run" style="margin-top:10px"></svg>
    <div class="stats" id="cvLeg"></div>
    <div class="ctl"><label for="cvK">k (folds)</label><input type="range" id="cvK" min="0" max="2" step="1" value="1"><output id="cvKO"></output></div>
    <div class="ctl"><label for="cvDeg">Degree</label><input type="range" id="cvDeg" min="1" max="9" step="1" value="3"><output id="cvDegO"></output></div>
    <div class="ctl"><label for="cvRun">Run</label><input type="range" id="cvRun" min="1" max="5" step="1" value="1"><output id="cvRunO"></output></div>
    <div class="stats"><span>Scaler (train only): mean <b id="cvMu"></b>, std <b id="cvSd"></b></span><span>Validation error of this run (MSE) <b id="cvMse"></b></span></div>
    <svg class="plot" id="cvBars" viewBox="0 0 320 150" role="img" aria-label="Validation error per run and mean" style="margin-top:12px"></svg>
    <div class="stats"><span>CV error (mean so far) <b id="cvMean"></b></span><span>Spread (std) <b id="cvStd"></b></span><span>Test error (once, at the end) <b id="cvTest"></b></span></div>
    <p class="hint" id="cvMsg"></p>
    <p class="hint">Bars: validation error per run, the selected run is blue, later runs are still open (faint). Dashed: the mean of the runs so far, at the end the CV estimate. Each run has a different scaler mean and a different curve, because it sees different training points. The test error only appears in the last run.</p>
  </div>
  <div class="merk" id="ml-pipeline"><b>Key point</b><p>Pipeline = steps (scaling, model) are handled together, and in each fold they are learned only from that fold's training part. This prevents leakage and keeps the code clean.</p></div>

  <h3 id="ml-fs">5 · Feature selection</h3>
  <p>More features are not automatically better. With many dimensions, data becomes «sparse» and models become harder to train (<i>curse of dimensionality</i>). Superfluous features raise the risk of overfitting and make the model hard to explain.</p>
  <ul>
    <li><b>Filter</b>: rate features by statistics or correlation (e.g. <code>X.corr()</code>).</li>
    <li><b>Wrapper</b>: try out different sets of features with a model.</li>
    <li><b>Embedded</b>: the selection is built into the model (Lasso, see below).</li>
  </ul>
  <p>In the workflow, feature selection appears twice:</p>
  <ul>
    <li><b>Manual</b> (step 4): Using domain knowledge and EDA, you remove what does not belong in the model: IDs, names, columns with leakage, almost empty columns, duplicates such as <code>qm</code> and <code>Zimmer</code>. This happens before preprocessing.</li>
    <li><b>Automatic</b> (step 7): filter, wrapper or embedded as a step in the <code>Pipeline</code>, after imputing and scaling. This way the selection in each CV fold is computed only from that fold's training data.</li>
  </ul>
  <pre><code>from sklearn.feature_selection import SelectFromModel
pipe = Pipeline([
    ("impute", SimpleImputer(strategy="median")),
    ("scale", StandardScaler()),
    ("select", SelectFromModel(Lasso(alpha=0.1))),
    ("model", LinearRegression()),
])</code></pre>
  <pre><code>import seaborn as sns
sns.heatmap(data.corr(), annot=True, cmap="Reds")</code></pre>
  <p class="note"><b>With the 10 apartments:</b> The correlation with the price is 0.96 for <code>qm</code>, 0.96 for <code>Zimmer</code> and only 0.52 for <code>Lage</code> (still useful, see regularisation). At the same time, <code>qm</code> and <code>Zimmer</code> correlate with each other at 0.996: they are practically the same feature (large apartments have more rooms). Leaving one of them out costs almost no information.</p>
  <div class="falle"><b>Pitfall</b><p>Correlation is not causation. The slide joke about pirates and global warming shows it: two things can move together without one causing the other.</p></div>

  <h3 id="ml-bv">6 · Bias and variance: underfitting and overfitting</h3>
  <ul>
    <li><b>Underfitting (high bias)</b>: The model is too simple and misses the pattern. Poor on training <i>and</i> test.</li>
    <li><b>Overfitting (high variance)</b>: The model also memorises the noise. Very good on training, poor on test.</li>
  </ul>
  <p>More complex models have less bias but more variance. We are looking for the middle ground. Here is a polynomial of varying degree fitted to points of a sine curve with noise:</p>

  <p class="note"><b>With the 10 apartments:</b> Polynomials of different degrees for the price over m². Each time the RMSE on the known apartments and on the left-out apartment (leave-one-out):</p>
  <div class="tablewrap"><table>
    <tr><th>Degree</th><th class="num">known apartments</th><th class="num">left-out apartment</th></tr>
    <tr><td>1 (line)</td><td class="num">103</td><td class="num">123</td></tr>
    <tr><td>3</td><td class="num">100</td><td class="num">174</td></tr>
    <tr><td>5</td><td class="num">86</td><td class="num">2,652</td></tr>
    <tr><td>9</td><td class="num">0</td><td class="num">several 100,000</td></tr>
  </table></div>
  <p>Degree 9 goes exactly through all 10 points, and the error on the known apartments is 0, but for a new apartment the prediction is useless. That is overfitting in its purest form. Degree 1 is by far the best here, because the data is almost linear.</p>
  <div class="demo" id="bvDemo">
    <div class="tag">Demo</div><h4>Model complexity: polynomial degree</h4>
    <svg class="plot" id="bvSvg" viewBox="0 0 320 220" role="img" aria-label="Training points, test points (orange), true curve and fitted polynomial"></svg>
    <div class="stats" id="bvLeg"></div>
    <div class="ctl"><label for="bvDeg">Degree</label><input type="range" id="bvDeg" min="1" max="9" step="1" value="1"><output id="bvDegO"></output></div>
    <div class="stats"><span>Training error <b id="bvTr"></b></span><span>Test error <b id="bvTe"></b></span></div>
    <p class="hint" id="bvMsg"></p>
    <svg class="plot" id="bvErr" viewBox="0 0 320 150" role="img" aria-label="Training and test error per polynomial degree" style="margin-top:12px"></svg>
    <p class="hint">Blue: training error. Orange: test error (60 new points the model never saw). The training error keeps falling, the test error has its minimum in the middle. The vertical line shows the chosen degree.</p>
  </div>
  <div class="tablewrap"><table>
    <tr><th>Diagnosis</th><th>Training</th><th>Test</th><th>Remedy</th></tr>
    <tr><td>Underfitting</td><td>poor</td><td>poor (similar)</td><td>more features, higher degree</td></tr>
    <tr><td>Overfitting</td><td>very good</td><td>clearly worse</td><td>fewer features, regularisation, more data</td></tr>
  </table></div>

  <h3 id="ml-reg">7 · Regularisation</h3>
  <p>Regularisation slows down overfitting: a <b>penalty for large coefficients</b> is added to the loss function. A parameter (<code>alpha</code> or λ) sets its strength. Large coefficients are the typical sign of a model that chases the noise.</p>
  <div class="tablewrap"><table>
    <tr><th>Method</th><th>Penalty</th><th>Effect</th></tr>
    <tr><td><b>Ridge</b> (L2)</td><td>sum of the squared coefficients</td><td>makes all coefficients smaller; good with many correlated features</td></tr>
    <tr><td><b>Lasso</b> (L1)</td><td>sum of the absolute values of the coefficients</td><td>sets unimportant coefficients to <b>exactly 0</b> (automatic feature selection)</td></tr>
    <tr><td><b>ElasticNet</b></td><td>L1 and L2 mixed</td><td>compromise, more robust than either alone</td></tr>
  </table></div>
  <p class="note"><b>With the 10 apartments:</b> All three features (m², rooms, location) scaled, weights in CHF per standard deviation. Without regularisation: <code>190 / 157 / 103</code>. With <b>Ridge</b> (alpha = 10) they all shrink: <code>119 / 119 / 67</code>; m² and rooms share the influence because they are almost the same. With <b>Lasso</b> (alpha = 150) only one feature remains: <code>225 / 0 / 0</code>. Rooms are dropped, as explained above. But location is dropped too, even though it is useful (with location, R² rises from 0.93 to 0.99): the alpha is too large. At alpha = 50 location stays in (211 / 96 / 64). That is why you choose alpha by cross-validation, and a low individual correlation does not mean that a feature is unimportant.</p>
  <div class="merk"><b>Key point</b><p>Ridge shrinks, Lasso removes. The larger alpha, the stronger the brake (with a very large alpha there is a risk of underfitting).</p></div>

  <h3 id="ml-hp">8 · Hyperparameters and model selection</h3>
  <p>The model learns <b>parameters</b> by itself (the coefficients). <b>Hyperparameters</b> you set beforehand (learning rate, alpha, polynomial degree). You find good values by searching, each time with cross-validation:</p>
  <ul>
    <li><b>Grid search</b>: try all combinations from your list (thorough, but slow).</li>
    <li><b>Random search</b>: a random selection of the combinations (often almost as good, much faster).</li>
  </ul>
  <pre><code>from sklearn.linear_model import Lasso
from sklearn.model_selection import GridSearchCV

pipe = Pipeline([("scaler", StandardScaler()), ("lasso", Lasso())])
grid = {"lasso__alpha": [0.1, 1, 10], "lasso__max_iter": [100, 1000, 10000]}
search = GridSearchCV(pipe, grid, cv=5, n_jobs=-1)
search.fit(X_trainval, y_trainval)
search.best_params_, search.best_estimator_</code></pre>
  <p>The name before the double underscore (<code>lasso__alpha</code>) is the name of the step in the pipeline.</p>

  <p class="note"><b>With the 10 apartments:</b> The hyperparameters here are the polynomial degree (1 to 9) and, for Ridge/Lasso, the alpha. You try out each setting, measure the error on the left-out apartment each time (cross-validation) and take the best. For the polynomial degree, degree 1 wins (123 CHF), not degree 9 (training 0 CHF, but several 100,000 on the left-out apartment). With real data you would also keep a test set untouched until the end; with only 10 apartments we do without it.</p>

  <h3 id="ml-titanic">9 · To finish: Titanic</h3>
  <p>Everything from this chapter together, on a real data set: who survived the Titanic? The ten steps of the <a href="#ml-ablauf">workflow diagram</a> with code, output and EDA figures, first with logistic regression, then with random forest: <a href="titanic.html">Titanic in detail</a>.</p>

  <h3 id="ml-methoden">10 · Overview: steps and methods</h3>
  <p>All steps of the workflow with the methods you choose there and the matching scikit-learn call. The numbers match the figure «The whole workflow at a glance».</p>
  <div class="tablewrap"><table>
    <tr><th>Step</th><th>Methods to choose from</th><th>When which</th><th>scikit-learn</th></tr>
    <tr><td><b>1 · Load raw data</b></td><td>shape, data types, first rows</td><td>Find numbers stored as text and odd values («?», «-») early.</td><td><code>pd.read_csv</code>, <code>df.info()</code></td></tr>
    <tr><td><b>2 · Split</b></td><td>train/test 80/20, for classes with <code>stratify</code></td><td>Always first, before any analysis.</td><td><code>train_test_split</code></td></tr>
    <tr><td><b>3 · EDA</b></td><td>distributions, outliers, correlations, missing values</td><td>On the training data only.</td><td><code>df.describe()</code>, <code>df.corr()</code></td></tr>
    <tr><td><b>4 · Feature selection (manual)</b></td><td>remove IDs, names, leakage columns, almost empty columns</td><td>With domain knowledge, before the model.</td><td><code>df.drop(columns=…)</code></td></tr>
    <tr><td><b>5 · Preprocessing</b></td><td>median, mean, mode, kNN imputer; one-hot</td><td>Median with outliers. One-hot for categories without order.</td><td><code>SimpleImputer</code>, <code>OneHotEncoder</code></td></tr>
    <tr><td><b>6 · Scale</b></td><td>standard scaling, min-max</td><td>For gradient descent, kNN, SVM, regularisation; not for trees.</td><td><code>StandardScaler</code>, <code>MinMaxScaler</code></td></tr>
    <tr><td><b>7 · Feature selection (automatic)</b></td><td>filter, wrapper, Lasso</td><td>Optional, with many features.</td><td><code>SelectKBest</code>, <code>RFE</code>, <code>Lasso</code></td></tr>
    <tr><td><b>8 · Train and validate</b></td><td>linear, polynomial, Ridge, Lasso, ElasticNet; split or k-fold CV</td><td>Start simple, hyperparameters in the CV loop.</td><td><code>Pipeline</code>, <code>GridSearchCV</code></td></tr>
    <tr><td><b>9 · Choose the best model</b></td><td>by validation error, then refit on all training data</td><td>Never choose by the test set.</td><td><code>search.best_estimator_</code></td></tr>
    <tr><td><b>10 · Test once</b></td><td>MAE, RMSE, R² next to the baseline</td><td>Exactly once, at the very end.</td><td><code>mean_absolute_error</code>, <code>score</code></td></tr>
  </table></div>
  <div class="merk"><b>Key point</b><p>Regression is the workflow all later chapters reuse: split first, preprocessing in the pipeline, choose on validation, test once. Later only model, loss and metric change.</p></div>

  <h3 id="ml-best">11 · Best practices</h3>
  <p>These points hold for every supervised model, from linear regression to the CNN. The later chapters only add what matters on top.</p>
  <div class="bp-check">
    <div><b>Before training</b><ul>
      <li>Fix the goal and the <b>metric</b> before touching a model: MAE if all errors count the same, RMSE if large errors are especially costly.</li>
      <li>Compute a <b>baseline</b> (mean or median of <code>y</code>). Every model must beat it clearly.</li>
      <li>Split the data <b>before</b> any preprocessing and lock the test set away. EDA on the training data only.</li>
    </ul></div>
    <div><b>During training</b><ul>
      <li>Imputer, scaler and model in <b>one pipeline</b>: no data leakage, everything in one file.</li>
      <li>Fix the <b>seeds</b> (<code>random_state</code>) and record the library versions (<code>requirements.txt</code>).</li>
      <li>Choose hyperparameters only on validation or with cross-validation. Log every run with data, settings and metric.</li>
    </ul></div>
    <div><b>Choosing a model</b><ul>
      <li>Start simple: linear regression, then Ridge or Lasso. A more complex model only if it is clearly better on validation.</li>
      <li>Look at training and validation error side by side: both high means underfitting, a large gap means overfitting.</li>
      <li>On tabular data, gradient boosting and random forest are often the strongest. A bigger or newer model is not automatically better.</li>
    </ul></div>
    <div><b>After training</b><ul>
      <li>Measure exactly once on the test set and report it with baseline and amount of data.</li>
      <li>Look at the residuals: are there patterns, outliers or groups on which the model is bad?</li>
      <li>Distrust predictions outside the training range (extrapolation), especially with polynomials.</li>
    </ul></div>
  </div>
  <div class="merk"><b>Key point</b><p>Baseline first, split before anything else, everything in one pipeline, choose on validation, test exactly once. Following these five rules avoids most mistakes.</p></div>
`,
  notebooks: [
    { file: 'Fehlende_Werte_Imputation.ipynb', desc: `With a cross-validation example (4 folds, new imputer per fold, final model). Step-by-step example with 10 records, 4 features and SimpleImputer: learn the median on the training data only, then apply it to validation and test.` },
    { file: 'Workflow_Train_Val_Test_CV.ipynb', desc: `The whole workflow with 25 apartments: 60/20/20 split by hand (imputer, scaler, model, validation, final model, test), then the same with cross-validation and GridSearchCV, comparing preprocessing variants (including a leakage mistake), StratifiedKFold and TimeSeriesSplit.` },
    { file: 'Supervised_Learning_1_Uebungen_own.ipynb', desc: `10 exercises with scikit-learn: gradient descent, error measures, train/test, cross-validation, imputation, overfitting, Lasso and Ridge, GridSearch, feature selection.` }
  ],
  quiz: [
    { q: `Your model has a training error of 1 and a test error of 20. What is going on and what do you do?`, a: `Overfitting. Fewer or simpler features, regularisation (Ridge/Lasso), more data.` },
    { q: `Why do you need a validation set in addition to the test set?`, a: `The validation set is used many times while fine-tuning and is indirectly learned too. The test set stays unseen and gives the honest estimate at the end.` },
    { q: `When do you choose Lasso instead of Ridge?`, a: `When you have many features and suspect that some are unimportant: Lasso sets their coefficients to exactly 0.` },
    { q: `With 4-fold cross-validation: how often is a model trained, and is the model optimised further along the way?`, a: `4 times, each time a new model (with a new imputer/scaler) from scratch on 3 folds, evaluated on the 4th fold and discarded. The 4 scores rate the setup. Afterwards the chosen setup is trained once on all development data and tested once on the test set.` },
    { q: `What is <code>Pipeline</code> for?`, a: `It chains steps such as scaling and the model. In cross-validation each step is then learned only from the training data of the respective fold, which prevents leakage.` },
    { q: `What is the difference between grid and random search?`, a: `Grid tries all combinations, random a random selection. Random is often similarly good and much faster.` },
    { q: `What are the three parts of a model?`, a: `<b>Architecture</b> (the shape of the function, e.g. <code>ŷ = w·x + b</code> or a network with layers), <b>parameters</b> (the numbers learned in training, e.g. weights and bias) and <b>hyperparameters</b> (settings of the training, e.g. learning rate, epochs, <code>alpha</code>, which you choose yourself).` },
    { q: `What is the difference between training and inference?`, a: `During training the parameters are adjusted (<code>fit</code>). During inference they stay fixed and the model is only applied (<code>predict</code>).` },
    { q: `Why do you save the whole pipeline in scikit-learn instead of only the model?`, a: `Because prediction needs the same preprocessing as training (scaler, encoder, column order). Without the saved scaler the model computes with wrongly scaled numbers and returns nonsense, without an error message.` },
    { q: `What belongs next to the model file?`, a: `Metadata: version, date, library versions, feature names in the right order, seed, metrics with baseline and amount of data. In more detail a model card with purpose, data, limits and licence.` },
    { q: `Why is it dangerous to load someone else's <code>.pkl</code> file?`, a: `<code>pickle</code> (and <code>joblib</code>) run code while loading. A manipulated file can start any command. Load foreign weights only as <code>.safetensors</code> or with <code>torch.load(…, weights_only=True)</code>.` },
    { q: `What is the difference between data drift and concept drift?`, a: `Data drift: the distribution of the inputs x changes (another camera, younger customers). Concept drift: the relationship between x and y changes (the same data now mean something else).` },
    { q: `When does a retrained version replace the old one?`, a: `Only when it is better on the same test data with the same metric, ideally on a fixed test set (nothing forgotten) and a recent one (drift handled). The old version stays saved for a rollback.` },
    { q: `Which models need no scaling, and why?`, a: `Tree models (decision tree, Random Forest, Gradient Boosting, Isolation Forest). They only compare each feature with a threshold, so the order of magnitude does not matter.` },
    { q: `A new problem with tabular data (CSV). What do you start with?`, a: `With a baseline (mean or logistic regression), then gradient boosting or Random Forest. Deep learning rarely helps more on tables; the biggest lever is feature engineering.` },
    { q: `What happens in gradient descent when the learning rate is too small or too large?`, a: `Too small: you barely move, training takes very long. Too large: the steps jump back and forth across the valley or move further and further away (for <code>y = x²</code> from a learning rate of 1.0).`, c: [`Too small: you barely move`, `Too large: the steps jump back and forth or run away`, `Too large: you reach the valley faster and more precisely`, `The learning rate has no influence on the result`], ok: 2 },
    { q: `What is a residual, and which R² does a model have that always predicts the mean?`, a: `The deviation of a point from the prediction (<code>y − ŷ</code>). A model that only predicts the mean has R² = 0.` },
    { q: `MAE or RMSE: when do you use which metric?`, a: `MAE when all errors count equally (mean absolute error, robust to outliers). RMSE when large errors are especially costly, because squaring weights them more.`, c: [`MAE when all errors count equally`, `RMSE when large errors are especially costly`, `RMSE is more robust to outliers than MAE`, `MAE squares the errors`], ok: 2 },
    { q: `Why must you not encode weekdays as 1, 2, 3 …, and what do you do instead?`, a: `That would claim an order and distances (“Wednesday is greater than Monday”). Instead one-hot encoding: one column with 0 or 1 per category.`, c: [`One-hot encoding: one column with 0 or 1 per day`, `Encode as 1 to 7 and scale`, `Drop the column`, `Leave it as text, the model understands it`] },
    { q: `Why is mean imputation sometimes far off, and what alternatives exist?`, a: `It ignores relations: if the size is missing for a large apartment, the mean inserts an average size although the many rooms say otherwise. More accurate are k nearest neighbours or a regression from the other features (more costly).` },
    { q: `Where in the workflow does feature selection occur, and why does the automatic selection belong in the pipeline?`, a: `Twice: manually with domain knowledge and EDA before preprocessing (dropping IDs, leakage columns, duplicates) and automatically as a pipeline step after imputing and scaling. In the pipeline the selection is computed in each CV fold from its training data only; otherwise leakage occurs.`, c: [`Manually with domain knowledge before preprocessing`, `Automatically as a step in the pipeline`, `Only once on all data including the test set`, `Only after measuring on the test set`], ok: 2 },
    { q: `What are filter, wrapper and embedded methods of feature selection?`, a: `Filters rate features by statistics or correlation. Wrappers try different feature sets with a model. Embedded: the selection is part of the model itself, for example Lasso.`, c: [`Filter: statistics, wrapper: a model tries sets, embedded: inside the model (Lasso)`, `Filter: inside the model, wrapper: statistics, embedded: a model tries sets`, `Filter: a model tries sets, wrapper: inside the model, embedded: statistics`, `All three are the same`] },
    { q: `Training and validation error are both high. What is going on?`, a: `Underfitting (high bias): the model is too simple and misses the pattern. Remedy: a more complex model, better features, less regularisation.`, c: [`Underfitting (high bias)`, `A more complex model or better features help`, `Overfitting (high variance)`, `More regularisation helps`], ok: 2 },
    { q: `What does regularisation do, and what happens with a very large <code>alpha</code>?`, a: `A penalty for large coefficients is added to the loss; this curbs overfitting. With a very large <code>alpha</code> the coefficients shrink too much and underfitting looms.` },
    { q: `What is the curse of dimensionality?`, a: `With many features the data becomes “sparse” in space, distances lose their meaning and models are harder to train; the risk of overfitting rises. More features are not automatically better.` },
    { q: `Why should you distrust predictions of a polynomial model outside the training range?`, a: `Outside the known data (extrapolation) there are no points holding the model in place. High-degree polynomials shoot steeply up or down there.` },
    { q: `5-fold cross-validation creates 5 models. What do they have in common, and what distinguishes them?`, a: `They share the settings (algorithm and hyperparameters). The learned parameters differ, because each model sees different training data.`, c: [`The same settings (algorithm, hyperparameters)`, `Different learned parameters`, `The same learned parameters`, `Each model has different hyperparameters`], ok: 2 },
  ],
});

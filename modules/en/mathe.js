/* English texts for the module "mathe" (maths basics teaser). Fields replace the German ones when the language is EN. */
LernApp.translate('mathe', {
  nav: 'Maths basics',
  title: 'Maths basics: exactly as much as you need',
  kicker: 'Basics · Preparation for supervised ML',
  summary: `Σ, derivative, gradient, statistics, StandardScaler`,
  html: `
  <p>The maths the course really needs has two pages of its own: a cheat sheet for quick reference and the detailed explanation with diagrams to try out (derivative, mean and std, StandardScaler).</p>
  <div class="toc">
    <a href="mathe-kompakt.html"><b>Compact</b><span>Cheat sheet with one demo</span></a>
    <a href="mathe-ausfuehrlich.html"><b>Detailed</b><span>All explanations and diagrams</span></a>
  </div>
`,
  quiz: [
    { q: `What do <code>a</code> and <code>b</code> mean in <code>y = a·x + b</code>, and what does it have to do with linear regression?`, a: `<code>a</code> is the slope, <code>b</code> the intercept. Linear regression learns exactly these two numbers.` },
    { q: `How do you read <code>MSE = (1/n)·Σ (y − ŷ)²</code> as a program?`, a: `A loop over all n examples: compute the error <code>y − ŷ</code>, square it, add it up, divide by n at the end.` },
    { q: `What is the derivative of <code>x²</code>, and what does its sign say about the error?`, a: `<code>2x</code>. Positive: the error grows to the right. Negative: it grows to the left. Zero: valley or peak.`, c: [`The derivative is <code>2x</code>`, `Where it is zero there is a valley or peak`, `The derivative is <code>x</code>`, `A positive sign means the error grows to the left`], ok: 2 },
    { q: `What is a gradient, and what does one step of gradient descent look like?`, a: `All derivatives at once, one per coefficient. A step goes in the opposite direction: <code>w = w − lr · gradient</code>.`, c: [`The gradient holds one derivative per coefficient`, `A step goes against the gradient: <code>w = w − lr · gradient</code>`, `A step goes in the direction of the gradient`, `The gradient is always positive`], ok: 2 },
    { q: `How is the matrix <code>X</code> built, and what is <code>y</code>?`, a: `One row per observation, one column per feature. <code>y</code> is the target column with the correct answers.` },
    { q: `Compute the mean and median of <code>[1, 2, 3, 4, 10]</code>. What does the difference show?`, a: `Mean 4, median 3. The outlier 10 pulls the mean up; the median is robust to outliers.`, c: [`Mean 4, median 3`, `Mean 3, median 4`, `Mean 4, median 4`, `Mean 5, median 3`] },
    { q: `What is the variance, and how is the standard deviation related to it?`, a: `The mean squared deviation from the mean. The standard deviation (std) is its square root; for <code>[1, 2, 3, 4, 10]</code> variance 10, std ≈ 3.16.` },
    { q: `The correlation of two features is r = 0. Does that mean they are not related?`, a: `No, only that there is no linear relation. r measures only linear relations (−1 to +1); a U-shaped relation can have r ≈ 0. And a high correlation is not a cause.`, c: [`There is no linear relation`, `A U-shaped relation is still possible`, `The features are certainly independent`, `One of the features is constantly zero`], ok: 2 },
    { q: `What is the formula of the StandardScaler, and what comes out on the training data?`, a: `<code>z = (x − mean) / std</code>, per column. On the training data: mean 0, std 1.` },
    { q: `Why is the StandardScaler applied to the test data only with <code>transform</code> and never fitted again?`, a: `The test data must be scaled with the stored training numbers (mean, std). Fitting again would carry information from the test into the model (data leakage) and scale the data differently than in training.`, c: [`The test must be scaled with the training numbers`, `Fitting again would be data leakage`, `So that the test also has mean 0 and std 1`, `Because <code>fit</code> raises an error on test data`], ok: 2 },
  ],
});

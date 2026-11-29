/* Module: Mathe-Grundlagen teaser on the main page; the content lives on two own pages. */
(function () {
  LernApp.register({
    id: 'mathe',
    order: 65,
    nav: 'Mathe-Grundlagen',
    title: 'Mathe-Grundlagen: genau so viel, wie es braucht',
    kicker: 'Grundlagen · Vorbereitung auf Supervised ML',
    summary: `Σ, Ableitung, Gradient, Statistik, StandardScaler`,
    html: `
  <p>Die Mathematik, die der Kurs wirklich braucht, hat zwei eigene Seiten: einen Spickzettel für schnelles Nachschlagen und die ausführliche Erklärung mit Diagrammen zum Ausprobieren (Ableitung, Mittelwert und Std, StandardScaler).</p>
  <div class="toc">
    <a href="mathe-kompakt.html"><b>Kompakt</b><span>Spickzettel mit einer Demo</span></a>
    <a href="mathe-ausfuehrlich.html"><b>Ausführlich</b><span>Alle Erklärungen und Diagramme</span></a>
  </div>
`,
    quiz: [
      { q: `Was bedeuten <code>a</code> und <code>b</code> in <code>y = a·x + b</code>, und was hat das mit linearer Regression zu tun?`, a: `<code>a</code> ist die Steigung, <code>b</code> der Achsenabschnitt. Die lineare Regression lernt genau diese zwei Zahlen.` },
      { q: `Wie liest du <code>MSE = (1/n)·Σ (y − ŷ)²</code> als Programm?`, a: `Eine Schleife über alle n Beispiele: Fehler <code>y − ŷ</code> berechnen, quadrieren, aufsummieren, am Schluss durch n teilen.` },
      { q: `Was ist die Ableitung von <code>x²</code>, und was sagt ihr Vorzeichen über den Fehler?`, a: `<code>2x</code>. Positiv: Der Fehler wächst nach rechts. Negativ: Er wächst nach links. Null: Tal oder Gipfel.`, c: [`Die Ableitung ist <code>2x</code>`, `Ist sie null, liegt dort ein Tal oder Gipfel`, `Die Ableitung ist <code>x</code>`, `Ein positives Vorzeichen heisst, der Fehler wächst nach links`], ok: 2 },
      { q: `Was ist ein Gradient, und wie lautet ein Schritt im Gradient Descent?`, a: `Alle Ableitungen auf einmal, eine pro Koeffizient. Ein Schritt geht in die Gegenrichtung: <code>w = w − lr · Gradient</code>.`, c: [`Der Gradient enthält eine Ableitung pro Koeffizient`, `Ein Schritt geht gegen den Gradienten: <code>w = w − lr · Gradient</code>`, `Ein Schritt geht in Richtung des Gradienten`, `Der Gradient ist immer positiv`], ok: 2 },
      { q: `Wie ist die Matrix <code>X</code> aufgebaut, und was ist <code>y</code>?`, a: `Eine Zeile pro Beobachtung, eine Spalte pro Merkmal. <code>y</code> ist die Zielspalte mit den richtigen Antworten.` },
      { q: `Berechne Mittelwert und Median von <code>[1, 2, 3, 4, 10]</code>. Was zeigt der Unterschied?`, a: `Mittelwert 4, Median 3. Der Ausreisser 10 zieht den Mittelwert hoch; der Median ist robust gegen Ausreisser.`, c: [`Mittelwert 4, Median 3`, `Mittelwert 3, Median 4`, `Mittelwert 4, Median 4`, `Mittelwert 5, Median 3`] },
      { q: `Was ist die Varianz, und wie hängt die Standardabweichung damit zusammen?`, a: `Die mittlere quadrierte Abweichung vom Mittelwert. Die Standardabweichung (Std) ist ihre Wurzel; bei <code>[1, 2, 3, 4, 10]</code> Varianz 10, Std ≈ 3.16.` },
      { q: `Die Korrelation zweier Merkmale ist r = 0. Heisst das, sie hängen nicht zusammen?`, a: `Nein, nur dass es keinen linearen Zusammenhang gibt. r misst nur lineare Zusammenhänge (−1 bis +1); ein U-förmiger Zusammenhang kann r ≈ 0 haben. Und eine hohe Korrelation ist keine Ursache.`, c: [`Es gibt keinen linearen Zusammenhang`, `Ein U-förmiger Zusammenhang ist trotzdem möglich`, `Die Merkmale sind sicher unabhängig`, `Eines der Merkmale ist konstant null`], ok: 2 },
      { q: `Wie lautet die Formel des StandardScalers, und was kommt auf den Trainingsdaten heraus?`, a: `<code>z = (x − Mittelwert) / Std</code>, pro Spalte. Auf dem Training: Mittelwert 0, Std 1.` },
      { q: `Warum wird der StandardScaler auf den Testdaten nur mit <code>transform</code> angewendet und nie neu gefittet?`, a: `Die Testdaten müssen mit den gemerkten Trainingszahlen (Mittelwert, Std) skaliert werden. Neu fitten würde Information aus dem Test ins Modell tragen (Data Leakage) und die Daten anders skalieren als im Training.`, c: [`Der Test muss mit den Trainingszahlen skaliert werden`, `Neu fitten wäre Data Leakage`, `Damit der Test auch Mittelwert 0 und Std 1 hat`, `Weil <code>fit</code> auf Testdaten einen Fehler wirft`], ok: 2 },
    ],
  });
})();

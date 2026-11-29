/* Module: Pandas unter der Haube. Content lives in the html field; demos are wired in init(). */
(function () {
  const { $, fmt } = LernApp;

  LernApp.register({
    id: 'hood',
    order: 60,
    nav: 'Unter der Haube',
    title: `Pandas unter der Haube`,
    kicker: `Modul 1 · Vertiefung`,
    summary: `NumPy, View und Copy, Arrow`,
    html: `  <p>Dieses Kapitel erklärt, <i>warum</i> Pandas schnell ist und warum manche Fehlermeldungen auftauchen. Es ist Vertiefung: Wenn du sonst genug zu tun hast, überspringe es zuerst.</p>

  <h3>Eine Spalte ist ein Array im Speicher</h3>
  <p>Eine numerische Spalte ist ein <b>NumPy-Array</b>: viele Zahlen vom gleichen Typ, direkt hintereinander im Speicher. Eine Python-Liste dagegen enthält nur Verweise (Pointer) auf einzelne Objekte, die irgendwo verstreut liegen.</p>
  <div class="grid2">
    <div><h4>Python-Liste</h4><p>Jedes Element ist ein eigenes Objekt (rund 28 Byte pro Zahl). Flexibel, aber langsam und schwer.</p></div>
    <div><h4>NumPy-Array</h4><p>Rohe Zahlen, ein Typ, lückenlos gepackt (z. B. 8 Byte pro <code>int64</code>). Schnell und kompakt.</p></div>
  </div>
  <p>Schnell ist NumPy aus drei Gründen: eine kompilierte C-Schleife statt Python-Schleife, zusammenhängender Speicher mit festem Typ und SIMD (die CPU rechnet mit einem Befehl mehrere Zahlen gleichzeitig). Im Kursbeispiel war <code>x * 2</code> rund 70-mal schneller als die Listen-Schleife (Messung auf einem Rechner, deiner liefert andere Zahlen).</p>
  <div class="merk"><b>Merksatz</b><p>«Vektorisiert» (<code>x * 2</code>) ist schnell, <code>.apply()</code> und Python-Schleifen sind langsam.</p></div>

  <h3>dtype: Der Typ bestimmt die Grösse</h3>
  <pre><code>a = np.array([1, 2, 3, 4, 5])   # int64: 8 Byte pro Wert = 40 Byte
a.astype(np.int8)               # 1 Byte pro Wert = 5 Byte, aber nur -128 bis 127!</code></pre>

  <h3>Broadcasting</h3>
  <p>Arrays mit verschiedener Form werden passend «gestreckt», ohne zu kopieren. Regel: Formen von rechts anlegen, jede Dimension muss gleich oder 1 sein.</p>
  <pre><code>col = np.array([[0], [10], [20]])   # Form (3, 1)
row = np.array([1, 2, 3])           # Form (3,)
col + row   # [[ 1, 2, 3],
            #  [11,12,13],
            #  [21,22,23]]</code></pre>

  <h3>View oder Copy?</h3>
  <p>Ein <b>View</b> ist ein neues Fenster auf dieselben Daten: Ändert man den View, ändert sich das Original. Eine <b>Copy</b> hat eigene Daten.</p>
  <div class="tablewrap"><table>
    <tr><th>Code</th><th>Ergebnis</th><th>Warum</th></tr>
    <tr><td><code>a[1:4]</code></td><td>View</td><td>normaler Ausschnitt</td></tr>
    <tr><td><code>a[::2]</code></td><td>View</td><td>Schrittweite ist auch ein Ausschnitt</td></tr>
    <tr><td><code>a[[0, 2, 4]]</code></td><td>Copy</td><td>Indexliste (Fancy Indexing) kopiert immer, egal welche Positionen</td></tr>
    <tr><td><code>a[a &gt; 2]</code></td><td>Copy</td><td>Maske sammelt Werte neu ein</td></tr>
    <tr><td><code>a[:4].reshape(2, 2)</code></td><td>View</td><td>nur andere Form, gleiche Bytes (wenn möglich, sonst Copy)</td></tr>
  </table></div>
  <p>In Pandas 3 gilt <b>Copy-on-Write</b>: Jedes Ergebnis verhält sich wie eine Kopie. Darum ändert verkettetes Zuweisen wie <code>df["preis"][0] = 100</code> das <code>df</code> nicht mehr. Schreibe mit einem einzigen <code>loc</code>:</p>
  <pre><code>df.loc[0, "preis"] = 100</code></pre>

  <h3>Strings und Arrow</h3>
  <p>Früher waren Textspalten <code>object</code>: eine Liste von Pointern auf einzelne Python-Strings (langsam, viel Speicher). Pandas 3 speichert Text (wenn pyarrow installiert ist) mit <b>Apache Arrow</b> in drei Blöcken: ein Bitfeld für «fehlt», Positionen, wo jeder Text beginnt, und alle Buchstaben hintereinander. Im Kursbeispiel brauchte das für eine Million Strings 13.5 MB statt 58.3 MB.</p>
  <p><b>Parquet</b> ist das passende Dateiformat auf der Festplatte: spaltenweise gespeichert, komprimiert, mit Schema. Man liest nur die Spalten, die man braucht.</p>`,
    quiz: [
      { q: `Warum ist <code>x * 2</code> auf einem NumPy-Array so viel schneller als eine Python-Schleife?`, a: `Kompilierte Schleife, zusammenhängender Speicher mit festem Typ und SIMD. Es gibt keine Objekte und keine Typprüfung pro Element.` },
      { q: `Ist <code>a[[0, 2, 4]]</code> ein View oder eine Copy?`, a: `Eine Copy: Indexieren mit einer Liste (Fancy Indexing) kopiert immer, auch wenn die Positionen gleichmässig verteilt sind. <code>a[::2]</code> dagegen ist ein View.` },
      { q: `Was ist der Unterschied im Speicher zwischen einer Python-Liste und einem NumPy-Array?`, a: `Die Liste enthält nur Verweise (Pointer) auf einzelne, verstreute Objekte (rund 28 Byte pro Zahl). Das Array speichert rohe Zahlen eines Typs lückenlos hintereinander (z. B. 8 Byte pro <code>int64</code>).`, c: [`Die Liste enthält Verweise auf verstreute Objekte`, `Das Array speichert rohe Zahlen eines Typs lückenlos`, `Beide brauchen gleich viel Speicher pro Zahl`, `Ein Array kann Zahlen verschiedener Typen mischen`], ok: 2 },
      { q: `Warum ist <code>.apply()</code> in Pandas oft langsam?`, a: `Es ruft für jede Zeile eine Python-Funktion auf, also eine Python-Schleife. Vektorisierte Operationen wie <code>df["x"] * 2</code> laufen in einer kompilierten C-Schleife.` },
      { q: `Was passiert bei <code>a.astype(np.int8)</code>, und wo ist die Falle?`, a: `Jeder Wert braucht nur noch 1 statt 8 Byte. Aber <code>int8</code> fasst nur −128 bis 127; grössere Zahlen laufen über und werden falsch.` },
      { q: `Welche Form hat <code>col + row</code>, wenn <code>col</code> die Form (3, 1) und <code>row</code> die Form (3,) hat, und warum?`, a: `(3, 3). Broadcasting legt die Formen von rechts an; jede Dimension muss gleich oder 1 sein, und die 1 wird passend gestreckt, ohne zu kopieren.`, c: [`(3, 3)`, `(3, 1)`, `(3,)`, `Fehler: Die Formen passen nicht`] },
      { q: `Was ist ein View, und welche Ausschnitte liefern einen?`, a: `Ein neues Fenster auf dieselben Daten: Ändert man den View, ändert sich das Original. Normale Ausschnitte wie <code>a[1:4]</code> und <code>a[::2]</code> sind Views; Indexlisten und Masken liefern Kopien.`, c: [`<code>a[1:4]</code>`, `<code>a[::2]</code>`, `<code>a[[0, 2, 4]]</code>`, `<code>a[a &gt; 2]</code>`], ok: 2 },
      { q: `Warum ändert <code>df["preis"][0] = 100</code> in Pandas 3 das DataFrame nicht mehr, und wie schreibst du es richtig?`, a: `Wegen Copy-on-Write verhält sich jedes Ergebnis wie eine Kopie; das verkettete Zuweisen ändert nur diese. Richtig mit einem einzigen <code>loc</code>: <code>df.loc[0, "preis"] = 100</code>.` },
      { q: `Warum sind Textspalten mit Apache Arrow schneller und kleiner als die alten <code>object</code>-Spalten?`, a: `<code>object</code> war eine Liste von Pointern auf einzelne Python-Strings. Arrow speichert allen Text in wenigen zusammenhängenden Blöcken (Bitfeld für «fehlt», Positionen, die Zeichen selbst).` },
      { q: `Was spricht für Parquet statt CSV?`, a: `Parquet speichert spaltenweise, komprimiert und mit Schema (Typen). Man liest nur die Spalten, die man braucht.`, c: [`Spaltenweise gespeichert, man liest nur die nötigen Spalten`, `Komprimiert und mit Schema (Typen)`, `Man kann es in jedem Texteditor bearbeiten`, `Es ist immer grösser als CSV`], ok: 2 },
    ],
  });
})();

/* Module: Git: Versionen deiner Arbeit. Content lives in the html field; demos are wired in init(). */
(function () {
  const { $, fmt } = LernApp;

  LernApp.register({
    id: 'git',
    order: 20,
    nav: 'Git',
    title: `Git: Versionen deiner Arbeit`,
    kicker: `Modul 1 · Git · Fr 16.10.`,
    summary: `3 Zustände, 5 Befehle`,
    html: `  <p>Git speichert bei jedem Commit einen <b>Schnappschuss</b> deiner Dateien. Du kannst zu einer älteren Version zurück, mit mehreren Leuten parallel arbeiten und siehst, wer wann was warum geändert hat. GitHub und GitLab sind nur Webseiten, die Git-Repositories hosten (HSLU nutzt GitLab, dein Studium-Repo liegt auf GitHub).</p>

  <h3>Die drei Zustände</h3>
  <div class="steps">
    <div class="st"><b>Arbeitsordner</b><span>Hier bearbeitest du Dateien.</span></div><div class="ar">git add →</div>
    <div class="st"><b>Staging</b><span>Änderungen, die in den nächsten Schnappschuss sollen.</span></div><div class="ar">git commit →</div>
    <div class="st"><b>Repository</b><span>Der .git-Ordner mit der gesamten Historie.</span></div>
  </div>
  <p>Stell dir ein Foto-Shooting vor: Du stellst Dinge auf (Arbeitsordner), wählst, wer aufs Bild soll (Staging) und drückst dann den Auslöser (Commit).</p>
  <pre><code>git clone URL          # Kopie eines Repos holen
git status             # Was hat sich geändert?
git add datei.py       # Eine Datei fürs Staging vormerken
git add .              # Alles vormerken
git commit -m "Text"   # Schnappschuss speichern</code></pre>
  <div class="falle"><b>Falle</b><p>Ein Commit speichert nur, was im Staging liegt. Wenn du <code>git add</code> vergessen hast, fehlt die Datei im Schnappschuss. Mit <code>git status</code> siehst du das sofort.</p></div>`,
    quiz: [
      { q: `Was ist der Unterschied zwischen <code>git add</code> und <code>git commit</code>?`, a: `<code>git add</code> legt Änderungen ins Staging (vormerken). <code>git commit</code> speichert alles im Staging als Schnappschuss in der Historie.` },
      { q: `Welche drei Zustände kennt Git, und mit welchem Befehl kommt eine Änderung von einem in den nächsten?`, a: `Arbeitsordner (hier bearbeitest du Dateien), mit <code>git add</code> ins Staging (was in den nächsten Schnappschuss soll), mit <code>git commit</code> ins Repository (der <code>.git</code>-Ordner mit der ganzen Historie).`, c: [`Arbeitsordner → git add → Staging → git commit → Repository`, `Arbeitsordner → git commit → Staging → git add → Repository`, `Staging → git add → Arbeitsordner → git commit → Repository`, `Repository → git add → Staging → git commit → Arbeitsordner`] },
      { q: `Du hast eine neue Datei angelegt und <code>git commit</code> ausgeführt, aber sie fehlt im Commit. Warum, und wie hättest du es gemerkt?`, a: `Ein Commit speichert nur, was im Staging liegt; <code>git add</code> fehlte. <code>git status</code> hätte die Datei als nicht vorgemerkt gezeigt.` },
      { q: `Was ist der Unterschied zwischen Git und GitHub oder GitLab?`, a: `Git ist das Werkzeug, das die Versionen speichert. GitHub und GitLab sind nur Webseiten, die Git-Repositories hosten.`, c: [`Git ist das Werkzeug, das die Versionen speichert`, `GitHub und GitLab sind Webseiten, die Git-Repositories hosten`, `Ohne GitHub kann man Git nicht benutzen`, `GitLab ist eine ältere Version von Git`], ok: 2 },
      { q: `Wozu dient <code>git clone URL</code>?`, a: `Es holt eine Kopie eines bestehenden Repositorys mit seiner ganzen Historie auf deinen Rechner.` },
      { q: `Welche drei Dinge gewinnst du mit Git gegenüber Dateien wie <code>bericht_final_v3.docx</code>?`, a: `Du kannst zu jeder älteren Version zurück, mit mehreren Leuten parallel arbeiten und siehst, wer wann was warum geändert hat.`, c: [`Zu jeder älteren Version zurückkönnen`, `Mit mehreren Leuten parallel arbeiten`, `Sehen, wer wann was warum geändert hat`, `Dateien werden automatisch kleiner`, `Fehler im Code werden automatisch gefunden`], ok: 3 },
    ],
  });
})();

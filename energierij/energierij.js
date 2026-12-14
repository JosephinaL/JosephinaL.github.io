/* Vaste rij tussen de energie-instrumenten van het Open Data Atelier (Josephine Linders).
   Elke energiepagina heeft na de kop <nav class="energierij" id="energierij" data-pagina="<bestand>"></nav>.
   Dit script vult die regel: "Energie in <gemeente>: …", de huidige pagina zonder link, de gemeente mee in elke link.
   De gemeente komt uit de link (#gm=0363 of #GM0363), anders uit de laatst gekozen gemeente in deze browser;
   de naam uit het invoerveld Gemeente van de pagina. Gedeeld bestand (besluit Josephine, 14 dec 2026). */
(function () {
  'use strict';
  var PAGINAS = [
    ['labelc', 'Label C-kantoren'],
    ['energielabelkalender', 'Energielabelkalender'],
    ['energie', 'Elektriciteit'],
    ['warmte', 'Gas en warmte'],
    ['zonnestroom', 'Zonnestroom'],
    ['energiearmoede', 'Energiearmoede']
  ];
  var nav = document.getElementById('energierij');
  if (!nav) return;
  var hier = nav.getAttribute('data-pagina');
  var stijl = document.createElement('style');
  stijl.textContent =
    '.energierij { font-size: .86rem; color: var(--muted); margin: 6px 0 14px; line-height: 1.7; }' +
    '.energierij b { color: var(--fg); font-weight: 600; }' +
    '.energierij a { color: var(--accent); }' +
    '.energierij .nu { color: var(--fg); font-weight: 600; }' +
    '.energierij .sep { margin: 0 .35em; color: var(--muted); }';
  document.head.appendChild(stijl);

  function code() {
    var m = location.hash.match(/(?:[#&]gm=|#GM)(\d{4})/i);
    if (m) return m[1];
    try { var b = localStorage.getItem('jl-gemeente'); if (b && /^\d{4}$/.test(b)) return b; } catch (e) {}
    return null;
  }
  function naam() {
    var i = document.getElementById('gmInput');
    return i && i.value ? i.value.trim() : '';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // De naam wordt alleen overgenomen als de gemeente verandert of nog geen naam had: niet tijdens het typen.
  var vorigeCode, getoondeNaam = '';
  function teken() {
    var c = code();
    if (c === vorigeCode && getoondeNaam) return;
    var n = naam();
    if (c === vorigeCode && !n) return;
    vorigeCode = c; getoondeNaam = n;
    var delen = PAGINAS.map(function (p) {
      if (p[0] === hier) return '<span class="nu" aria-current="page">' + p[1] + '</span>';
      var h = p[0] + '.html' + (c ? (p[0] === 'labelc' ? '#GM' + c : '#gm=' + c) : '');
      return '<a href="' + h + '">' + p[1] + '</a>';
    });
    nav.innerHTML = '<b>Energie' + (c && n ? ' in ' + esc(n) : '') + ':</b> ' + delen.join('<span class="sep" aria-hidden="true">·</span>');
  }
  nav.setAttribute('aria-label', 'Andere energie-instrumenten');
  teken();
  addEventListener('hashchange', teken);
  setInterval(teken, 1500);
})();

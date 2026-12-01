// Collapsible "Sources & translation" under each sugya chart.
//
// Published map files are placed byte-for-byte (ADR 0004), so instead of
// regenerating them the map wrapper injects this snippet. At load it moves each
// section's sources heading and its .quote entries into a closed <details>.
// Tapping a chart node opens that section's sources first (capture phase, so
// before the map's own xref handler scrolls to and flashes the quote).
//
// The same snippet ships in skills/gemara-map/assets/template.html as
// <script id="sources-collapse">; the data-sources-done guard keeps the two
// from wrapping a section twice. Keep both copies identical.
export const sourcesCollapseSnippet = `<style>
details.sources > summary{list-style:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
details.sources > summary::-webkit-details-marker{display:none}
details.sources > summary h3{display:flex;align-items:center;gap:8px}
details.sources > summary h3::before{content:'';flex:none;width:.42em;height:.42em;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .15s}
html[dir="rtl"] details.sources > summary h3::before{transform:rotate(135deg)}
details.sources[open] > summary h3::before,html[dir="rtl"] details.sources[open] > summary h3::before{transform:rotate(45deg)}
details.sources > summary h3 .sources-count{font-weight:400;opacity:.7}
details.sources > summary:hover h3{color:var(--ink,inherit)}
@media (prefers-reduced-motion: reduce){details.sources > summary h3::before{transition:none}}
</style>
<script>
(function () {
  function nodeOf(el, stop) {
    while (el && el !== stop) {
      if (el.classList && el.classList.contains('node')) return el;
      el = el.parentNode;
    }
    return null;
  }
  function collapse(sec) {
    if (sec.getAttribute('data-sources-done')) return;
    sec.setAttribute('data-sources-done', '1');
    var h3 = null;
    for (var c = sec.firstElementChild; c; c = c.nextElementSibling) {
      if (c.tagName === 'H3' && c.nextElementSibling && c.nextElementSibling.classList.contains('quote')) { h3 = c; break; }
    }
    if (!h3) return;
    var det = document.createElement('details');
    det.className = 'sources';
    var sum = document.createElement('summary');
    det.appendChild(sum);
    sec.insertBefore(det, h3);
    sum.appendChild(h3);
    var n = 0;
    while (det.nextSibling) {
      var s = det.nextSibling;
      if (s.nodeType === 1 && s.classList.contains('quote')) n++;
      det.appendChild(s);
    }
    var cnt = document.createElement('span');
    cnt.className = 'sources-count';
    cnt.textContent = '(' + n + ')';
    h3.appendChild(cnt);
    var chart = sec.querySelector('.chart');
    if (!chart) return;
    var sx = 0, sy = 0;
    function down(e) { sx = e.clientX; sy = e.clientY; }
    function up(e) {
      if (e.target.closest && e.target.closest('.lang-toggle')) return;
      if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) return;
      if (chart.contains(e.target) && nodeOf(e.target, chart)) det.open = true;
    }
    if (window.PointerEvent) {
      sec.addEventListener('pointerdown', down, true);
      sec.addEventListener('pointerup', up, true);
    } else {
      sec.addEventListener('mousedown', down, true);
      sec.addEventListener('click', up, true);
    }
  }
  function start() {
    var secs = document.querySelectorAll('section.sugya');
    for (var i = 0; i < secs.length; i++) collapse(secs[i]);
  }
  window.addEventListener('beforeprint', function () {
    var ds = document.querySelectorAll('details.sources');
    for (var i = 0; i < ds.length; i++) ds[i].open = true;
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
</script>`;

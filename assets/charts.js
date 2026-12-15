/* Every chart carries a title: the heading the page puts over it, unless the chart already has one. */
(function () {
  var HEADS = 'h2, h3, .sec-hd, .chart-card-hd';
  function heading(gd) {
    if (gd.dataset && gd.dataset.chartTitle) return gd.dataset.chartTitle;
    var el = gd;
    for (var up = 0; up < 8 && el; up++) {
      var sib = el.previousElementSibling;
      while (sib) {
        if (sib.matches && sib.matches(HEADS)) return sib.textContent;
        var inner = sib.querySelectorAll ? sib.querySelectorAll(HEADS) : [];
        if (inner.length) return inner[inner.length - 1].textContent;
        sib = sib.previousElementSibling;
      }
      el = el.parentElement;
    }
    return '';
  }
  function title(gd) {
    if (!window.Plotly || !gd.layout || gd.dataset.titled) return;
    gd.dataset.titled = '1';
    var has = gd.layout.title && (gd.layout.title.text || typeof gd.layout.title === 'string');
    if (has) return;
    var t = heading(gd).replace(/\s+/g, ' ').trim();
    if (!t) return;
    /* the label right above the chart says the same thing as the title now inside it: show it once */
    var box = gd.closest('.chart-card') || gd, prev = box.previousElementSibling, inner = box.querySelector('.chart-card-hd');
    [prev, inner].forEach(function (h) {
      if (h && h.matches && h.matches('.sec-hd, .chart-card-hd') && h.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === t.toLowerCase()) h.style.display = 'none';
    });
    /* a long title wraps to the chart's width instead of running off it */
    var wide = Math.min(gd.getBoundingClientRect().width || gd.clientWidth, window.innerWidth - 24),
        per = Math.max(22, Math.floor((wide - 30) / 8.6)), words = t.split(' '), lines = [''], extra = 0;
    words.forEach(function (w) {
      if ((lines[lines.length - 1] + ' ' + w).trim().length > per && lines[lines.length - 1]) lines.push(w);
      else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim();
    });
    extra = (lines.length - 1) * 34;
    var L = gd.layout, top = (L.margin && L.margin.t) || 0, need = 46 + extra, upd = {};
    /* a legend laid across the top goes just under the title, not over it */
    var lg = L.legend || {}, legendOn = L.showlegend !== false && (gd.data || []).filter(function (d) { return d.showlegend !== false && d.name; }).length > 1;
    if (legendOn && lg.orientation === 'h' && (lg.y === undefined || lg.y >= 1)) {
      upd['legend.y'] = 1.02; upd['legend.yanchor'] = 'bottom'; upd['legend.x'] = 0; upd['legend.xanchor'] = 'left'; var named = (gd.data || []).filter(function (d) { return d.showlegend !== false && d.name; });
      var chars = named.reduce(function (n, d) { return n + String(d.name).length * 7 + 46; }, 0);
      var rows = wide < 520 ? named.length : Math.max(1, Math.ceil(chars / Math.max(200, wide - 40)));
      need = 62 + extra + 22 * rows;
    }
    /* buttons above the plot keep their row; the title sits above them */
    if ((L.updatemenus || []).some(function (m) { return (m.y || 0) >= 1; })) need = Math.max(need, 96 + extra);
    upd['title.text'] = '<b>' + lines.map(function (l) { return l.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }).join('<br>') + '</b>';
    upd['title.x'] = 0.01; upd['title.xanchor'] = 'left'; upd['title.yref'] = 'container'; upd['title.y'] = 1; upd['title.yanchor'] = 'top'; upd['title.pad.t'] = 12 + 16 * (lines.length - 1);
    upd['title.font.size'] = 14; upd['margin.t'] = Math.max(top, need);
    /* the room the title and legend need comes on top of the plot, not out of it */
    var h = gd._fullLayout && gd._fullLayout.height, grow = Math.max(0, upd['margin.t'] - top);
    if (h && grow) {
      upd.height = h + grow; gd.style.height = (h + grow) + 'px';
      var wrap = gd.parentElement; if (wrap && wrap.style && wrap.style.height) wrap.style.height = (h + grow) + 'px';
    }
    Plotly.relayout(gd, upd);
  }
  function all() { document.querySelectorAll('.js-plotly-plot').forEach(title); }
  /* legends and labels are measured before the web font arrives; measure again once it has */
  function refit() { if (window.Plotly) document.querySelectorAll('.js-plotly-plot').forEach(function (g) { Plotly.Plots.resize(g); }); }
  /* short first-column cells (dates, seasons, set numbers) stay on one line instead of breaking at every hyphen */
  document.querySelectorAll('table.data td:first-child, table.data th:first-child').forEach(function (c) {
    if (c.textContent.trim().length <= 14) c.style.whiteSpace = 'nowrap';
  });
  window.addEventListener('load', function () {
    all(); setTimeout(all, 600);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(refit, 50); });
  });
})();

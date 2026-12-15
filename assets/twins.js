/* The statistical twin finder: reads the page's tw-data block and draws the picked season beside its twins. */
(function () {
  var D = JSON.parse(document.getElementById('tw-data').textContent), P = D.players, byId = {};
  P.forEach(function (p) { byId[p.id] = p; });
  var pick = document.getElementById('tw-pick'), hit = D.keys.indexOf('hit');
  var seasons = {};
  P.forEach(function (p) { (seasons[p.season] = seasons[p.season] || []).push(p); });
  Object.keys(seasons).sort().reverse().forEach(function (y) {
    var g = document.createElement('optgroup'); g.label = y;
    seasons[y].sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (p) {
      var o = document.createElement('option'); o.value = p.id; o.textContent = p.name + ', ' + p.season; g.appendChild(o);
    });
    pick.appendChild(g);
  });
  pick.value = pick.dataset.start;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function dist(a, b, useH) {
    var w = Math.sqrt(a.hit_weight * b.hit_weight), s = 0;
    for (var i = 0; i < a.z.length; i++) { var d = a.z[i] - b.z[i]; s += d * d * (i === hit ? w : 1); }
    if (useH && a.height_in && b.height_in && D.height_sd) { var h = (a.height_in - b.height_in) / D.height_sd; s += h * h; }
    return Math.sqrt(s);
  }
  function similarity(d) {
    var q = D.pair_distances, n = q.length - 1;
    if (d <= q[0]) return 100;
    for (var i = 1; i <= n; i++) if (d <= q[i]) { var f = (i - 1 + (d - q[i - 1]) / ((q[i] - q[i - 1]) || 1)) / n; return 100 * (1 - f); }
    return 0;
  }
  function pctTxt(v) { return (v * 100).toFixed(1) + '%'; }
  function facts(p) {
    var bits = [p.position + (p.position_from_stats ? ' (from her stats)' : '')];
    bits.push(p.height ? p.height : 'height not on file');
    bits.push(p.hometown ? esc(p.hometown) : 'hometown not on file');
    if (p.high_school) bits.push('high school: ' + esc(p.high_school));
    if (p.previous_college) bits.push('transferred from ' + esc(p.previous_college));
    return bits.join(' &middot; ');
  }
  function line(p) {
    var t = p.totals, out = [t.matches + ' matches', t.sets + ' sets'];
    if (t.kills) out.push(t.kills + ' kills'); if (t.assists >= 50) out.push(t.assists + ' assists');
    if (t.digs) out.push(t.digs + ' digs'); if (t.aces) out.push(t.aces + ' aces');
    if (t.blocks >= 10) out.push((Math.round(t.blocks * 10) / 10) + ' blocks');
    if (p.swings >= D.swings_for_full_weight && t.hit != null) out.push('hit ' + t.hit.toFixed(3).replace(/^0/, '') + ' (team ' + t.team_hit.toFixed(3).replace(/^0/, '') + ')');
    return out.join(', ');
  }
  var STATS = [['k', 'kills', 'kills'], ['ta', 'swings', null], ['a', 'assists', 'assists'], ['dig', 'digs', 'digs'],
               ['sa', 'aces', 'aces'], ['blk', 'blocks', 'blocks'], ['sets', 'sets played', 'sets']];
  function count(p, key) {
    if (key === 'ta') return p.swings; var v = p.totals[key]; return key === 'blocks' ? Math.round(v * 10) / 10 : v;
  }
  function rank(p, k, pool) {
    var better = pool.filter(function (q) { return q.shares[k] > p.shares[k]; }).length;
    return better + 1;
  }
  function PLURAL(pos) {
    return ({'Setter': 'setters', 'Middle blocker': 'middles', 'Outside hitter': 'outside hitters', 'Opposite': 'opposites',
             'Outside or opposite hitter': 'pin hitters', 'Defensive specialist or libero': 'liberos and DS',
             'Serving specialist': 'serving specialists', 'Reserve': 'reserves'})[pos] || 'at her position';
  }
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function tiles(p) {
    var samePos = P.filter(function (q) { return q.position === p.position; });
    var html = '<div class="tiles">';
    STATS.forEach(function (st) {
      var k = st[0], c = count(p, st[2] || 'ta');
      html += '<div class="tile"><div class="lab">share of team ' + st[1] + '</div><b>' + pctTxt(p.shares[k]) + '</b>' +
        '<div class="cnt">' + c + ' ' + (c === 1 ? st[1].replace(/s$/, '').replace('sets played', 'set played') : st[1]) + '</div>' +
        '<div class="rk">' + ord(rank(p, k, P)) + ' of ' + P.length + ' seasons<br>' + ord(rank(p, k, samePos)) + ' of ' + samePos.length +
        ' ' + PLURAL(p.position) + '</div></div>';
    });
    if (p.swings >= D.swings_for_full_weight && p.totals.hit != null) {
      var hitters = P.filter(function (q) { return q.swings >= D.swings_for_full_weight; });
      html += '<div class="tile"><div class="lab">hitting percentage</div><b>' + p.totals.hit.toFixed(3).replace(/^0/, '') + '</b>' +
        '<div class="cnt">team ' + p.totals.team_hit.toFixed(3).replace(/^0/, '') + '</div><div class="rk">' +
        ord(rank(p, 'hit', hitters)) + ' of ' + hitters.length + ' seasons<br>with ' + D.swings_for_full_weight + '+ swings</div></div>';
    }
    return html + '</div>';
  }
  function compare(me, twins) {
    var cols = [[me, null]].concat(twins);
    var h = '<thead><tr><th>Share of Nebraska\'s</th>' + cols.map(function (c, i) {
      var p = c[1] === null ? c[0] : c[1];
      return '<th>' + esc(p.name) + '<br>' + p.season + (i ? '<br><span style="color:#D00000">' + similarity(c[0]).toFixed(1) + '</span>' : '<br>picked') + '</th>';
    }).join('') + '</tr></thead><tbody>';
    STATS.forEach(function (st) {
      var k = st[0];
      h += '<tr><td>' + st[1] + '</td>' + cols.map(function (c, i) {
        var p = c[1] === null ? c[0] : c[1], near = i && Math.abs(p.shares[k] - me.shares[k]) <= 0.03;
        return '<td class="' + (i ? (near ? 'near' : '') : 'me') + '">' + pctTxt(p.shares[k]) + '<small>' + count(p, st[2] || 'ta') + '</small></td>';
      }).join('') + '</tr>';
    });
    h += '<tr><td>hitting, against the team</td>' + cols.map(function (c, i) {
      var p = c[1] === null ? c[0] : c[1];
      if (p.swings < D.swings_for_full_weight || p.totals.hit == null) return '<td class="' + (i ? '' : 'me') + '"><small>under ' + D.swings_for_full_weight + ' swings</small></td>';
      return '<td class="' + (i ? '' : 'me') + '">' + p.totals.hit.toFixed(3).replace(/^0/, '') + '<small>team ' + p.totals.team_hit.toFixed(3).replace(/^0/, '') + '</small></td>';
    }).join('') + '</tr>';
    h += '<tr><td>height</td>' + cols.map(function (c) { var p = c[1] === null ? c[0] : c[1]; return '<td>' + (p.height || '<small>not on file</small>') + '</td>'; }).join('') + '</tr>';
    h += '<tr><td>hometown</td>' + cols.map(function (c) { var p = c[1] === null ? c[0] : c[1]; return '<td>' + (p.hometown ? esc(p.hometown) : '<small>not on file</small>') + '</td>'; }).join('') + '</tr>';
    return h + '</tbody>';
  }
  function matched(me, q) {
    var d = STATS.map(function (st) { return [Math.abs(q.shares[st[0]] - me.shares[st[0]]), st[1]]; }).sort(function (a, b) { return a[0] - b[0]; });
    return 'Closest on ' + d[0][1] + ' and ' + d[1][1] + '; furthest apart on ' + d[d.length - 1][1] + '.';
  }
  function draw() {
    var me = byId[pick.value], useH = document.getElementById('tw-height').checked;
    var samePos = document.getElementById('tw-pos').checked, sameState = document.getElementById('tw-state').checked, sameEra = document.getElementById('tw-era').checked;
    document.getElementById('tw-who').innerHTML = '<h2>' + esc(me.name) + ', ' + me.season + '</h2><div class="meta">' + facts(me) +
      ' &middot; ' + esc(me.era) + '</div><div>' + line(me) + '</div>' + tiles(me);
    var pool = P.filter(function (q) {
      if (q.name === me.name) return false;
      if (samePos && q.position !== me.position) return false;
      if (sameState && (!me.state || q.state !== me.state)) return false;
      if (sameEra && q.era !== me.era) return false;
      return true;
    }).map(function (q) { return [dist(me, q, useH), q]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 5);
    var list = document.getElementById('tw-list'), cmp = document.getElementById('tw-cmp');
    if (sameState && !me.state) { cmp.innerHTML = ''; list.innerHTML = '<p class="none">' + esc(me.name) + "'s hometown is not on file, so there is no state to match.</p>"; return; }
    if (!pool.length) { cmp.innerHTML = ''; list.innerHTML = '<p class="none">No season matches those filters.</p>'; return; }
    cmp.innerHTML = compare(me, pool);
    list.innerHTML = pool.map(function (r) {
      var q = r[1];
      return '<div class="twin"><span class="sim">' + similarity(r[0]).toFixed(1) + '</span><h3>' + esc(q.name) + ', ' + q.season + '</h3>' +
        '<div class="meta">' + facts(q) + '</div><div style="font-size:.88rem">' + line(q) + '</div><div class="match">' + matched(me, q) + '</div></div>';
    }).join('');
  }
  ['tw-pick', 'tw-height', 'tw-pos', 'tw-state', 'tw-era'].forEach(function (id) { document.getElementById(id).addEventListener('change', draw); });
  draw();
})();

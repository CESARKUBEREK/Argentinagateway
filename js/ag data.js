/**
 * AG Data Loader — prototype
 * ---------------------------------------------------------------
 * Single source of truth for the figures that repeat across
 * index.html, outlook.html, tracker.html and knowledge.html
 * (ticker, AIEM score, RIGI pipeline, province heatmap).
 *
 * HOW TO USE ON A PAGE:
 * 1. Include this script before </body>:
 *      <script src="js/ag-data.js" data-source="data/2026-06.json"></script>
 * 2. Tag any element that should display a value with data-ag,
 *    using dot-notation to point into the JSON:
 *      <b class="up" data-ag="macro.embi_bps"></b>
 * 3. For a trend arrow that should flip color/direction automatically:
 *      <span data-ag-trend="macro.embi_trend"></span>
 *      → becomes "↓" with class "down", or "↑" with class "up"
 * 4. For the province heatmap table, give the <tbody> the attribute
 *    data-ag-heatmap and this script renders the rows from
 *    data.heatmap — no manual row editing needed when the pipeline
 *    composition changes.
 *
 * TO UPDATE THE SITE EACH MONTH: edit ONLY data/2026-06.json
 * (or point data-source at a new file, e.g. data/2026-07.json).
 * Every page that includes this script updates automatically —
 * no more hunting through 15 HTML locations by hand.
 * ---------------------------------------------------------------
 */
(function () {
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) {
      return (o == null) ? undefined : o[k];
    }, obj);
  }

  function fmtUsdB(n) {
    if (n === null || n === undefined) return '—';
    return '$' + n.toFixed(1) + 'B';
  }

  function heatCellStyle(value, max) {
    if (value === null || value === undefined) {
      return 'padding:6px;text-align:center;background:rgba(255,255,255,.04);color:rgba(255,255,255,.25);border-radius:2px;';
    }
    var ratio = Math.min(value / max, 1);
    // gold at full intensity for the top value, fading for smaller ones
    var alpha = 0.15 + ratio * 0.85;
    var isHot = ratio > 0.7;
    return 'padding:6px;text-align:center;background:rgba(201,151,58,' + alpha.toFixed(2) + ');' +
           'color:' + (isHot ? '#0D1B2E' : '#fff') + ';font-weight:700;border-radius:2px;';
  }

  function renderHeatmap(tbody, rows) {
    var max = 0;
    rows.forEach(function (r) {
      ['energy', 'mining', 'infra'].forEach(function (k) {
        if (r[k] != null && r[k] > max) max = r[k];
      });
    });
    var html = '';
    rows.forEach(function (r) {
      html += '<tr>' +
        '<td style="padding:5px 6px;color:rgba(255,255,255,.6);white-space:nowrap;">' + r.province + '</td>' +
        '<td style="' + heatCellStyle(r.energy, max) + '">' + (r.energy != null ? r.energy.toFixed(1) : '—') + '</td>' +
        '<td style="' + heatCellStyle(r.mining, max) + '">' + (r.mining != null ? r.mining.toFixed(1) : '—') + '</td>' +
        '<td style="' + heatCellStyle(r.infra, max) + '">' + (r.infra != null ? r.infra.toFixed(1) : '—') + '</td>' +
        '</tr>';
    });
    tbody.innerHTML = html;
  }

  function renderOppScores(container, rows) {
    var html = '';
    rows.forEach(function (r) {
      var barColor = r.score >= 60 ? 'var(--gold)' : 'rgba(255,255,255,.35)';
      html += '<div style="display:flex;align-items:center;gap:10px;margin-bottom:9px;">' +
        '<div style="width:82px;font-size:12px;color:rgba(255,255,255,.75);">' + r.sector + '</div>' +
        '<div style="flex:1;background:rgba(255,255,255,.1);border-radius:2px;height:9px;overflow:hidden;">' +
          '<div style="width:' + r.score + '%;height:100%;background:' + barColor + ';"></div>' +
        '</div>' +
        '<div style="width:24px;text-align:right;font-size:12px;color:rgba(255,255,255,.9);font-weight:600;">' + r.score + '</div>' +
      '</div>';
    });
    container.innerHTML = html;
  }

  function applyData(data) {
    // Simple value substitution: <els data-ag="dot.path">
    document.querySelectorAll('[data-ag]').forEach(function (el) {
      var path = el.getAttribute('data-ag');
      var val = getPath(data, path);
      if (val === undefined) {
        console.warn('[ag-data] no value found for', path);
        return;
      }
      if (path === 'pipeline.total_usd_b') val = fmtUsdB(val);
      if (/^aiem\.dimensions\.\d+\.score$/.test(path)) val = Number(val).toFixed(1);
      var suffix = el.getAttribute('data-ag-suffix');
      el.textContent = suffix ? (val + suffix) : val;
    });

    // Trend arrows: <els data-ag-trend="dot.path"> -> "up"/"down"
    document.querySelectorAll('[data-ag-trend]').forEach(function (el) {
      var path = el.getAttribute('data-ag-trend');
      var trend = getPath(data, path);
      if (!trend) return;
      el.textContent = trend === 'down' ? '↓' : '↑';
      el.classList.remove('up', 'down');
      el.classList.add(trend);
    });

    // Heatmap table: <tbody data-ag-heatmap>
    document.querySelectorAll('[data-ag-heatmap]').forEach(function (tbody) {
      renderHeatmap(tbody, data.heatmap);
    });

    // Opportunity Score bar chart: <els data-ag-oppscores>
    document.querySelectorAll('[data-ag-oppscores]').forEach(function (el) {
      renderOppScores(el, data.opportunity_scores);
    });

    // AIEM 6-dimension formula box: <el data-ag-aiem-formula>
    var formulaEl = document.querySelector('[data-ag-aiem-formula]');
    if (formulaEl && data.aiem && data.aiem.dimensions) {
      var parts = [];
      var total = 0;
      data.aiem.dimensions.forEach(function (d) {
        parts.push('(' + d.score.toFixed(1) + '×0.' + (d.weight < 10 ? '0' : '') + d.weight + ')');
        total += d.score * (d.weight / 100);
      });
      formulaEl.innerHTML = parts.join(' + ') + ' = ' + total.toFixed(2) + ' × 10 = <strong style="color:var(--gold);">' + Math.round(total * 10) + '</strong>';
    }

    // Edition label / sync timestamp: <els data-ag-edition>
    document.querySelectorAll('[data-ag-edition]').forEach(function (el) {
      el.textContent = data.edition.label;
    });
  }

  function init() {
    var scriptEl = document.currentScript;
    var src = (scriptEl && scriptEl.getAttribute('data-source')) || 'data/2026-06.json';
    fetch(src)
      .then(function (r) {
        if (!r.ok) throw new Error('ag-data: failed to load ' + src);
        return r.json();
      })
      .then(applyData)
      .catch(function (err) {
        console.error(err);
        // Fail quietly in production: static fallback text already in HTML stays visible.
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
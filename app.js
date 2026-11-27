/* ============================================================
   Onix L&D Dashboard – Application Logic
   Brand: #30496d (Navy) | #f46262 (Coral)
   ============================================================ */

// ── Color Palette (derived from brand colors) ─────────────────
const PALETTE = [
  '#f46262','#30496d','#5a9fd4','#3bb78f','#f4a261',
  '#e76f51','#457b9d','#2a9d8f','#e9c46a','#264653',
  '#a8dadc','#f46262','#6a9fb5','#c77dff','#48cae4',
  '#90e0ef','#00b4d8','#0077b6'
];

// ── Coral shades for sequential coloring ─────────────────────
const CORAL_SHADES  = ['#f46262','#f47878','#f49090','#f4a8a8','#f4c0c0'];
const NAVY_SHADES   = ['#30496d','#3d5c87','#4a6fa1','#5a82bb','#6a95d5'];
const MIXED_PALETTE = ['#f46262','#30496d','#5a9fd4','#3bb78f','#f4a261','#e76f51','#457b9d','#2a9d8f','#e9c46a','#264653'];

// ── Chart option factories ────────────────────────────────────
function tooltipCfg() {
  return {
    backgroundColor: '#ffffff',
    titleColor: '#1a2535',
    bodyColor: '#4a6080',
    borderColor: 'rgba(244,98,98,0.4)',
    borderWidth: 1,
    padding: 12,
    titleFont: { family: 'Inter', weight: '700' },
    bodyFont: { family: 'Inter' },
    boxShadow: '0 4px 16px rgba(48,73,109,0.15)'
  };
}
function legendCfg(pos) {
  return {
    position: pos || 'top',
    labels: { color: '#4a6080', font: { family: 'Inter', size: 11 }, boxWidth: 10, padding: 12 }
  };
}
function scaleCfg(overrides) {
  return Object.assign({
    x: { ticks: { color: '#4a6080', font: { family: 'Inter', size: 11 } }, grid: { color: 'rgba(48,73,109,0.08)' }, border: { color: 'rgba(48,73,109,0.15)' } },
    y: { ticks: { color: '#4a6080', font: { family: 'Inter', size: 11 } }, grid: { color: 'rgba(48,73,109,0.08)' }, border: { color: 'rgba(48,73,109,0.15)' } }
  }, overrides || {});
}

// ── Utilities ─────────────────────────────────────────────────
function el(id) { return document.getElementById(id); }

function kpiHTML(kpis) {
  return kpis.map(k => `
    <div class="kpi-card">
      <span class="kpi-icon">${k.icon || '📊'}</span>
      <div class="kpi-value animate">${k.value}</div>
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-bg-icon">${k.icon || '📊'}</div>
    </div>
  `).join('');
}

const charts = {};
function getOrCreate(id, cfg) {
  if (charts[id]) { charts[id].destroy(); }
  const ctx = el(id);
  if (!ctx) return null;
  const c = new Chart(ctx.getContext('2d'), cfg);
  charts[id] = c;
  return c;
}

function populateFilters() {
  const d = LD_DATA.filters;
  // Both industrial cert filters AND org view filters share same options
  [
    ['f-ind-cluster', d.clusters, 'Cluster'],
    ['f-ind-year',    d.years,    'Year'],
    ['f-ind-month',   d.months,   'Month'],
    ['f-ind-region',  d.regions,  'Region'],
    ['f-org-cluster', d.clusters, 'All Clusters'],
    ['f-org-year',    d.years,    'Year'],
    ['f-org-month',   d.months,   'Month'],
    ['f-org-region',  d.regions,  'Region']
  ].forEach(([id, opts, label]) => {
    const sel = el(id);
    if (!sel) return;
    sel.innerHTML = `<option value="">${label} ▾</option>` +
      opts.filter(o => o !== 'All').map(o => `<option value="${o}">${o}</option>`).join('');
  });
}

function progressBar(val, max, color) {
  const pct = max > 0 ? Math.min(100, (val / max * 100)).toFixed(0) : 0;
  const bg = color || 'linear-gradient(90deg,#f46262,#30496d)';
  return `<div class="progress-bar-wrap">
    <div class="progress-bar"><div class="progress-bar-fill" style="width:${pct}%;background:${bg}"></div></div>
    <span class="progress-num">${Number(val).toLocaleString()}</span>
  </div>`;
}

// ═══════════════════════════════════════════════════════════════
// PAGE 1 · L&D Dashboard – Org View
// ═══════════════════════════════════════════════════════════════

// Build dynamic filter options from loaded data
function populateOrgFiltersFromData() {
  const rows = LD_DATA.orgView.clusterTable || [];
  // Extract unique cluster names for the cluster filter
  const clusterNames = [...new Set(rows.map(r => r.cluster))];
  const sel = el('f-org-cluster');
  if (sel) {
    sel.innerHTML = '<option value="">All Clusters ▾</option>' +
      clusterNames.map(c => `<option value="${c}">${c}</option>`).join('');
  }
}

function renderOrgTable(rows) {
  const tbody = el('table-org').querySelector('tbody');
  if (!rows || rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:28px">No data matches the selected filters.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map((r, i) => `
    <tr>
      <td><span class="rank-badge">${i + 1}</span></td>
      <td>${r.cluster}</td>
      <td class="num">${r.industryCerts}</td>
      <td class="num">${r.onixCerts}</td>
      <td class="num">${Number(r.learningHours).toFixed(2)}</td>
      <td class="num">${Number(r.aimlBadges).toLocaleString()}</td>
      <td class="num">${r.skillBadges}</td>
      <td class="num">${r.inPerson}</td>
    </tr>
  `).join('');
}

function computeOrgKPIs(rows) {
  // Sum all metrics from filtered rows and rebuild KPI cards
  const totals = {
    headcount: 0,
    industryCerts: 0,
    onixCerts: 0,
    learningHours: 0,
    aimlBadges: 0,
    skillBadges: 0,
    inPerson: 0
  };
  rows.forEach(r => {
    totals.industryCerts += Number(r.industryCerts) || 0;
    totals.onixCerts     += Number(r.onixCerts) || 0;
    totals.learningHours += Number(r.learningHours) || 0;
    totals.aimlBadges    += Number(r.aimlBadges) || 0;
    totals.skillBadges   += Number(r.skillBadges) || 0;
    totals.inPerson      += Number(r.inPerson) || 0;
  });

  // If showing all rows, use original KPIs (they may include extra info like headcount %)
  if (rows.length === LD_DATA.orgView.clusterTable.length) {
    return LD_DATA.orgView.kpis;
  }

  // For filtered view, build KPIs from totals
  return [
    { label: 'Clusters Selected',                       value: rows.length.toString(),                      icon: '📋' },
    { label: '#Industry Certifications (GCP + Other)',  value: totals.industryCerts.toLocaleString(),        icon: '📜' },
    { label: '#Onix Certifications',                    value: totals.onixCerts.toLocaleString(),            icon: '✅' },
    { label: '#Learning Hours',                         value: totals.learningHours.toFixed(2),              icon: '⏱️' },
    { label: '#Google AI-ML Skill Badges',              value: totals.aimlBadges.toLocaleString(),           icon: '🤖' },
    { label: '#Google Skill Badges',                    value: totals.skillBadges.toLocaleString(),          icon: '🏷️' },
    { label: '#In-Person Training Attendees',           value: totals.inPerson.toLocaleString(),             icon: '🏫' }
  ];
}

function applyOrgFilters() {
  const cluster = el('f-org-cluster') ? el('f-org-cluster').value : '';
  let rows = LD_DATA.orgView.clusterTable;

  // Filter by cluster name (exact match from dropdown)
  if (cluster) {
    rows = rows.filter(r => r.cluster === cluster);
  }

  // Render filtered table
  renderOrgTable(rows);

  // Update KPIs based on filtered data
  el('kpi-org').innerHTML = kpiHTML(computeOrgKPIs(rows));
}

function resetOrgFilters() {
  ['f-org-cluster','f-org-year','f-org-month','f-org-region'].forEach(id => {
    const s = el(id);
    if (s) s.selectedIndex = 0;
  });
  applyOrgFilters();
}

function buildOrgView() {
  populateOrgFiltersFromData();
  el('kpi-org').innerHTML = kpiHTML(LD_DATA.orgView.kpis);
  renderOrgTable(LD_DATA.orgView.clusterTable);
}


// ═══════════════════════════════════════════════════════════════
// PAGE 2 · Industrial Certifications
// ═══════════════════════════════════════════════════════════════
function buildIndCert() {
  const d = LD_DATA.industrialCerts;

  el('kpi-ind-cert').innerHTML = kpiHTML([
    { label: 'Unique Certified Associates', value: '472', icon: '🎓' },
    { label: 'Total Certifications',         value: '781', icon: '📜' }
  ]);

  // Grouped bar
  getOrCreate('chart-ind-bar', {
    type: 'bar',
    data: {
      labels: d.byType.map(x => x.type),
      datasets: [
        { label: '#Unique Certified Associates', data: d.byType.map(x => x.unique), backgroundColor: '#f46262', borderRadius: 6 },
        { label: 'Total Certifications',          data: d.byType.map(x => x.total),  backgroundColor: '#30496d', borderRadius: 6 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: legendCfg(), tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });

  // Doughnut – cluster contribution
  getOrCreate('chart-ind-pie', {
    type: 'doughnut',
    data: {
      labels: d.clusterContribution.map(x => x.cluster),
      datasets: [{ data: d.clusterContribution.map(x => x.count), backgroundColor: MIXED_PALETTE, borderWidth: 0, hoverOffset: 8 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        tooltip: tooltipCfg(),
        legend: { position: 'right', labels: { color: '#9bafc8', font: { family: 'Inter', size: 10 }, boxWidth: 8, padding: 6 } }
      }
    }
  });

  // Cost centre table
  const max = Math.max(...d.costCentreTable.map(r => r.certifications));
  el('table-ind-cc').querySelector('tbody').innerHTML = d.costCentreTable.map(r => `
    <tr>
      <td>${r.costCentre}</td>
      <td>${progressBar(r.certifications, max)}</td>
      <td class="num">${r.associates}</td>
    </tr>
  `).join('');

  // Role horizontal bar
  getOrCreate('chart-ind-role', {
    type: 'bar',
    data: {
      labels: d.roleWise.map(x => x.role),
      datasets: [{ label: 'Associates', data: d.roleWise.map(x => x.count),
        backgroundColor: d.roleWise.map((_, i) => MIXED_PALETTE[i % MIXED_PALETTE.length]), borderRadius: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });

  // Trend
  getOrCreate('chart-ind-trend', {
    type: 'line',
    data: {
      labels: d.trend.months,
      datasets: [
        { label: 'FY 2024-25', data: d.trend.fy2025, borderColor: '#30496d', backgroundColor: 'rgba(48,73,109,0.15)', tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#30496d' },
        { label: 'FY 2025-26', data: d.trend.fy2026, borderColor: '#f46262', backgroundColor: 'rgba(244,98,98,0.15)',  tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#f46262' }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: legendCfg(), tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// PAGE 3 · Onix Certifications
// ═══════════════════════════════════════════════════════════════
function buildOnixCert() {
  const d = LD_DATA.onixCerts;

  el('kpi-onix').innerHTML = kpiHTML([
    { label: 'Unique Certification Count', value: '248', icon: '✅' },
    { label: 'Total Certifications',        value: '685', icon: '📜' }
  ]);

  getOrCreate('chart-onix-pie', {
    type: 'doughnut',
    data: {
      labels: d.clusterContribution.map(x => x.cluster),
      datasets: [{ data: d.clusterContribution.map(x => x.count), backgroundColor: MIXED_PALETTE, borderWidth: 0, hoverOffset: 8 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        tooltip: tooltipCfg(),
        legend: { position: 'right', labels: { color: '#9bafc8', font: { family: 'Inter', size: 10 }, boxWidth: 8, padding: 6 } }
      }
    }
  });

  const max = Math.max(...d.costCentreTable.map(r => r.certifications));
  el('table-onix-cc').querySelector('tbody').innerHTML = d.costCentreTable.map(r => `
    <tr>
      <td>${r.costCentre}</td>
      <td>${progressBar(r.certifications, max)}</td>
      <td class="num">${r.associates}</td>
    </tr>
  `).join('');

  getOrCreate('chart-onix-trend', {
    type: 'line',
    data: {
      labels: d.trend.months,
      datasets: [
        { label: 'FY 2024-25', data: d.trend.fy2025, borderColor: '#30496d', backgroundColor: 'rgba(48,73,109,0.15)', tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#30496d' },
        { label: 'FY 2025-26', data: d.trend.fy2026, borderColor: '#f46262', backgroundColor: 'rgba(244,98,98,0.15)',  tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#f46262' }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: legendCfg(), tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// PAGE 4 · Google AI-ML Skill Badges
// ═══════════════════════════════════════════════════════════════
function buildAIML() {
  const d = LD_DATA.aimlBadges;

  el('kpi-aiml').innerHTML = kpiHTML([
    { label: 'Unique Associates: AI-ML Skill Badges', value: '523',   icon: '👤' },
    { label: 'Total AI-ML Skill Badges',               value: '5,759', icon: '🤖' }
  ]);

  getOrCreate('chart-aiml-cluster', {
    type: 'bar',
    data: {
      labels: d.clusterWise.map(x => x.cluster.replace('Cluster - ', '').replace('Portfolio - ', '')),
      datasets: [{ label: 'AI-ML Badges', data: d.clusterWise.map(x => x.count),
        backgroundColor: d.clusterWise.map((_, i) => i % 2 === 0 ? '#f46262' : '#30496d'), borderRadius: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });

  getOrCreate('chart-aiml-role', {
    type: 'doughnut',
    data: {
      labels: d.roleWise.map(x => x.role),
      datasets: [{ data: d.roleWise.map(x => x.count), backgroundColor: MIXED_PALETTE, borderWidth: 0, hoverOffset: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        tooltip: tooltipCfg(),
        legend: { position: 'right', labels: { color: '#9bafc8', font: { family: 'Inter', size: 10 }, boxWidth: 8, padding: 8 } }
      }
    }
  });

  const max = Math.max(...d.costCentreWise.map(r => r.badges));
  el('table-aiml-cc').querySelector('tbody').innerHTML = d.costCentreWise.map(r => `
    <tr>
      <td>${r.costCentre}</td>
      <td class="num">${Number(r.badges).toLocaleString()}</td>
      <td>${progressBar(r.badges, max, 'linear-gradient(90deg,#f46262,#30496d)')}</td>
    </tr>
  `).join('');

  getOrCreate('chart-aiml-top', {
    type: 'bar',
    data: {
      labels: d.topBadges.map(x => x.badge.length > 38 ? x.badge.slice(0, 38) + '…' : x.badge),
      datasets: [{ label: 'Completions', data: d.topBadges.map(x => x.count),
        backgroundColor: 'rgba(244,98,98,0.75)', borderColor: '#f46262', borderWidth: 1, borderRadius: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// PAGE 5 · Google Skill Badges
// ═══════════════════════════════════════════════════════════════
function buildSkillBadges() {
  const d = LD_DATA.skillBadges;

  el('kpi-skill').innerHTML = kpiHTML([
    { label: 'Unique Associates',  value: '312', icon: '👤' },
    { label: 'Total Skill Badges', value: '666', icon: '🏷️' }
  ]);

  getOrCreate('chart-skill-cluster', {
    type: 'bar',
    data: {
      labels: d.clusterWise.map(x => x.cluster.replace('Cluster - ', '').replace('Portfolio - ', '')),
      datasets: [{ label: 'Skill Badges', data: d.clusterWise.map(x => x.count),
        backgroundColor: d.clusterWise.map((_, i) => i % 2 === 0 ? '#30496d' : '#f46262'), borderRadius: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });

  getOrCreate('chart-skill-role', {
    type: 'doughnut',
    data: {
      labels: d.roleWise.map(x => x.role),
      datasets: [{ data: d.roleWise.map(x => x.count), backgroundColor: MIXED_PALETTE, borderWidth: 0, hoverOffset: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        tooltip: tooltipCfg(),
        legend: { position: 'right', labels: { color: '#9bafc8', font: { family: 'Inter', size: 10 }, boxWidth: 8, padding: 8 } }
      }
    }
  });

  const max = Math.max(...d.costCentreWise.map(r => r.badges));
  el('table-skill-cc').querySelector('tbody').innerHTML = d.costCentreWise.map(r => `
    <tr>
      <td>${r.costCentre}</td>
      <td class="num">${r.badges}</td>
      <td>${progressBar(r.badges, max, 'linear-gradient(90deg,#30496d,#f46262)')}</td>
    </tr>
  `).join('');

  getOrCreate('chart-skill-top', {
    type: 'bar',
    data: {
      labels: d.topBadges.map(x => x.badge.length > 38 ? x.badge.slice(0, 38) + '…' : x.badge),
      datasets: [{ label: 'Completions', data: d.topBadges.map(x => x.count),
        backgroundColor: 'rgba(48,73,109,0.8)', borderColor: '#30496d', borderWidth: 1, borderRadius: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// PAGE 6 · Udemy Learning
// ═══════════════════════════════════════════════════════════════
function buildUdemy() {
  const d = LD_DATA.udemy;

  el('kpi-udemy').innerHTML = kpiHTML([
    { label: 'Total Udemy Licenses',         value: '850',      icon: '🎫' },
    { label: 'Active Learners',              value: '618',      icon: '👩‍💻' },
    { label: 'Courses Completed',            value: '695',      icon: '✅' },
    { label: 'Avg Learning Hrs / Associate', value: '12.4 hrs', icon: '⏱️' }
  ]);

  getOrCreate('chart-udemy-monthly', {
    type: 'line',
    data: {
      labels: d.monthlyProgress.months,
      datasets: [{
        label: 'Course Completions', data: d.monthlyProgress.completions,
        borderColor: '#f46262', backgroundColor: 'rgba(244,98,98,0.15)',
        tension: 0.4, fill: true, pointRadius: 5, pointBackgroundColor: '#f46262'
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });

  const catColors = ['#f46262','#30496d','#5a9fd4','#3bb78f','#f4a261','#e76f51'];
  const maxH = Math.max(...d.categoryWise.map(c => c.hours));
  el('udemy-categories').innerHTML = d.categoryWise.map((c, i) => `
    <div class="udemy-category-row">
      <div class="udemy-cat-label">${c.category}</div>
      <div class="udemy-cat-bar"><div class="udemy-cat-fill" style="width:${(c.hours/maxH*100).toFixed(0)}%;background:${catColors[i % catColors.length]}"></div></div>
      <div class="udemy-cat-num">${c.hours.toLocaleString()} hrs</div>
    </div>
  `).join('');

  const maxC = Math.max(...d.topCourses.map(r => r.completions));
  el('table-udemy-top').querySelector('tbody').innerHTML = d.topCourses.map((r, i) => `
    <tr>
      <td><span class="rank-badge">${i + 1}</span></td>
      <td>${r.course}</td>
      <td class="num">${r.completions}</td>
      <td class="num">${Number(r.hours).toLocaleString()}</td>
      <td>${progressBar(r.completions, maxC, 'linear-gradient(90deg,#f46262,#f4a261)')}</td>
    </tr>
  `).join('');
}

// ═══════════════════════════════════════════════════════════════
// PAGE 7 · In-Person Training
// ═══════════════════════════════════════════════════════════════
function buildInPerson() {
  const d = LD_DATA.inPerson;

  el('kpi-inperson').innerHTML = kpiHTML([
    { label: 'Total Training Sessions', value: '38',    icon: '📅' },
    { label: 'Total Attendees',          value: '282',   icon: '👥' },
    { label: 'Unique Trainers',          value: '24',    icon: '🧑‍🏫' },
    { label: 'Avg Satisfaction Score',   value: '4.3/5', icon: '⭐' }
  ]);

  getOrCreate('chart-ip-monthly', {
    type: 'bar',
    data: {
      labels: d.sessions.map(s => s.month),
      datasets: [
        { label: 'Sessions',  data: d.sessions.map(s => s.sessions),  backgroundColor: 'rgba(48,73,109,0.85)', borderRadius: 6, yAxisID: 'y' },
        { label: 'Attendees', data: d.sessions.map(s => s.attendees), backgroundColor: 'rgba(244,98,98,0.85)', borderRadius: 6, yAxisID: 'y1' }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: legendCfg(), tooltip: tooltipCfg() },
      scales: {
        x:  { ticks: { color: '#5a7898' }, grid: { color: 'rgba(48,73,109,0.25)' } },
        y:  { type: 'linear', position: 'left',  ticks: { color: '#5a7898' }, grid: { color: 'rgba(48,73,109,0.35)' } },
        y1: { type: 'linear', position: 'right', ticks: { color: '#5a7898' }, grid: { drawOnChartArea: false } }
      }
    }
  });

  el('table-ip-top').querySelector('tbody').innerHTML = d.topTrainings.map(r => `
    <tr>
      <td>${r.training}</td>
      <td class="num">${r.attendees}</td>
      <td><span style="color:var(--accent-gold);font-weight:700;">${'★'.repeat(Math.round(r.satisfaction))} ${r.satisfaction}</span></td>
    </tr>
  `).join('');

  el('table-ip-sessions').querySelector('tbody').innerHTML = d.sessions.map(s => `
    <tr>
      <td>${s.month}</td>
      <td class="num">${s.sessions}</td>
      <td class="num">${s.attendees}</td>
      <td>${s.topic}</td>
    </tr>
  `).join('');
}

// ═══════════════════════════════════════════════════════════════
// PAGE 8 · AI Adoption Dashboard
// ═══════════════════════════════════════════════════════════════
function buildAIAdoption() {
  const d = LD_DATA.aiAdoption;

  el('kpi-ai-adoption').innerHTML = kpiHTML([
    { label: 'AI Tools Adoption Rate',   value: '68%',   icon: '🚀' },
    { label: 'Active AI Tool Users',      value: '1,049', icon: '👤' },
    { label: 'AI Projects Initiated',     value: '142',   icon: '💡' },
    { label: 'Productivity Improvement',  value: '23%',   icon: '📈' }
  ]);

  const toolColors = ['#f46262','#30496d','#5a9fd4','#3bb78f','#f4a261','#e76f51'];
  el('ai-tools-bars').innerHTML = d.toolsAdoption.map((t, i) => `
    <div class="adoption-bar">
      <div class="adoption-bar-label">
        <span class="adoption-bar-name">${t.tool}</span>
        <span class="adoption-bar-pct">${Number(t.users).toLocaleString()} users</span>
      </div>
      <div class="adoption-track"><div class="adoption-fill" style="width:${t.adoptionPct}%;background:${toolColors[i % toolColors.length]}"></div></div>
    </div>
  `).join('');

  getOrCreate('chart-ai-trend', {
    type: 'line',
    data: {
      labels: d.monthlyTrend.months,
      datasets: [{
        label: 'Active AI Users', data: d.monthlyTrend.users,
        borderColor: '#f46262', backgroundColor: 'rgba(244,98,98,0.15)',
        tension: 0.4, fill: true, pointRadius: 5, pointBackgroundColor: '#f46262'
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });

  getOrCreate('chart-ai-cluster', {
    type: 'bar',
    data: {
      labels: d.clusterWise.map(x => x.cluster.replace('Cluster - ', '').replace('Portfolio - ', '')),
      datasets: [{
        label: 'Adoption %', data: d.clusterWise.map(x => x.adoptionPct),
        backgroundColor: d.clusterWise.map((_, i) => i % 2 === 0 ? '#f46262' : '#30496d'), borderRadius: 6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg({
        y: { max: 100, ticks: { color: '#4a6080', callback: v => v + '%' }, grid: { color: 'rgba(48,73,109,0.08)' }, border: { color: 'rgba(48,73,109,0.15)' } }
      })
    }
  });
}

// ═══════════════════════════════════════════════════════════════
// PAGE 9 · Google CPS Tracker
// ═══════════════════════════════════════════════════════════════
function buildCPS() {
  const d = LD_DATA.cpsTracker;

  el('kpi-cps').innerHTML = kpiHTML([
    { label: 'Total CPS Exams Scheduled', value: '156', icon: '📋' },
    { label: 'Passed',                     value: '112', icon: '✅' },
    { label: 'Pass Rate',                  value: '72%', icon: '📊' },
    { label: 'Avg Score',                  value: '78%', icon: '🎯' }
  ]);

  getOrCreate('chart-cps-exam', {
    type: 'bar',
    data: {
      labels: d.examTypes.map(x => x.exam.length > 30 ? x.exam.slice(0, 30) + '…' : x.exam),
      datasets: [
        { label: 'Scheduled', data: d.examTypes.map(x => x.scheduled), backgroundColor: 'rgba(48,73,109,0.85)', borderRadius: 4 },
        { label: 'Passed',    data: d.examTypes.map(x => x.passed),    backgroundColor: 'rgba(244,98,98,0.85)', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: legendCfg(), tooltip: tooltipCfg() },
      scales: scaleCfg()
    }
  });

  getOrCreate('chart-cps-trend', {
    type: 'line',
    data: {
      labels: d.monthlyPassRate.months,
      datasets: [{
        label: 'Pass Rate (%)', data: d.monthlyPassRate.rates,
        borderColor: '#3bb78f', backgroundColor: 'rgba(59,183,143,0.15)',
        tension: 0.4, fill: true, pointRadius: 5, pointBackgroundColor: '#3bb78f'
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: tooltipCfg() },
      scales: scaleCfg({
        y: { min: 50, max: 100, ticks: { color: '#4a6080', callback: v => v + '%' }, grid: { color: 'rgba(48,73,109,0.08)' }, border: { color: 'rgba(48,73,109,0.15)' } }
      })
    }
  });

  el('table-cps').querySelector('tbody').innerHTML = d.examTypes.map(r => {
    const pct = parseInt(r.rate);
    const cls = pct >= 75 ? 'high' : pct >= 70 ? 'mid' : 'low';
    return `
    <tr>
      <td>${r.exam}</td>
      <td class="num">${r.scheduled}</td>
      <td class="num">${r.passed}</td>
      <td><span class="pass-badge ${cls}">${r.rate}</span></td>
    </tr>`;
  }).join('');
}

// ═══════════════════════════════════════════════════════════════
// PAGE 10 · Top 5 Clusters
// ═══════════════════════════════════════════════════════════════
function buildTop5() {
  const d = LD_DATA.top5Clusters;

  el('top5-cards').innerHTML = d.clusters.map(c => `
    <div class="cluster-trophy-card">
      <div class="trophy-header">
        <div class="trophy-emoji">${c.badge}</div>
        <div class="trophy-info">
          <div class="cluster-name">${c.name}</div>
          <div class="cluster-score">Overall Score: <strong style="color:var(--accent-coral)">${c.overallScore}/100</strong></div>
        </div>
      </div>
      <div class="trophy-stats">
        <div class="trophy-stat"><div class="ts-value">${c.industryCerts}</div><div class="ts-label">Ind. Certs</div></div>
        <div class="trophy-stat"><div class="ts-value">${c.onixCerts}</div><div class="ts-label">Onix Certs</div></div>
        <div class="trophy-stat"><div class="ts-value">${Number(c.aimlBadges).toLocaleString()}</div><div class="ts-label">AI-ML Badges</div></div>
        <div class="trophy-stat"><div class="ts-value">${c.skillBadges}</div><div class="ts-label">Skill Badges</div></div>
        <div class="trophy-stat"><div class="ts-value">${Number(c.learningHours).toFixed(0)}</div><div class="ts-label">Hrs</div></div>
        <div class="trophy-stat"><div class="ts-value">${c.inPerson}</div><div class="ts-label">In-Person</div></div>
      </div>
    </div>
  `).join('');

  getOrCreate('chart-top5-radar', {
    type: 'radar',
    data: {
      labels: ['Industry Certs', 'Onix Certs', 'AI-ML (÷10)', 'Skill Badges', 'Hrs (÷30)', 'In-Person'],
      datasets: d.clusters.map((c, i) => ({
        label: c.name.replace('Cluster - ', ''),
        data: [c.industryCerts, c.onixCerts, Math.round(c.aimlBadges / 10), c.skillBadges, Math.round(c.learningHours / 30), c.inPerson],
        borderColor: MIXED_PALETTE[i],
        backgroundColor: MIXED_PALETTE[i] + '18',
        pointBackgroundColor: MIXED_PALETTE[i],
        borderWidth: 2
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: { color: 'rgba(48,73,109,0.15)' },
          grid:        { color: 'rgba(48,73,109,0.12)' },
          ticks:       { color: '#4a6080', backdropColor: 'rgba(255,255,255,0.8)', font: { family: 'Inter', size: 10 } },
          pointLabels: { color: '#30496d', font: { family: 'Inter', size: 11, weight: '600' } }
        }
      },
      plugins: { legend: legendCfg(), tooltip: tooltipCfg() }
    }
  });

  const rankBg = i => i === 0 ? 'linear-gradient(135deg,#ffd700,#ff9500)' :
                       i === 1 ? 'linear-gradient(135deg,#c0c0c0,#808080)' :
                       i === 2 ? 'linear-gradient(135deg,#cd7f32,#8b4513)' :
                                 'linear-gradient(135deg,#f46262,#30496d)';

  el('table-top5').querySelector('tbody').innerHTML = d.clusters.map((c, i) => `
    <tr>
      <td><div class="td-rank"><span class="rank-badge" style="background:${rankBg(i)}">${c.rank}</span>${c.badge}</div></td>
      <td style="font-weight:600;color:var(--text-primary)">${c.name}</td>
      <td class="num">${c.industryCerts}</td>
      <td class="num">${c.onixCerts}</td>
      <td class="num">${Number(c.aimlBadges).toLocaleString()}</td>
      <td class="num">${c.skillBadges}</td>
      <td class="num">${Number(c.learningHours).toFixed(2)}</td>
      <td class="num">${c.inPerson}</td>
      <td>${progressBar(c.overallScore, 100)}</td>
    </tr>
  `).join('');
}

// ═══════════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════════
const PAGE_BUILDERS = {
  'page-org':        buildOrgView,
  'page-ind-cert':   buildIndCert,
  'page-onix-cert':  buildOnixCert,
  'page-aiml':       buildAIML,
  'page-skill':      buildSkillBadges,
  'page-udemy':      buildUdemy,
  'page-inperson':   buildInPerson,
  'page-ai-adoption':buildAIAdoption,
  'page-cps':        buildCPS,
  'page-top5':       buildTop5
};

const PAGE_TITLES = {
  'page-org':        'L&D Dashboard – Org View',
  'page-ind-cert':   'Industrial Certifications',
  'page-onix-cert':  'Onix Certifications',
  'page-aiml':       'Google AI-ML Skill Badges',
  'page-skill':      'Google Skill Badges',
  'page-udemy':      'Udemy Learning Performance Dashboard',
  'page-inperson':   'In-Person Training – Year 2025-26',
  'page-ai-adoption':'AI Adoption Dashboard – Org View',
  'page-cps':        'Google CPS Tracker',
  'page-top5':       '🏆 Top 5 Clusters – L&D Performance Summary'
};

const initialized = new Set();

function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const page = el(pageId);
  if (!page) return;
  page.classList.add('active');

  const navItem = document.querySelector(`[data-page="${pageId}"]`);
  if (navItem) navItem.classList.add('active');

  el('header-title').textContent = PAGE_TITLES[pageId] || pageId;
  currentPage = pageId;

  if (!initialized.has(pageId)) {
    const builder = PAGE_BUILDERS[pageId];
    if (builder) {
      try { builder(); } catch (e) { console.error('Build error for', pageId, e); }
    }
    initialized.add(pageId);
  }

  // Re-animate KPI numbers
  document.querySelectorAll('.kpi-value').forEach(kv => {
    kv.classList.remove('animate');
    void kv.offsetWidth;
    kv.classList.add('animate');
  });
}

function resetFilters() {
  document.querySelectorAll('.filter-select').forEach(s => s.selectedIndex = 0);
}

// ── Bootstrap ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  populateFilters();

  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const pageId = item.getAttribute('data-page');
      if (pageId) navigateTo(pageId);
    });
  });

  buildOrgView();
  initialized.add('page-org');
});

/* ============================================================
   Onix L&D Dashboard – Google Sheets Data Loader
   ============================================================
   SETUP:
   1. Upload LD_Dashboard_Data.xlsx to Google Drive
   2. Open as Google Sheet
   3. File → Share → Publish to web → Entire Document → CSV → Publish
   4. Copy the Sheet ID from the URL and paste below
   5. Admin can also set this via the ⚙️ Config button
   ============================================================ */

// ── CONFIGURATION ─────────────────────────────────────────────
const DASHBOARD_CONFIG = {
  // Google Sheet ID (extracted from the URL the user provided)
  GOOGLE_SHEET_ID: localStorage.getItem('ld_sheet_id') || '1flWd8StnG1wqwr5wKsgqf8p_DjxGicMJfHz4PsnXCaA',

  // Sheet tab names (must match tab names in the Google Sheet exactly)
  SHEETS: {
    orgKPIs:         'Org_View_KPIs',
    clusterData:     'Cluster_Data',
    industrialCerts: 'Industrial_Certs',
    onixCerts:       'Onix_Certs',
    aimlBadges:      'AIML_Badges',
    skillBadges:     'Skill_Badges',
    udemy:           'Udemy',
    inPerson:        'InPerson',
    aiAdoption:      'AI_Adoption',
    cpsTracker:      'CPS_Tracker'
  },

  // Admin password
  ADMIN_PASSWORD: 'admin2026',

  // Auto-refresh every 5 minutes
  AUTO_REFRESH_MINUTES: 5
};

// ── State ─────────────────────────────────────────────────────
let isAdmin = false;
let dataSource = 'local'; // 'local' or 'sheets'
let lastRefresh = null;

// ── CSV Fetcher ───────────────────────────────────────────────
function getSheetCSVUrl(sheetName) {
  const id = DASHBOARD_CONFIG.GOOGLE_SHEET_ID;
  if (!id) return null;
  return `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
}

function parseCSV(csvText) {
  const rows = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (ch === '"') {
      if (inQuotes && csvText[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      rows.push(current);
      current = '';
    } else if (ch === '\n' && !inQuotes) {
      rows.push(current);
      current = '';
      // yield row
      if (rows.length > 0) {
        // We'll restructure below
      }
    } else {
      current += ch;
    }
  }
  if (current.length > 0) rows.push(current);

  // Better parser: line-by-line
  const lines = csvText.split('\n');
  const result = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const cells = [];
    let cell = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (q && line[i + 1] === '"') { cell += '"'; i++; }
        else { q = !q; }
      } else if (c === ',' && !q) {
        cells.push(cell.trim());
        cell = '';
      } else {
        cell += c;
      }
    }
    cells.push(cell.trim());
    result.push(cells);
  }
  return result;
}

async function fetchSheet(sheetName) {
  const url = getSheetCSVUrl(sheetName);
  if (!url) return null;
  try {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const text = await resp.text();
    return parseCSV(text);
  } catch (e) {
    console.warn(`Failed to fetch sheet "${sheetName}":`, e.message);
    return null;
  }
}

// ── Sheet → LD_DATA mappers ───────────────────────────────────
function filterBySection(rows, section) {
  return rows.filter(r => r[0] === section);
}

function num(val) {
  if (!val) return 0;
  const cleaned = String(val).replace(/[,%]/g, '');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

async function loadFromGoogleSheets() {
  const statusEl = document.getElementById('data-status');
  const statusText = document.getElementById('data-status-text');
  if (statusEl) statusEl.className = 'data-status loading';
  if (statusText) statusText.textContent = 'Loading from Google Sheets…';

  try {
    // Fetch all sheets in parallel
    const [orgKPIs, clusterData, indCerts, onixCerts, aiml, skill, udemy, inPerson, aiAdopt, cps] =
      await Promise.all([
        fetchSheet(DASHBOARD_CONFIG.SHEETS.orgKPIs),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.clusterData),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.industrialCerts),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.onixCerts),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.aimlBadges),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.skillBadges),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.udemy),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.inPerson),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.aiAdoption),
        fetchSheet(DASHBOARD_CONFIG.SHEETS.cpsTracker)
      ]);

    // Map Org View KPIs
    if (orgKPIs && orgKPIs.length > 1) {
      const icons = ['👥','🎓','🏅','📜','✅','📚','🤖','🏷️','🏫'];
      LD_DATA.orgView.kpis = orgKPIs.slice(1).map((r, i) => ({
        label: r[0] || '', value: r[1] || '0', icon: icons[i] || '📊'
      }));
    }

    // Map Cluster Data
    if (clusterData && clusterData.length > 1) {
      LD_DATA.orgView.clusterTable = clusterData.slice(1).map(r => ({
        cluster: r[0] || '',
        industryCerts: num(r[1]),
        onixCerts: num(r[2]),
        learningHours: num(r[3]),
        aimlBadges: num(r[4]),
        skillBadges: num(r[5]),
        inPerson: num(r[6])
      }));
    }

    // Map Industrial Certs
    if (indCerts && indCerts.length > 1) {
      const data = indCerts.slice(1);
      const types = filterBySection(data, 'Type');
      if (types.length > 0) {
        LD_DATA.industrialCerts.byType = types.map(r => ({ type: r[1], unique: num(r[2]), total: num(r[3]) }));
      }
      const clusters = filterBySection(data, 'Cluster');
      if (clusters.length > 0) {
        LD_DATA.industrialCerts.clusterContribution = clusters.map(r => ({ cluster: r[1], count: num(r[2]) }));
      }
      const cc = filterBySection(data, 'CostCentre');
      if (cc.length > 0) {
        LD_DATA.industrialCerts.costCentreTable = cc.map(r => ({ costCentre: r[1], certifications: num(r[2]), associates: num(r[3]) }));
      }
      const roles = filterBySection(data, 'Role');
      if (roles.length > 0) {
        LD_DATA.industrialCerts.roleWise = roles.map(r => ({ role: r[1], count: num(r[2]) }));
      }
      const t25 = filterBySection(data, 'Trend_2025');
      const t26 = filterBySection(data, 'Trend_2026');
      if (t25.length > 0) {
        LD_DATA.industrialCerts.trend.months = t25.map(r => r[1]);
        LD_DATA.industrialCerts.trend.fy2025 = t25.map(r => num(r[2]));
      }
      if (t26.length > 0) {
        LD_DATA.industrialCerts.trend.fy2026 = t26.map(r => num(r[2]));
      }
    }

    // Map Onix Certs
    if (onixCerts && onixCerts.length > 1) {
      const data = onixCerts.slice(1);
      const clusters = filterBySection(data, 'Cluster');
      if (clusters.length) LD_DATA.onixCerts.clusterContribution = clusters.map(r => ({ cluster: r[1], count: num(r[2]) }));
      const cc = filterBySection(data, 'CostCentre');
      if (cc.length) LD_DATA.onixCerts.costCentreTable = cc.map(r => ({ costCentre: r[1], certifications: num(r[2]), associates: num(r[3]) }));
      const t25 = filterBySection(data, 'Trend_2025');
      const t26 = filterBySection(data, 'Trend_2026');
      if (t25.length) { LD_DATA.onixCerts.trend.months = t25.map(r => r[1]); LD_DATA.onixCerts.trend.fy2025 = t25.map(r => num(r[2])); }
      if (t26.length) { LD_DATA.onixCerts.trend.fy2026 = t26.map(r => num(r[2])); }
      const kpis = filterBySection(data, 'KPI');
      if (kpis.length >= 2) { LD_DATA.onixCerts.kpis = [{ label: kpis[0][1], value: kpis[0][2] }, { label: kpis[1][1], value: kpis[1][2] }]; }
    }

    // Map AI-ML Badges
    if (aiml && aiml.length > 1) {
      const data = aiml.slice(1);
      const clusters = filterBySection(data, 'Cluster');
      if (clusters.length) LD_DATA.aimlBadges.clusterWise = clusters.map(r => ({ cluster: r[1], count: num(r[2]) }));
      const cc = filterBySection(data, 'CostCentre');
      if (cc.length) LD_DATA.aimlBadges.costCentreWise = cc.map(r => ({ costCentre: r[1], badges: num(r[2]) }));
      const top = filterBySection(data, 'TopBadge');
      if (top.length) LD_DATA.aimlBadges.topBadges = top.map(r => ({ badge: r[1], count: num(r[2]) }));
      const roles = filterBySection(data, 'Role');
      if (roles.length) LD_DATA.aimlBadges.roleWise = roles.map(r => ({ role: r[1], count: num(r[2]) }));
    }

    // Map Skill Badges
    if (skill && skill.length > 1) {
      const data = skill.slice(1);
      const clusters = filterBySection(data, 'Cluster');
      if (clusters.length) LD_DATA.skillBadges.clusterWise = clusters.map(r => ({ cluster: r[1], count: num(r[2]) }));
      const cc = filterBySection(data, 'CostCentre');
      if (cc.length) LD_DATA.skillBadges.costCentreWise = cc.map(r => ({ costCentre: r[1], badges: num(r[2]) }));
      const top = filterBySection(data, 'TopBadge');
      if (top.length) LD_DATA.skillBadges.topBadges = top.map(r => ({ badge: r[1], count: num(r[2]) }));
      const roles = filterBySection(data, 'Role');
      if (roles.length) LD_DATA.skillBadges.roleWise = roles.map(r => ({ role: r[1], count: num(r[2]) }));
    }

    // Map Udemy
    if (udemy && udemy.length > 1) {
      const data = udemy.slice(1);
      const courses = filterBySection(data, 'Course');
      if (courses.length) LD_DATA.udemy.topCourses = courses.map(r => ({ course: r[1], completions: num(r[2]), hours: num(r[3]) }));
      const cats = filterBySection(data, 'Category');
      if (cats.length) LD_DATA.udemy.categoryWise = cats.map(r => ({ category: r[1], courses: num(r[2]), hours: num(r[3]) }));
      const monthly = filterBySection(data, 'Monthly');
      if (monthly.length) {
        LD_DATA.udemy.monthlyProgress.months = monthly.map(r => r[1]);
        LD_DATA.udemy.monthlyProgress.completions = monthly.map(r => num(r[2]));
      }
    }

    // Map In-Person
    if (inPerson && inPerson.length > 1) {
      const data = inPerson.slice(1);
      const sessions = filterBySection(data, 'Session');
      if (sessions.length) LD_DATA.inPerson.sessions = sessions.map(r => ({ month: r[1], sessions: num(r[2]), attendees: num(r[3]), topic: r[4] || '' }));
      const trainings = filterBySection(data, 'Training');
      if (trainings.length) LD_DATA.inPerson.topTrainings = trainings.map(r => ({ training: r[1], attendees: num(r[2]), satisfaction: num(r[3]) }));
    }

    // Map AI Adoption
    if (aiAdopt && aiAdopt.length > 1) {
      const data = aiAdopt.slice(1);
      const tools = filterBySection(data, 'Tool');
      if (tools.length) LD_DATA.aiAdoption.toolsAdoption = tools.map(r => ({ tool: r[1], users: num(r[2]), adoptionPct: num(r[3]) }));
      const clusters = filterBySection(data, 'Cluster');
      if (clusters.length) LD_DATA.aiAdoption.clusterWise = clusters.map(r => ({ cluster: r[1], adoptionPct: num(r[2]), users: num(r[3]) }));
      const monthly = filterBySection(data, 'Monthly');
      if (monthly.length) {
        LD_DATA.aiAdoption.monthlyTrend.months = monthly.map(r => r[1]);
        LD_DATA.aiAdoption.monthlyTrend.users = monthly.map(r => num(r[2]));
      }
    }

    // Map CPS Tracker
    if (cps && cps.length > 1) {
      const data = cps.slice(1);
      const exams = filterBySection(data, 'Exam');
      if (exams.length) LD_DATA.cpsTracker.examTypes = exams.map(r => ({ exam: r[1], scheduled: num(r[2]), passed: num(r[3]), rate: r[4] || '0%' }));
      const monthly = filterBySection(data, 'Monthly');
      if (monthly.length) {
        LD_DATA.cpsTracker.monthlyPassRate.months = monthly.map(r => r[1]);
        LD_DATA.cpsTracker.monthlyPassRate.rates = monthly.map(r => num(r[2]));
      }
    }

    dataSource = 'sheets';
    lastRefresh = new Date();
    if (statusEl) statusEl.className = 'data-status';
    if (statusText) statusText.textContent = `Live · ${lastRefresh.toLocaleTimeString()}`;
    document.getElementById('data-source-label').textContent = '● Google Sheets (Live)';
    document.getElementById('data-source-label').style.color = '#1a9b6c';

    console.log('✅ Data loaded from Google Sheets');
    return true;

  } catch (e) {
    console.error('❌ Failed to load from Google Sheets:', e);
    if (statusEl) statusEl.className = 'data-status error';
    if (statusText) statusText.textContent = 'Sheet error – using local data';
    return false;
  }
}

// ── Admin Authentication ──────────────────────────────────────
function toggleAdminLogin() {
  if (isAdmin) {
    // Logout
    isAdmin = false;
    sessionStorage.removeItem('ld_admin');
    document.getElementById('app').classList.remove('is-admin');
    document.getElementById('admin-label').textContent = 'Admin';
    document.getElementById('btn-admin').classList.remove('active-admin');
    return;
  }
  // Show modal
  document.getElementById('admin-modal').classList.add('visible');
  document.getElementById('admin-password').focus();
}

function loginAdmin(password) {
  if (password === DASHBOARD_CONFIG.ADMIN_PASSWORD) {
    isAdmin = true;
    sessionStorage.setItem('ld_admin', '1');
    document.getElementById('app').classList.add('is-admin');
    document.getElementById('admin-label').textContent = 'Logout';
    document.getElementById('btn-admin').classList.add('active-admin');
    document.getElementById('admin-modal').classList.remove('visible');
    document.getElementById('admin-error').style.display = 'none';
    document.getElementById('admin-password').value = '';
    return true;
  }
  document.getElementById('admin-error').style.display = 'block';
  return false;
}

function openGoogleSheet() {
  const id = DASHBOARD_CONFIG.GOOGLE_SHEET_ID;
  if (id) {
    window.open(`https://docs.google.com/spreadsheets/d/${id}/edit`, '_blank');
  } else {
    alert('No Google Sheet ID configured. Click ⚙️ to set one.');
  }
}

function showConfigModal() {
  document.getElementById('config-modal').classList.add('visible');
  document.getElementById('sheet-id-input').value = DASHBOARD_CONFIG.GOOGLE_SHEET_ID || '';
  document.getElementById('sheet-id-input').focus();
}

function saveConfig() {
  const newId = document.getElementById('sheet-id-input').value.trim();
  if (newId) {
    DASHBOARD_CONFIG.GOOGLE_SHEET_ID = newId;
    localStorage.setItem('ld_sheet_id', newId);
    document.getElementById('config-modal').classList.remove('visible');
    refreshData();
  }
}

async function refreshData() {
  if (DASHBOARD_CONFIG.GOOGLE_SHEET_ID) {
    const ok = await loadFromGoogleSheets();
    if (ok) {
      // Re-build all initialized pages
      initialized.clear();
      navigateTo(currentPage || 'page-org');
    }
  } else {
    document.getElementById('data-status-text').textContent = 'No Sheet ID – using local data';
  }
}

// ── Init hooks ────────────────────────────────────────────────
let currentPage = 'page-org';

document.addEventListener('DOMContentLoaded', () => {
  // Admin modal events
  document.getElementById('admin-submit').addEventListener('click', () => {
    loginAdmin(document.getElementById('admin-password').value);
  });
  document.getElementById('admin-password').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loginAdmin(document.getElementById('admin-password').value);
  });
  document.getElementById('admin-cancel').addEventListener('click', () => {
    document.getElementById('admin-modal').classList.remove('visible');
    document.getElementById('admin-password').value = '';
    document.getElementById('admin-error').style.display = 'none';
  });

  // Config modal events
  document.getElementById('config-save').addEventListener('click', saveConfig);
  document.getElementById('config-cancel').addEventListener('click', () => {
    document.getElementById('config-modal').classList.remove('visible');
  });

  // Restore admin session
  if (sessionStorage.getItem('ld_admin') === '1') {
    isAdmin = true;
    document.getElementById('app').classList.add('is-admin');
    document.getElementById('admin-label').textContent = 'Logout';
    document.getElementById('btn-admin').classList.add('active-admin');
  }

  // Auto-load from Google Sheets
  if (DASHBOARD_CONFIG.GOOGLE_SHEET_ID) {
    loadFromGoogleSheets().then(ok => {
      if (ok) {
        populateOrgFiltersFromData();
        initialized.clear();
        navigateTo('page-org');
      }
    });
  }

  // Auto-refresh
  if (DASHBOARD_CONFIG.AUTO_REFRESH_MINUTES > 0) {
    setInterval(refreshData, DASHBOARD_CONFIG.AUTO_REFRESH_MINUTES * 60000);
  }
});

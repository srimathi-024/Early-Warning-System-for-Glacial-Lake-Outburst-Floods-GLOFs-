/* ===== GLACIOALERT – REPORTS CLIENT JS ===== */
document.addEventListener('DOMContentLoaded', () => {
  let reportsData = [];
  let lakesData = [];
  let alertsData = [];

  const typeFilter = document.getElementById('report-type-filter');
  const reportCardsDiv = document.getElementById('report-cards');

  const rTotal = document.getElementById('r-total');
  const rLakes = document.getElementById('r-lakes');
  const rAlerts = document.getElementById('r-alerts');
  const rResolved = document.getElementById('r-resolved');

  // Load Data
  async function loadData() {
    Loader.show();
    try {
      const [reports, lakes, alerts] = await Promise.all([
        API.get('/reports'),
        API.get('/lakes'),
        API.get('/alerts')
      ]);

      reportsData = reports;
      lakesData = lakes;
      alertsData = alerts;

      renderStats();
      renderReports();
    } catch (err) {
      console.error(err);
      Toast.error('Load Failed', 'Failed to retrieve GLOF reports.');
      if (reportCardsDiv) {
        reportCardsDiv.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:24px;color:var(--risk-critical)"><i class="fas fa-exclamation-triangle"></i> Error loading reports: ${err.message}</div>`;
      }
    } finally {
      Loader.hide();
    }
  }

  // Render Stats
  function renderStats() {
    if (rTotal) rTotal.textContent = reportsData.length;
    if (rLakes) rLakes.textContent = lakesData.length;
    if (rAlerts) rAlerts.textContent = alertsData.length;
    if (rResolved) rResolved.textContent = alertsData.filter(a => a.status === 'Resolved').length;
  }

  // Render Report Cards
  function renderReports() {
    if (!reportCardsDiv) return;

    const filterType = typeFilter?.value || '';

    const filtered = reportsData.filter(report => {
      if (filterType === '') return true;
      // Extract type from reportName or match directly if type is stored (defaulting to name matches)
      const rName = report.reportName.toLowerCase();
      if (filterType === 'Monthly') return rName.includes('monthly') || rName.includes('march') || rName.includes('april') || rName.includes('may');
      if (filterType === 'Incident') return rName.includes('incident') || rName.includes('outburst');
      if (filterType === 'Annual') return rName.includes('annual') || rName.includes('year');
      return true;
    });

    if (filtered.length === 0) {
      reportCardsDiv.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:32px;color:var(--text-muted)">No reports matching this category.</div>`;
      return;
    }

    reportCardsDiv.innerHTML = filtered.map(report => {
      let badgeClass = 'badge-online'; // monthly
      let typeLabel = 'Monthly';

      const normName = report.reportName.toLowerCase();
      if (normName.includes('incident') || normName.includes('flood') || normName.includes('outburst')) {
        badgeClass = 'badge-offline'; // critical / incident
        typeLabel = 'Incident';
      } else if (normName.includes('annual') || normName.includes('year')) {
        badgeClass = 'badge-degraded'; // annual
        typeLabel = 'Annual';
      }

      // Check if reference is object or string or if there is lakeName directly
      const lakeName = (report.lakeRef && report.lakeRef.lakeName) || report.lakeName || 'All Lakes';

      return `
        <div class="card" style="display:flex; flex-direction:column; min-height:180px;">
          <div class="flex-between mb-4">
            <span class="badge ${badgeClass}">${typeLabel}</span>
            <span style="font-size: 11px; color: var(--text-muted)"><i class="far fa-calendar-alt" style="margin-right:4px;"></i>${fmtDateOnly(report.generatedDate)}</span>
          </div>
          <h3 style="font-size: 16px; font-weight: 700; margin-bottom: 8px;">${report.reportName}</h3>
          <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px; flex:1;">${report.summary || 'GLOF warning summary indicators and risk values.'}</p>
          <div class="flex-between" style="border-top:1px solid var(--border); padding-top:12px; margin-top:auto;">
            <span style="font-size: 12px; color: var(--text-muted)"><i class="fas fa-water" style="margin-right:4px;"></i>Lake: <strong>${lakeName}</strong></span>
            <button class="btn btn-primary btn-sm download-btn" data-name="${report.reportName}">
              <i class="fas fa-download"></i> PDF
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Download handlers
    reportCardsDiv.querySelectorAll('.download-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.name;
        Toast.success('Download Initiated', `Downloading ${name} as PDF...`);
      });
    });
  }

  // Type change
  typeFilter?.addEventListener('change', () => {
    renderReports();
  });

  // Init
  loadData();
});

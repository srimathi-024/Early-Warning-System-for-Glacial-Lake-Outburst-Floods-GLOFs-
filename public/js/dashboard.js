// Dashboard JS
document.addEventListener('DOMContentLoaded', async () => {
  Loader.show();
  try {
    const [lakes, sensors, alerts] = await Promise.all([
      API.get('/lakes'),
      API.get('/sensors'),
      API.get('/alerts')
    ]);

    renderStats(lakes, sensors, alerts);
    renderLakeCards(lakes);
    renderCharts(lakes);
    renderAlertSummary(alerts.slice(0, 3));

    const activeCount = alerts.filter(a => a.status === 'Active').length;
    const badge = document.getElementById('alert-count');
    if (badge) badge.textContent = activeCount;
  } catch (err) {
    Toast.error('Load Error', err.message);
  } finally {
    Loader.hide();
  }
});

function renderStats(lakes, sensors, alerts) {
  document.getElementById('stat-lakes').textContent = lakes.length;
  const activeAlerts = alerts.filter(a => a.status === 'Active').length;
  document.getElementById('stat-alerts').textContent = activeAlerts;
  document.getElementById('stat-alerts-change').innerHTML = `<i class="fas fa-circle"></i> ${activeAlerts} requiring attention`;
  const onlineSensors = sensors.filter(s => s.status === 'Online').length;
  document.getElementById('stat-sensors').textContent = onlineSensors;
  document.getElementById('stat-sensors-change').innerHTML = `<i class="fas fa-arrow-up"></i> ${onlineSensors}/${sensors.length} operational`;
  const criticalLakes = lakes.filter(l => l.riskLevel === 'Critical').length;
  document.getElementById('stat-critical').textContent = criticalLakes;
  document.getElementById('stat-critical-change').innerHTML = `<i class="fas fa-exclamation"></i> Immediate monitoring needed`;
}

function renderLakeCards(lakes) {
  const container = document.getElementById('lake-cards');
  if (!lakes.length) { container.innerHTML = '<div class="empty-state"><i class="fas fa-water"></i><p>No lakes found</p></div>'; return; }
  container.innerHTML = lakes.map(lake => `
    <div class="card lake-card animate-in">
      <div class="lake-card-header">
        <div>
          <div class="lake-card-name"><i class="fas fa-map-marker-alt" style="color:var(--primary);font-size:13px;margin-right:5px;"></i>${lake.lakeName}</div>
          <div class="lake-card-location">${lake.location}</div>
        </div>
        ${riskBadge(lake.riskLevel)}
      </div>
      <div class="progress-wrap">
        <div class="progress-label"><span>Water Level</span><span>${lake.waterLevel}%</span></div>
        <div class="progress-bar"><div class="progress-fill ${waterFillClass(lake.waterLevel)}" style="width:${lake.waterLevel}%"></div></div>
      </div>
      <div class="lake-card-metrics">
        <div class="lake-metric">
          <div class="lake-metric-label"><i class="fas fa-thermometer-half"></i> Temperature</div>
          <div class="lake-metric-value">${lake.temperature}<span class="unit"> °C</span></div>
        </div>
        <div class="lake-metric">
          <div class="lake-metric-label"><i class="fas fa-cloud-rain"></i> Rainfall</div>
          <div class="lake-metric-value">${lake.rainfall}<span class="unit"> mm</span></div>
        </div>
      </div>
      <div class="text-muted mt-4" style="font-size:11px;"><i class="fas fa-clock"></i> Updated: ${fmtDate(lake.lastUpdated)}</div>
    </div>
  `).join('');
}

function renderCharts(lakes) {
  const labels = lakes.map(l => l.lakeName.split(' ')[0]);
  const waterLevels = lakes.map(l => l.waterLevel);
  const rainfall = lakes.map(l => l.rainfall);

  // Water level line chart
  const wlCtx = document.getElementById('waterLevelChart').getContext('2d');
  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = () => isDark() ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const textColor = () => isDark() ? '#94a3b8' : '#64748b';

  new Chart(wlCtx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Water Level (%)',
        data: waterLevels,
        borderColor: '#1a56db',
        backgroundColor: 'rgba(26,86,219,0.1)',
        borderWidth: 2.5,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#1a56db',
        pointRadius: 5,
        pointHoverRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y}%` } } },
      scales: {
        x: { grid: { color: gridColor() }, ticks: { color: textColor(), font: { size: 11 } } },
        y: { min: 0, max: 100, grid: { color: gridColor() }, ticks: { color: textColor(), callback: v => v + '%' } }
      }
    }
  });

  // Risk doughnut chart
  const riskCounts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
  lakes.forEach(l => { if (riskCounts[l.riskLevel] !== undefined) riskCounts[l.riskLevel]++; });
  const riskCtx = document.getElementById('riskChart').getContext('2d');
  new Chart(riskCtx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(riskCounts),
      datasets: [{ data: Object.values(riskCounts), backgroundColor: ['#22c55e','#f59e0b','#f97316','#ef4444'], borderWidth: 0, hoverOffset: 8 }]
    },
    options: {
      responsive: true,
      cutout: '70%',
      plugins: { legend: { position: 'bottom', labels: { color: textColor(), font: { size: 11 }, padding: 12, usePointStyle: true } } }
    }
  });

  // Rainfall bar chart
  const rfCtx = document.getElementById('rainfallChart').getContext('2d');
  new Chart(rfCtx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Rainfall (mm)',
        data: rainfall,
        backgroundColor: ['rgba(14,165,233,0.7)','rgba(26,86,219,0.7)','rgba(14,165,233,0.7)','rgba(26,86,219,0.7)','rgba(14,165,233,0.7)','rgba(26,86,219,0.7)'],
        borderRadius: 6, borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: textColor(), font: { size: 11 } } },
        y: { grid: { color: gridColor() }, ticks: { color: textColor() } }
      }
    }
  });
}

function renderAlertSummary(alerts) {
  const container = document.getElementById('alert-summary');
  if (!alerts.length) { container.innerHTML = '<div class="empty-state"><i class="fas fa-check-circle"></i><p>No recent alerts</p></div>'; return; }
  container.innerHTML = alerts.map(a => `
    <div class="alert-card ${a.severity.toLowerCase()}">
      <div class="alert-card-header">
        <div>
          <div class="alert-card-title"><i class="fas fa-exclamation-circle" style="margin-right:6px;"></i>${a.title}</div>
          <p style="font-size:13px;color:var(--text-muted);margin-top:4px;">${a.message.substring(0,120)}…</p>
        </div>
        ${severityBadge(a.severity)}
      </div>
      <div class="alert-card-meta"><i class="fas fa-clock"></i> ${fmtDate(a.date)} &nbsp;|&nbsp; ${statusBadge(a.status)}</div>
    </div>
  `).join('');
}

/* ===== GLACIOALERT – ALERTS CLIENT JS ===== */
document.addEventListener('DOMContentLoaded', () => {
  let alertsData = [];

  const severityFilter = document.getElementById('severity-filter');
  const activeAlertsDiv = document.getElementById('active-alerts');
  const alertHistoryTbody = document.getElementById('alert-history');

  const aCritical = document.getElementById('a-critical');
  const aHigh = document.getElementById('a-high');
  const aMedium = document.getElementById('a-medium');
  const aResolved = document.getElementById('a-resolved');

  const isAdmin = localStorage.getItem('ga_role') === 'admin';

  // Load Alerts
  async function loadAlerts() {
    Loader.show();
    try {
      const data = await API.get('/alerts');
      alertsData = data;
      renderStats();
      renderAlerts();
    } catch (err) {
      console.error(err);
      Toast.error('Load Failed', 'Failed to retrieve active alerts.');
      if (activeAlertsDiv) {
        activeAlertsDiv.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Error serving alerts: ${err.message}</p></div>`;
      }
    } finally {
      Loader.hide();
    }
  }

  // Populate Stats counters
  function renderStats() {
    if (aCritical) aCritical.textContent = alertsData.filter(a => a.severity === 'Critical' && a.status !== 'Resolved').length;
    if (aHigh) aHigh.textContent = alertsData.filter(a => a.severity === 'High' && a.status !== 'Resolved').length;
    if (aMedium) aMedium.textContent = alertsData.filter(a => a.severity === 'Medium' && a.status !== 'Resolved').length;
    if (aResolved) aResolved.textContent = alertsData.filter(a => a.status === 'Resolved').length;
  }

  // Render lists
  function renderAlerts() {
    if (!activeAlertsDiv || !alertHistoryTbody) return;

    const severity = severityFilter?.value || '';

    // Active alerts (Active, Acknowledged)
    const activeList = alertsData.filter(alert => {
      const matchStatus = alert.status !== 'Resolved';
      const matchSeverity = severity === '' || alert.severity === severity;
      return matchStatus && matchSeverity;
    });

    // History (Resolved)
    const historyList = alertsData.filter(alert => {
      const matchStatus = alert.status === 'Resolved';
      const matchSeverity = severity === '' || alert.severity === severity;
      return matchStatus && matchSeverity;
    });

    // Render Active
    if (activeList.length === 0) {
      activeAlertsDiv.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-check-circle" style="color:var(--risk-low);opacity:0.8;"></i>
          <p>No active alerts detected. All systems normal.</p>
        </div>
      `;
    } else {
      activeAlertsDiv.innerHTML = activeList.map(alert => {
        return `
          <div class="alert-card ${alert.severity.toLowerCase()}">
            <div class="alert-card-header">
              <span class="alert-card-title">${alert.title}</span>
              ${severityBadge(alert.severity)}
            </div>
            <p style="font-size:13px; color:var(--text-secondary); margin: 8px 0;">${alert.message}</p>
            <div class="alert-card-meta">
              <i class="fas fa-water"></i> Lake: <strong>${alert.lakeName}</strong> | 
              <i class="far fa-clock" style="margin-left: 8px;"></i> ${fmtDate(alert.date)}
            </div>
            ${isAdmin ? `
              <div class="alert-card-actions">
                <button class="btn btn-success btn-sm resolve-btn" data-id="${alert._id}">
                  <i class="fas fa-check-circle"></i> Resolve Alert
                </button>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      // Attach resolve events
      activeAlertsDiv.querySelectorAll('.resolve-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.id;
          const confirm = await confirmDialog('Are you sure you want to mark this critical warning alert as resolved?');
          if (!confirm) return;

          Loader.show();
          try {
            await API.put(`/alerts/${id}`, { status: 'Resolved' });
            Toast.success('Alert Resolved', 'The warning system has logged the resolution.');
            loadAlerts(); // Reload cards
          } catch (err) {
            console.error(err);
            Toast.error('Operation Failed', err.message);
          } finally {
            Loader.hide();
          }
        });
      });
    }

    // Render History
    if (historyList.length === 0) {
      alertHistoryTbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:16px;">No alert history matches filters.</td></tr>`;
    } else {
      alertHistoryTbody.innerHTML = historyList.map(alert => {
        return `
          <tr>
            <td><strong>${alert.title}</strong></td>
            <td>${severityBadge(alert.severity)}</td>
            <td>${statusBadge(alert.status)}</td>
            <td>${fmtDate(alert.resolvedAt || alert.date)}</td>
          </tr>
        `;
      }).join('');
    }
  }

  // Filter listener
  severityFilter?.addEventListener('change', () => {
    renderAlerts();
  });

  // Init
  loadAlerts();
});

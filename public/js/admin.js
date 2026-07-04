/* ===== GLACIOALERT – ADMIN PANEL JS ===== */
document.addEventListener('DOMContentLoaded', () => {

  // Guard: admin only
  if (!requireAdmin()) return;

  // ── Tab Switching ──────────────────────
  const tabs = document.querySelectorAll('.admin-tab');
  const panels = document.querySelectorAll('.tab-panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.style.display = 'none');
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).style.display = 'block';
    });
  });

  // ── Load All Data ──────────────────────
  loadSummary();
  loadLakes();
  loadSensors();
  loadAlerts();
  loadReports();

  // ══════════════════════════════════════════
  //   SUMMARY CARDS
  // ══════════════════════════════════════════
  async function loadSummary() {
    try {
      const [lakes, sensors, alerts, reports] = await Promise.all([
        API.get('/lakes'), API.get('/sensors'), API.get('/alerts'), API.get('/reports')
      ]);
      document.getElementById('as-lakes').textContent = lakes.length;
      document.getElementById('as-sensors').textContent = sensors.length;
      document.getElementById('as-alerts').textContent = alerts.length;
      document.getElementById('as-reports').textContent = reports.length;
    } catch (err) {
      console.error('Summary load error:', err);
    }
  }

  // ══════════════════════════════════════════
  //   LAKES CRUD
  // ══════════════════════════════════════════
  const lakeForm = document.getElementById('lake-form');
  const lakeSubmitBtn = document.getElementById('lake-submit-btn');
  const lakeCancelBtn = document.getElementById('lake-cancel-btn');

  async function loadLakes() {
    const tbody = document.getElementById('lake-table-body');
    try {
      const lakes = await API.get('/lakes');
      if (!lakes.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted)">No lakes found.</td></tr>';
        return;
      }
      tbody.innerHTML = lakes.map(l => `
        <tr>
          <td><strong>${l.lakeName}</strong></td>
          <td>${l.location}</td>
          <td>
            <div class="progress-bar" style="width:80px;display:inline-block;vertical-align:middle;margin-right:8px;">
              <div class="progress-fill ${waterFillClass(l.waterLevel)}" style="width:${l.waterLevel}%"></div>
            </div>
            ${l.waterLevel}%
          </td>
          <td>${riskBadge(l.riskLevel)}</td>
          <td>${statusBadge(l.status)}</td>
          <td class="action-cell">
            <button class="btn btn-sm btn-secondary edit-lake-btn" data-id="${l._id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-sm btn-danger delete-lake-btn" data-id="${l._id}"><i class="fas fa-trash"></i></button>
          </td>
        </tr>
      `).join('');

      // Edit
      tbody.querySelectorAll('.edit-lake-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const lake = lakes.find(l => l._id === btn.dataset.id);
          if (!lake) return;
          document.getElementById('lake-id').value = lake._id;
          document.getElementById('l-name').value = lake.lakeName;
          document.getElementById('l-location').value = lake.location;
          document.getElementById('l-water').value = lake.waterLevel;
          document.getElementById('l-temp').value = lake.temperature;
          document.getElementById('l-rain').value = lake.rainfall;
          document.getElementById('l-risk').value = lake.riskLevel;
          document.getElementById('l-status').value = lake.status;
          document.getElementById('l-area').value = lake.area || '';
          lakeSubmitBtn.innerHTML = '<i class="fas fa-save"></i> Update Lake';
          lakeCancelBtn.style.display = '';
          lakeForm.scrollIntoView({ behavior: 'smooth' });
        });
      });

      // Delete
      tbody.querySelectorAll('.delete-lake-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const lake = lakes.find(l => l._id === btn.dataset.id);
          const ok = await confirmDialog(`Delete "${lake?.lakeName}"? This cannot be undone.`);
          if (!ok) return;
          Loader.show();
          try {
            await API.delete(`/lakes/${btn.dataset.id}`);
            Toast.success('Deleted', 'Lake record removed.');
            loadLakes(); loadSummary();
          } catch (err) {
            Toast.error('Delete Failed', err.message);
          } finally {
            Loader.hide();
          }
        });
      });
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--risk-critical)">${err.message}</td></tr>`;
    }
  }

  lakeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('lake-id').value;
    const body = {
      lakeName: document.getElementById('l-name').value.trim(),
      location: document.getElementById('l-location').value.trim(),
      waterLevel: parseFloat(document.getElementById('l-water').value),
      temperature: parseFloat(document.getElementById('l-temp').value),
      rainfall: parseFloat(document.getElementById('l-rain').value),
      riskLevel: document.getElementById('l-risk').value,
      status: document.getElementById('l-status').value,
      area: parseFloat(document.getElementById('l-area').value) || 0
    };
    Loader.show();
    try {
      if (id) {
        await API.put(`/lakes/${id}`, body);
        Toast.success('Updated', 'Lake updated successfully.');
      } else {
        await API.post('/lakes', body);
        Toast.success('Created', 'New lake added.');
      }
      resetLakeForm();
      loadLakes(); loadSummary();
    } catch (err) {
      Toast.error('Save Failed', err.message);
    } finally {
      Loader.hide();
    }
  });

  const resetLakeForm = () => {
    lakeForm.reset();
    document.getElementById('lake-id').value = '';
    lakeSubmitBtn.innerHTML = '<i class="fas fa-save"></i> Save Lake';
    lakeCancelBtn.style.display = 'none';
  };
  lakeCancelBtn.addEventListener('click', resetLakeForm);

  // ══════════════════════════════════════════
  //   SENSORS CRUD
  // ══════════════════════════════════════════
  const sensorForm = document.getElementById('sensor-form');
  const sensorSubmitBtn = document.getElementById('sensor-submit-btn');
  const sensorCancelBtn = document.getElementById('sensor-cancel-btn');

  async function loadSensors() {
    const tbody = document.getElementById('sensor-table-body');
    try {
      const sensors = await API.get('/sensors');
      if (!sensors.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text-muted)">No sensors found.</td></tr>';
        return;
      }
      tbody.innerHTML = sensors.map(s => `
        <tr>
          <td><strong>${s.sensorId}</strong></td>
          <td>${s.lakeName}</td>
          <td>${s.type}</td>
          <td>
            <div class="progress-bar" style="width:60px;display:inline-block;vertical-align:middle;margin-right:6px;">
              <div class="progress-fill ${s.battery < 20 ? 'fill-critical' : s.battery < 50 ? 'fill-medium' : 'fill-low'}" style="width:${s.battery}%"></div>
            </div>
            ${s.battery}%
          </td>
          <td>${statusBadge(s.status)}</td>
          <td>${s.lastReading}</td>
          <td class="action-cell">
            <button class="btn btn-sm btn-secondary edit-sensor-btn" data-id="${s._id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-sm btn-danger delete-sensor-btn" data-id="${s._id}"><i class="fas fa-trash"></i></button>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.edit-sensor-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = sensors.find(x => x._id === btn.dataset.id);
          if (!s) return;
          document.getElementById('sensor-id').value = s._id;
          document.getElementById('s-id').value = s.sensorId;
          document.getElementById('s-lake').value = s.lakeName;
          document.getElementById('s-type').value = s.type;
          document.getElementById('s-battery').value = s.battery;
          document.getElementById('s-status').value = s.status;
          document.getElementById('s-reading').value = s.lastReading;
          document.getElementById('s-location').value = s.location || '';
          sensorSubmitBtn.innerHTML = '<i class="fas fa-save"></i> Update Sensor';
          sensorCancelBtn.style.display = '';
          sensorForm.scrollIntoView({ behavior: 'smooth' });
        });
      });

      tbody.querySelectorAll('.delete-sensor-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const s = sensors.find(x => x._id === btn.dataset.id);
          const ok = await confirmDialog(`Delete sensor "${s?.sensorId}"?`);
          if (!ok) return;
          Loader.show();
          try {
            await API.delete(`/sensors/${btn.dataset.id}`);
            Toast.success('Deleted', 'Sensor removed.');
            loadSensors(); loadSummary();
          } catch (err) {
            Toast.error('Delete Failed', err.message);
          } finally {
            Loader.hide();
          }
        });
      });
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" style="color:var(--risk-critical)">${err.message}</td></tr>`;
    }
  }

  sensorForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('sensor-id').value;
    const body = {
      sensorId: document.getElementById('s-id').value.trim(),
      lakeName: document.getElementById('s-lake').value.trim(),
      type: document.getElementById('s-type').value,
      battery: parseInt(document.getElementById('s-battery').value) || 100,
      status: document.getElementById('s-status').value,
      lastReading: parseFloat(document.getElementById('s-reading').value) || 0,
      location: document.getElementById('s-location').value.trim()
    };
    Loader.show();
    try {
      if (id) {
        await API.put(`/sensors/${id}`, body);
        Toast.success('Updated', 'Sensor updated.');
      } else {
        await API.post('/sensors', body);
        Toast.success('Created', 'Sensor added.');
      }
      resetSensorForm();
      loadSensors(); loadSummary();
    } catch (err) {
      Toast.error('Save Failed', err.message);
    } finally {
      Loader.hide();
    }
  });

  const resetSensorForm = () => {
    sensorForm.reset();
    document.getElementById('sensor-id').value = '';
    sensorSubmitBtn.innerHTML = '<i class="fas fa-save"></i> Save Sensor';
    sensorCancelBtn.style.display = 'none';
  };
  sensorCancelBtn.addEventListener('click', resetSensorForm);

  // ══════════════════════════════════════════
  //   ALERTS CRUD
  // ══════════════════════════════════════════
  const alertForm = document.getElementById('alert-form');
  const alertSubmitBtn = document.getElementById('alert-submit-btn');
  const alertCancelBtn = document.getElementById('alert-cancel-btn');

  async function loadAlerts() {
    const tbody = document.getElementById('alert-table-body');
    try {
      const alerts = await API.get('/alerts');
      if (!alerts.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted)">No alerts found.</td></tr>';
        return;
      }
      tbody.innerHTML = alerts.map(a => `
        <tr>
          <td style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><strong title="${a.title}">${a.title}</strong></td>
          <td>${a.lakeName || '—'}</td>
          <td>${severityBadge(a.severity)}</td>
          <td>${statusBadge(a.status)}</td>
          <td>${fmtDateOnly(a.date)}</td>
          <td class="action-cell">
            <button class="btn btn-sm btn-secondary edit-alert-btn" data-id="${a._id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-sm btn-danger delete-alert-btn" data-id="${a._id}"><i class="fas fa-trash"></i></button>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.edit-alert-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const a = alerts.find(x => x._id === btn.dataset.id);
          if (!a) return;
          document.getElementById('alert-id').value = a._id;
          document.getElementById('al-title').value = a.title;
          document.getElementById('al-lake').value = a.lakeName || '';
          document.getElementById('al-severity').value = a.severity;
          document.getElementById('al-status').value = a.status;
          document.getElementById('al-message').value = a.message;
          alertSubmitBtn.innerHTML = '<i class="fas fa-save"></i> Update Alert';
          alertCancelBtn.style.display = '';
          alertForm.scrollIntoView({ behavior: 'smooth' });
        });
      });

      tbody.querySelectorAll('.delete-alert-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const a = alerts.find(x => x._id === btn.dataset.id);
          const ok = await confirmDialog(`Delete alert "${a?.title}"?`);
          if (!ok) return;
          Loader.show();
          try {
            await API.delete(`/alerts/${btn.dataset.id}`);
            Toast.success('Deleted', 'Alert removed.');
            loadAlerts(); loadSummary();
          } catch (err) {
            Toast.error('Delete Failed', err.message);
          } finally {
            Loader.hide();
          }
        });
      });
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--risk-critical)">${err.message}</td></tr>`;
    }
  }

  alertForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('alert-id').value;
    const body = {
      title: document.getElementById('al-title').value.trim(),
      lakeName: document.getElementById('al-lake').value.trim(),
      severity: document.getElementById('al-severity').value,
      status: document.getElementById('al-status').value,
      message: document.getElementById('al-message').value.trim()
    };
    if (body.status === 'Resolved') body.resolvedAt = new Date().toISOString();
    Loader.show();
    try {
      if (id) {
        await API.put(`/alerts/${id}`, body);
        Toast.success('Updated', 'Alert updated.');
      } else {
        await API.post('/alerts', body);
        Toast.success('Created', 'Alert raised.');
      }
      resetAlertForm();
      loadAlerts(); loadSummary();
    } catch (err) {
      Toast.error('Save Failed', err.message);
    } finally {
      Loader.hide();
    }
  });

  const resetAlertForm = () => {
    alertForm.reset();
    document.getElementById('alert-id').value = '';
    alertSubmitBtn.innerHTML = '<i class="fas fa-save"></i> Save Alert';
    alertCancelBtn.style.display = 'none';
  };
  alertCancelBtn.addEventListener('click', resetAlertForm);

  // ══════════════════════════════════════════
  //   REPORTS CRUD
  // ══════════════════════════════════════════
  const reportForm = document.getElementById('report-form');
  const reportSubmitBtn = document.getElementById('report-submit-btn');
  const reportCancelBtn = document.getElementById('report-cancel-btn');

  async function loadReports() {
    const tbody = document.getElementById('report-table-body');
    try {
      const reports = await API.get('/reports');
      if (!reports.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted)">No reports found.</td></tr>';
        return;
      }
      tbody.innerHTML = reports.map(r => `
        <tr>
          <td style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${r.reportName}"><strong>${r.reportName}</strong></td>
          <td>${r.reportType || 'Monthly'}</td>
          <td>${r.period || '—'}</td>
          <td>${statusBadge(r.status)}</td>
          <td>${fmtDateOnly(r.generatedDate)}</td>
          <td class="action-cell">
            <button class="btn btn-sm btn-secondary edit-report-btn" data-id="${r._id}"><i class="fas fa-edit"></i></button>
            <button class="btn btn-sm btn-danger delete-report-btn" data-id="${r._id}"><i class="fas fa-trash"></i></button>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.edit-report-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const r = reports.find(x => x._id === btn.dataset.id);
          if (!r) return;
          document.getElementById('report-id').value = r._id;
          document.getElementById('r-name').value = r.reportName;
          document.getElementById('r-type').value = r.reportType || 'Monthly';
          document.getElementById('r-period').value = r.period || '';
          document.getElementById('r-status').value = r.status;
          document.getElementById('r-lakes').value = r.lakesMonitored || 0;
          document.getElementById('r-alerts').value = r.alertsRaised || 0;
          document.getElementById('r-summary').value = r.summary;
          reportSubmitBtn.innerHTML = '<i class="fas fa-save"></i> Update Report';
          reportCancelBtn.style.display = '';
          reportForm.scrollIntoView({ behavior: 'smooth' });
        });
      });

      tbody.querySelectorAll('.delete-report-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const r = reports.find(x => x._id === btn.dataset.id);
          const ok = await confirmDialog(`Delete report "${r?.reportName}"?`);
          if (!ok) return;
          Loader.show();
          try {
            await API.delete(`/reports/${btn.dataset.id}`);
            Toast.success('Deleted', 'Report removed.');
            loadReports(); loadSummary();
          } catch (err) {
            Toast.error('Delete Failed', err.message);
          } finally {
            Loader.hide();
          }
        });
      });
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--risk-critical)">${err.message}</td></tr>`;
    }
  }

  reportForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('report-id').value;
    const body = {
      reportName: document.getElementById('r-name').value.trim(),
      reportType: document.getElementById('r-type').value,
      period: document.getElementById('r-period').value.trim(),
      status: document.getElementById('r-status').value,
      lakesMonitored: parseInt(document.getElementById('r-lakes').value) || 0,
      alertsRaised: parseInt(document.getElementById('r-alerts').value) || 0,
      summary: document.getElementById('r-summary').value.trim(),
      generatedBy: localStorage.getItem('ga_user') || 'Admin User'
    };
    Loader.show();
    try {
      if (id) {
        await API.put(`/reports/${id}`, body);
        Toast.success('Updated', 'Report updated.');
      } else {
        await API.post('/reports', body);
        Toast.success('Created', 'Report generated.');
      }
      resetReportForm();
      loadReports(); loadSummary();
    } catch (err) {
      Toast.error('Save Failed', err.message);
    } finally {
      Loader.hide();
    }
  });

  const resetReportForm = () => {
    reportForm.reset();
    document.getElementById('report-id').value = '';
    reportSubmitBtn.innerHTML = '<i class="fas fa-save"></i> Save Report';
    reportCancelBtn.style.display = 'none';
  };
  reportCancelBtn.addEventListener('click', resetReportForm);
});

/* ===== GLACIOALERT – MONITORING CLIENT JS ===== */
document.addEventListener('DOMContentLoaded', () => {
  let lakesData = [];
  let sensorsData = [];
  
  // Pagination
  let currentPage = 1;
  const itemsPerPage = 5;

  const searchInput = document.getElementById('search-input');
  const riskFilter = document.getElementById('risk-filter');
  const statusFilter = document.getElementById('status-filter');
  const lakeTbody = document.getElementById('lake-tbody');
  const pagDiv = document.getElementById('pagination');
  const sensorCardsDiv = document.getElementById('sensor-cards');

  const mTotal = document.getElementById('m-total');
  const mActive = document.getElementById('m-active');
  const mHigh = document.getElementById('m-high');
  const mSensorsOnline = document.getElementById('m-sensors-online');

  // Load Data
  async function loadData() {
    Loader.show();
    try {
      // Fetch Lakes and Sensors concurrently
      const [lakes, sensors] = await Promise.all([
        API.get('/lakes'),
        API.get('/sensors')
      ]);

      lakesData = lakes;
      sensorsData = sensors;

      renderStats();
      renderTable();
      renderSensors();
    } catch (err) {
      console.error(err);
      Toast.error('Load Failed', 'Failed to retrieve lake monitoring data.');
      lakeTbody.innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--risk-critical);padding:24px"><i class="fas fa-exclamation-triangle"></i> Error loading data: ${err.message}</td></tr>`;
    } finally {
      Loader.hide();
    }
  }

  // Render Stats Top Bar
  function renderStats() {
    if (mTotal) mTotal.textContent = lakesData.length;
    if (mActive) mActive.textContent = lakesData.filter(l => l.status === 'Active').length;
    
    const highRiskCount = lakesData.filter(l => l.riskLevel === 'High' || l.riskLevel === 'Critical').length;
    if (mHigh) mHigh.textContent = highRiskCount;
    
    if (mSensorsOnline) {
      mSensorsOnline.textContent = sensorsData.filter(s => s.status === 'Online').length;
    }
  }

  // Render Lakes Table
  function renderTable() {
    if (!lakeTbody) return;

    // Filter
    const query = searchInput?.value.trim().toLowerCase() || '';
    const risk = riskFilter?.value || '';
    const status = statusFilter?.value || '';

    const filtered = lakesData.filter(lake => {
      const matchSearch = lake.lakeName.toLowerCase().includes(query) || 
                          lake.location.toLowerCase().includes(query);
      const matchRisk = risk === '' || lake.riskLevel === risk;
      const matchStatus = status === '' || lake.status === status;
      return matchSearch && matchRisk && matchStatus;
    });

    // Pagination slice
    const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * itemsPerPage;
    const paginated = filtered.slice(startIdx, startIdx + itemsPerPage);

    if (paginated.length === 0) {
      lakeTbody.innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:24px">No lakes found matching parameters.</td></tr>`;
      renderPagination(0);
      return;
    }

    lakeTbody.innerHTML = paginated.map((lake, index) => {
      // Find associated sensor status
      const associatedSensor = sensorsData.find(s => s.lakeName === lake.lakeName || (s.lakeRef && s.lakeRef === lake._id));
      const sensorStatus = associatedSensor ? associatedSensor.status : 'Offline';

      const rowNum = startIdx + index + 1;

      return `
        <tr>
          <td>${rowNum}</td>
          <td><strong>${lake.lakeName}</strong></td>
          <td>${lake.location}</td>
          <td>
            <div class="progress-wrap">
              <div class="progress-label"><span>${lake.waterLevel}%</span></div>
              <div class="progress-bar">
                <div class="progress-fill ${waterFillClass(lake.waterLevel)}" style="width: ${lake.waterLevel}%"></div>
              </div>
            </div>
          </td>
          <td>${lake.temperature !== undefined ? lake.temperature + ' °C' : 'N/A'}</td>
          <td>${lake.rainfall !== undefined ? lake.rainfall + ' mm' : 'N/A'}</td>
          <td>${riskBadge(lake.riskLevel)}</td>
          <td>${statusBadge(sensorStatus)}</td>
          <td>${fmtDate(lake.lastUpdated || lake.createdAt)}</td>
        </tr>
      `;
    }).join('');

    renderPagination(totalPages);
  }

  // Render Table Pagination Controls
  function renderPagination(totalPages) {
    if (!pagDiv) return;
    if (totalPages <= 1) {
      pagDiv.innerHTML = '';
      return;
    }

    let html = '';
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    pagDiv.innerHTML = html;

    // Attach listeners
    pagDiv.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentPage = parseInt(btn.dataset.page);
        renderTable();
      });
    });
  }

  // Render Sensor Health Cards
  function renderSensors() {
    if (!sensorCardsDiv) return;

    if (sensorsData.length === 0) {
      sensorCardsDiv.innerHTML = `<div class="card text-muted" style="grid-column:1/-1;text-align:center;padding:24px">No sensors deployed.</div>`;
      return;
    }

    sensorCardsDiv.innerHTML = sensorsData.map(sensor => {
      const isOnline = sensor.status === 'Online';
      const statusClass = sensor.status === 'Online' ? 'online' : (sensor.status === 'Offline' ? 'offline' : 'degraded');
      
      let unit = 'm';
      if (sensor.type === 'Temperature') unit = '°C';
      else if (sensor.type === 'Rainfall') unit = 'mm';

      return `
        <div class="card">
          <div class="flex-between mb-4">
            <span style="font-weight:700; font-size:14px;"><i class="fas fa-satellite-dish" style="margin-right:6px; color:var(--primary)"></i>${sensor.sensorId}</span>
            <span class="sensor-dot ${statusClass}" title="${sensor.status}"></span>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">Lake: <strong>${sensor.lakeName}</strong></div>
          <div style="font-size:22px;font-weight:800;margin-top:2px;">
            ${sensor.lastReading !== undefined ? sensor.lastReading : '—'}
            <span style="font-size:13px;color:var(--text-muted);font-weight:400;">${unit}</span>
          </div>
          <div class="flex-between mt-4" style="border-top: 1px solid var(--border); padding-top: 10px; margin-top:12px;">
            <span style="font-size:11px;color:var(--text-muted); font-weight:500;">
              <i class="fas fa-battery-three-quarters" style="margin-right:4px;"></i>${sensor.battery}%
            </span>
            ${statusBadge(sensor.status)}
          </div>
        </div>
      `;
    }).join('');
  }

  // Filter Event Listeners
  searchInput?.addEventListener('input', () => {
    currentPage = 1;
    renderTable();
  });

  riskFilter?.addEventListener('change', () => {
    currentPage = 1;
    renderTable();
  });

  statusFilter?.addEventListener('change', () => {
    currentPage = 1;
    renderTable();
  });

  // Init
  loadData();
});

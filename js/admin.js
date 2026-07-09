(() => {
  const DAY_LABELS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

  function showAlert(message, type = 'error', target = 'admin-alert') {
    const el = document.getElementById(target);
    if (!el) return;
    el.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => { el.innerHTML = ''; }, 5000);
  }

  function badgeClass(status) {
    return `badge badge-${status}`;
  }

  function renderAppointmentRow(a, showActions = true) {
    const client = a.client;
    const actions = showActions
      ? `
        <select class="status-select" data-id="${a.id}" style="font-size:0.8rem;padding:0.3rem;">
          <option value="pending" ${a.status === 'pending' ? 'selected' : ''}>En attente</option>
          <option value="confirmed" ${a.status === 'confirmed' ? 'selected' : ''}>Confirmé</option>
          <option value="completed" ${a.status === 'completed' ? 'selected' : ''}>Terminé</option>
          <option value="cancelled" ${a.status === 'cancelled' ? 'selected' : ''}>Annulé</option>
        </select>
        <button type="button" class="btn btn-danger btn-sm delete-btn" data-id="${a.id}" style="margin-left:0.25rem;">✕</button>
      `
      : '';

    return `
      <tr>
        <td>${KapliBooking.formatDateFr(a.date)}<br><small class="text-muted">${a.time}</small></td>
        <td>${a.serviceName}<br><small class="text-muted">${a.duration} min — ${a.price} €</small></td>
        <td>${client.firstName} ${client.lastName}<br><small class="text-muted">${client.email}</small></td>
        <td>${a.mode === 'visio' ? 'Visio' : 'Cabinet'}</td>
        <td><span class="${badgeClass(a.status)}">${KapliBooking.statusLabel(a.status)}</span></td>
        <td>${actions}</td>
      </tr>
    `;
  }

  function renderTable(appointments, containerId, showActions = true) {
    const container = document.getElementById(containerId);
    if (appointments.length === 0) {
      container.innerHTML = '<p class="text-muted">Aucun rendez-vous.</p>';
      return;
    }

    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Consultation</th>
            <th>Client</th>
            <th>Mode</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${appointments.map((a) => renderAppointmentRow(a, showActions)).join('')}
        </tbody>
      </table>
    `;

    container.querySelectorAll('.status-select').forEach((sel) => {
      sel.addEventListener('change', () => {
        KapliStorage.updateAppointment(sel.dataset.id, { status: sel.value });
        refreshAll();
        showAlert('Statut mis à jour.', 'success');
      });
    });

    container.querySelectorAll('.delete-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('Supprimer ce rendez-vous définitivement ?')) {
          KapliStorage.deleteAppointment(btn.dataset.id);
          refreshAll();
          showAlert('Rendez-vous supprimé.', 'success');
        }
      });
    });
  }

  function getStats() {
    const all = KapliStorage.getAppointments();
    const today = new Date().toISOString().slice(0, 10);
    const pending = all.filter((a) => a.status === 'pending').length;
    const confirmed = all.filter((a) => a.status === 'confirmed').length;
    const todayCount = all.filter((a) => a.date === today && a.status !== 'cancelled').length;
    const revenue = all
      .filter((a) => a.status === 'completed')
      .reduce((sum, a) => sum + a.price, 0);
    return { total: all.length, pending, confirmed, todayCount, revenue };
  }

  function refreshDashboard() {
    const stats = getStats();
    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card"><div class="value">${stats.total}</div><div class="label">Total RDV</div></div>
      <div class="stat-card"><div class="value">${stats.pending}</div><div class="label">En attente</div></div>
      <div class="stat-card"><div class="value">${stats.confirmed}</div><div class="label">Confirmés</div></div>
      <div class="stat-card"><div class="value">${stats.todayCount}</div><div class="label">Aujourd'hui</div></div>
      <div class="stat-card"><div class="value">${stats.revenue} €</div><div class="label">CA réalisé</div></div>
    `;

    const upcoming = KapliStorage.getAppointments()
      .filter((a) => a.status !== 'cancelled' && a.status !== 'completed')
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      .slice(0, 5);

    renderTable(upcoming, 'upcoming-table');
  }

  function refreshAppointments() {
    const filter = document.getElementById('filter-status').value;
    let list = KapliStorage.getAppointments().sort((a, b) =>
      `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)
    );
    if (filter) list = list.filter((a) => a.status === filter);
    renderTable(list, 'appointments-table');
  }

  function refreshBlockedLists() {
    const settings = KapliStorage.getSettings();

    document.getElementById('blocked-dates-list').innerHTML =
      settings.blockedDates?.length > 0
        ? settings.blockedDates
            .map(
              (d) =>
                `<span class="badge badge-cancelled" style="margin:0.25rem;">${KapliBooking.formatDateFr(d)} <button type="button" data-date="${d}" class="unblock-date" style="background:none;border:none;color:inherit;cursor:pointer;">✕</button></span>`
            )
            .join('')
        : '<p class="text-muted">Aucune date bloquée.</p>';

    document.getElementById('blocked-slots-list').innerHTML =
      settings.blockedSlots?.length > 0
        ? settings.blockedSlots
            .map(
              (s) =>
                `<span class="badge badge-cancelled" style="margin:0.25rem;">${s.date} ${s.time} <button type="button" data-date="${s.date}" data-time="${s.time}" class="unblock-slot" style="background:none;border:none;color:inherit;cursor:pointer;">✕</button></span>`
            )
            .join('')
        : '<p class="text-muted">Aucun créneau bloqué.</p>';

    document.querySelectorAll('.unblock-date').forEach((btn) => {
      btn.addEventListener('click', () => {
        const settings = KapliStorage.getSettings();
        settings.blockedDates = settings.blockedDates.filter((d) => d !== btn.dataset.date);
        KapliStorage.saveSettings(settings);
        refreshBlockedLists();
      });
    });

    document.querySelectorAll('.unblock-slot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const settings = KapliStorage.getSettings();
        settings.blockedSlots = settings.blockedSlots.filter(
          (s) => !(s.date === btn.dataset.date && s.time === btn.dataset.time)
        );
        KapliStorage.saveSettings(settings);
        refreshBlockedLists();
      });
    });
  }

  function refreshSettings() {
    const settings = KapliStorage.getSettings();
    const hours = settings.businessHours || KAPLI_CONFIG.booking.workingHours;
    document.getElementById('hours-start').value = hours.start;
    document.getElementById('hours-end').value = hours.end;

    const workingDays = settings.workingDays || KAPLI_CONFIG.booking.workingDays;
    document.getElementById('working-days').innerHTML = DAY_LABELS.map(
      (label, i) => `
      <label style="display:flex;align-items:center;gap:0.35rem;">
        <input type="checkbox" value="${i}" ${workingDays.includes(i) ? 'checked' : ''}>
        ${label}
      </label>
    `
    ).join('');
  }

  function refreshAll() {
    refreshDashboard();
    refreshAppointments();
    refreshBlockedLists();
    refreshSettings();
  }

  function showPanel(panelId) {
    document.querySelectorAll('.admin-panel').forEach((p) => p.classList.add('hidden'));
    document.getElementById(`panel-${panelId}`).classList.remove('hidden');
    document.querySelectorAll('#admin-nav button').forEach((b) => {
      b.classList.toggle('active', b.dataset.panel === panelId);
    });
  }

  function showAdmin() {
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('admin-view').classList.remove('hidden');
    refreshAll();
  }

  function showLogin() {
    KapliStorage.clearAdminSession();
    document.getElementById('login-view').classList.remove('hidden');
    document.getElementById('admin-view').classList.add('hidden');
  }

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = document.getElementById('password').value;
    const valid = await KapliStorage.verifyPassword(password);
    if (valid) {
      KapliStorage.setAdminSession();
      showAdmin();
    } else {
      showAlert('Mot de passe incorrect.', 'error', 'login-alert');
    }
  });

  document.getElementById('btn-logout').addEventListener('click', showLogin);

  document.querySelectorAll('#admin-nav button').forEach((btn) => {
    btn.addEventListener('click', () => showPanel(btn.dataset.panel));
  });

  document.getElementById('filter-status').addEventListener('change', refreshAppointments);

  document.getElementById('btn-block-date').addEventListener('click', () => {
    const date = document.getElementById('block-date').value;
    if (!date) return;
    const settings = KapliStorage.getSettings();
    if (!settings.blockedDates.includes(date)) {
      settings.blockedDates.push(date);
      KapliStorage.saveSettings(settings);
      refreshBlockedLists();
      showAlert('Date bloquée.', 'success');
    }
  });

  document.getElementById('btn-block-slot').addEventListener('click', () => {
    const date = document.getElementById('block-slot-date').value;
    const time = document.getElementById('block-slot-time').value;
    if (!date || !time) return;
    const settings = KapliStorage.getSettings();
    const exists = settings.blockedSlots.some((s) => s.date === date && s.time === time);
    if (!exists) {
      settings.blockedSlots.push({ date, time });
      KapliStorage.saveSettings(settings);
      refreshBlockedLists();
      showAlert('Créneau bloqué.', 'success');
    }
  });

  document.getElementById('btn-save-hours').addEventListener('click', () => {
    const settings = KapliStorage.getSettings();
    settings.businessHours = {
      start: document.getElementById('hours-start').value,
      end: document.getElementById('hours-end').value,
    };
    settings.workingDays = [...document.querySelectorAll('#working-days input:checked')].map((cb) =>
      Number(cb.value)
    );
    KapliStorage.saveSettings(settings);
    showAlert('Horaires enregistrés.', 'success');
  });

  document.getElementById('btn-change-password').addEventListener('click', async () => {
    const pwd = document.getElementById('new-password').value;
    if (pwd.length < 6) {
      showAlert('Le mot de passe doit contenir au moins 6 caractères.', 'error');
      return;
    }
    await KapliStorage.setPassword(pwd);
    document.getElementById('new-password').value = '';
    showAlert('Mot de passe mis à jour.', 'success');
  });

  function downloadJson(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  document.getElementById('btn-export').addEventListener('click', () => {
    downloadJson(KapliStorage.getAppointments(), `kapli-rdv-${new Date().toISOString().slice(0, 10)}.json`);
  });

  document.getElementById('btn-export-all').addEventListener('click', () => {
    downloadJson(KapliStorage.exportData(), `kapli-backup-${new Date().toISOString().slice(0, 10)}.json`);
  });

  document.getElementById('import-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (confirm('Importer ces données ? Les rendez-vous existants seront remplacés.')) {
          KapliStorage.importData(data);
          refreshAll();
          showAlert('Données importées avec succès.', 'success');
        }
      } catch {
        showAlert('Fichier JSON invalide.', 'error');
      }
    };
    reader.readAsText(file);
  });

  if (KapliStorage.isAdminSessionValid()) {
    showAdmin();
  }
})();

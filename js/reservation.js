(() => {
  const state = {
    step: 1,
    serviceId: null,
    date: null,
    time: null,
    mode: 'visio',
  };

  const params = new URLSearchParams(window.location.search);
  const preselectedService = params.get('service');

  function showAlert(message, type = 'error') {
    const el = document.getElementById('booking-alert');
    el.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearAlert() {
    document.getElementById('booking-alert').innerHTML = '';
  }

  function goToStep(step) {
    state.step = step;
    document.querySelectorAll('.booking-step').forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.step) === step);
    });
    document.querySelectorAll('.step-dot').forEach((dot, i) => {
      dot.classList.toggle('done', i < step);
    });
    updateSummary();
  }

  function updateSummary() {
    const el = document.getElementById('summary-content');
    if (!state.serviceId) {
      el.innerHTML = '<p class="text-muted">Complétez les étapes pour voir le récapitulatif.</p>';
      return;
    }

    const service = KapliBooking.getServiceById(state.serviceId);
    let html = `
      <p><strong>${service.name}</strong></p>
      <p class="text-muted">${service.duration} min — ${KapliBooking.formatPrice(service)}</p>
    `;

    if (state.date && state.time) {
      html += `
        <hr style="border:none;border-top:1px solid rgba(201,169,98,0.15);margin:1rem 0;">
        <p><strong>${KapliBooking.formatDateFr(state.date)}</strong></p>
        <p class="text-muted">${state.time} — ${state.mode === 'visio' ? 'Visio' : 'Cabinet'}</p>
      `;
    }

    el.innerHTML = html;
  }

  function renderServices() {
    const container = document.getElementById('service-options');
    container.innerHTML = KAPLI_CONFIG.services
      .map(
        (s) => `
        <label class="service-option ${state.serviceId === s.id ? 'selected' : ''}">
          <input type="radio" name="service" value="${s.id}" ${state.serviceId === s.id ? 'checked' : ''}>
          <div>
            <strong>${s.name}</strong>
            <div class="text-muted">${s.duration} min — ${s.price} €</div>
          </div>
        </label>
      `
      )
      .join('');

    container.querySelectorAll('.service-option').forEach((label) => {
      label.addEventListener('click', () => {
        state.serviceId = label.querySelector('input').value;
        container.querySelectorAll('.service-option').forEach((l) => l.classList.remove('selected'));
        label.classList.add('selected');
        label.querySelector('input').checked = true;
        document.getElementById('btn-step-1').disabled = false;
        renderDates();
        updateSummary();
      });
    });
  }

  function renderDates() {
    const container = document.getElementById('date-picker');
    const dates = KapliBooking.getAvailableDates(state.serviceId);

    if (dates.length === 0) {
      container.innerHTML = '<p class="text-muted">Aucune date disponible pour le moment.</p>';
      return;
    }

    container.innerHTML = dates
      .map((d) => {
        const label = new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        });
        return `<button type="button" class="date-btn ${state.date === d ? 'selected' : ''}" data-date="${d}">${label}</button>`;
      })
      .join('');

    container.querySelectorAll('.date-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.date = btn.dataset.date;
        state.time = null;
        container.querySelectorAll('.date-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        renderSlots();
        document.getElementById('btn-step-2').disabled = true;
        updateSummary();
      });
    });
  }

  function renderSlots() {
    const container = document.getElementById('slot-grid');
    const slots = KapliBooking.getAvailableSlots(state.date, state.serviceId);

    if (slots.length === 0) {
      container.innerHTML = '<p class="text-muted">Aucun créneau disponible ce jour-là.</p>';
      return;
    }

    container.innerHTML = slots
      .map(
        (t) =>
          `<button type="button" class="slot-btn ${state.time === t ? 'selected' : ''}" data-time="${t}">${t}</button>`
      )
      .join('');

    container.querySelectorAll('.slot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.time = btn.dataset.time;
        container.querySelectorAll('.slot-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        document.getElementById('btn-step-2').disabled = false;
        updateSummary();
      });
    });
  }

  function showConfirmation(appointment) {
    const service = KapliBooking.getServiceById(appointment.serviceId);
    document.getElementById('confirmation-details').innerHTML = `
      <p><strong>Référence :</strong> ${appointment.id.slice(0, 8).toUpperCase()}</p>
      <p><strong>Consultation :</strong> ${service.name}</p>
      <p><strong>Date :</strong> ${KapliBooking.formatDateFr(appointment.date)} à ${appointment.time}</p>
      <p><strong>Mode :</strong> ${appointment.mode === 'visio' ? 'Visioconférence' : 'Au cabinet'}</p>
      <p><strong>Montant :</strong> ${KapliBooking.formatPrice(service)}</p>
      <p class="text-muted mt-1">Un e-mail de confirmation vous sera envoyé sous peu. Statut : en attente de validation.</p>
    `;
    goToStep(4);
  }

  document.getElementById('btn-step-1').addEventListener('click', () => {
    if (!state.serviceId) return;
    renderDates();
    goToStep(2);
  });

  document.getElementById('btn-step-2').addEventListener('click', () => {
    if (!state.date || !state.time) return;
    state.mode = document.getElementById('mode').value;
    goToStep(3);
  });

  document.getElementById('btn-back-2').addEventListener('click', () => goToStep(1));
  document.getElementById('btn-back-3').addEventListener('click', () => goToStep(2));

  document.getElementById('mode').addEventListener('change', (e) => {
    state.mode = e.target.value;
    updateSummary();
  });

  document.getElementById('contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    clearAlert();

    try {
      const appointment = KapliBooking.createAppointment({
        serviceId: state.serviceId,
        date: state.date,
        time: state.time,
        mode: state.mode,
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        message: document.getElementById('message').value,
      });
      showConfirmation(appointment);
    } catch (err) {
      showAlert(err.message);
      renderSlots();
    }
  });

  renderServices();

  if (preselectedService && KAPLI_CONFIG.services.some((s) => s.id === preselectedService)) {
    state.serviceId = preselectedService;
    document.getElementById('btn-step-1').disabled = false;
    setTimeout(() => {
      const option = document.querySelector(`input[value="${preselectedService}"]`)?.closest('.service-option');
      if (option) {
        option.classList.add('selected');
        option.querySelector('input').checked = true;
      }
      updateSummary();
    }, 0);
  }
})();

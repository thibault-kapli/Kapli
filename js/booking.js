const KapliBooking = (() => {
  const config = KAPLI_CONFIG.booking;

  function parseTime(timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }

  function formatTime(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function getServiceById(id) {
    return KAPLI_CONFIG.services.find((s) => s.id === id);
  }

  function formatPrice(service) {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: service.currency,
      minimumFractionDigits: 0,
    }).format(service.price);
  }

  function isWorkingDay(date) {
    const day = date.getDay();
    const settings = KapliStorage.getSettings();
    const workingDays = settings.workingDays || config.workingDays;
    return workingDays.includes(day);
  }

  function isDateBlocked(dateStr) {
    const settings = KapliStorage.getSettings();
    return (settings.blockedDates || []).includes(dateStr);
  }

  function isSlotBlocked(dateStr, timeStr) {
    const settings = KapliStorage.getSettings();
    return (settings.blockedSlots || []).some((s) => s.date === dateStr && s.time === timeStr);
  }

  function getBookedRanges(dateStr) {
    return KapliStorage.getAppointments()
      .filter((a) => a.date === dateStr && a.status !== 'cancelled')
      .map((a) => {
        const service = getServiceById(a.serviceId);
        const start = parseTime(a.time);
        return { start, end: start + (service?.duration || 30) };
      });
  }

  function overlaps(start, end, ranges) {
    return ranges.some((r) => start < r.end && end > r.start);
  }

  function isInLunchBreak(start, duration) {
    const lunchStart = parseTime(config.lunchBreak.start);
    const lunchEnd = parseTime(config.lunchBreak.end);
    const slotEnd = start + duration;
    return start < lunchEnd && slotEnd > lunchStart;
  }

  function getAvailableSlots(dateStr, serviceId) {
    const service = getServiceById(serviceId);
    if (!service) return [];

    const date = new Date(dateStr + 'T12:00:00');
    if (!isWorkingDay(date) || isDateBlocked(dateStr)) return [];

    const settings = KapliStorage.getSettings();
    const hours = settings.businessHours || config.workingHours;
    const startMin = parseTime(hours.start);
    const endMin = parseTime(hours.end);
    const duration = service.duration;
    const interval = config.slotIntervalMinutes;
    const booked = getBookedRanges(dateStr);
    const now = new Date();
    const minAdvance = new Date(now.getTime() + config.minAdvanceHours * 60 * 60 * 1000);

    const slots = [];
    for (let t = startMin; t + duration <= endMin; t += interval) {
      const timeStr = formatTime(t);
      const slotDate = new Date(`${dateStr}T${timeStr}:00`);

      if (slotDate < minAdvance) continue;
      if (isInLunchBreak(t, duration)) continue;
      if (isSlotBlocked(dateStr, timeStr)) continue;
      if (overlaps(t, t + duration, booked)) continue;

      slots.push(timeStr);
    }
    return slots;
  }

  function getAvailableDates(serviceId, daysAhead) {
    const max = daysAhead ?? config.advanceBookingDays;
    const dates = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < max; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().slice(0, 10);
      if (getAvailableSlots(dateStr, serviceId).length > 0) {
        dates.push(dateStr);
      }
    }
    return dates;
  }

  function createAppointment(data) {
    const service = getServiceById(data.serviceId);
    const slots = getAvailableSlots(data.date, data.serviceId);
    if (!slots.includes(data.time)) {
      throw new Error('Ce créneau n\'est plus disponible.');
    }

    const appointment = {
      id: crypto.randomUUID(),
      serviceId: data.serviceId,
      serviceName: service.name,
      duration: service.duration,
      price: service.price,
      date: data.date,
      time: data.time,
      mode: data.mode,
      client: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        message: (data.message || '').trim(),
      },
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return KapliStorage.addAppointment(appointment);
  }

  function formatDateFr(dateStr) {
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  function statusLabel(status) {
    const labels = {
      pending: 'En attente',
      confirmed: 'Confirmé',
      completed: 'Terminé',
      cancelled: 'Annulé',
    };
    return labels[status] || status;
  }

  return {
    getServiceById,
    formatPrice,
    getAvailableSlots,
    getAvailableDates,
    createAppointment,
    formatDateFr,
    statusLabel,
    parseTime,
    formatTime,
  };
})();

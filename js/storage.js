const KapliStorage = (() => {
  const { storageKey, settingsKey } = KAPLI_CONFIG.admin;

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getAppointments() {
    return read(storageKey, []);
  }

  function saveAppointments(list) {
    write(storageKey, list);
  }

  function getSettings() {
    return read(settingsKey, {
      blockedDates: [],
      blockedSlots: [],
      customPasswordHash: null,
      businessHours: KAPLI_CONFIG.booking.workingHours,
      workingDays: KAPLI_CONFIG.booking.workingDays,
    });
  }

  function saveSettings(settings) {
    write(settingsKey, settings);
  }

  function addAppointment(appointment) {
    const list = getAppointments();
    list.push(appointment);
    saveAppointments(list);
    return appointment;
  }

  function updateAppointment(id, updates) {
    const list = getAppointments();
    const index = list.findIndex((a) => a.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates, updatedAt: new Date().toISOString() };
    saveAppointments(list);
    return list[index];
  }

  function deleteAppointment(id) {
    const list = getAppointments().filter((a) => a.id !== id);
    saveAppointments(list);
  }

  function exportData() {
    return {
      exportedAt: new Date().toISOString(),
      appointments: getAppointments(),
      settings: getSettings(),
    };
  }

  function importData(payload) {
    if (payload.appointments) saveAppointments(payload.appointments);
    if (payload.settings) saveSettings({ ...getSettings(), ...payload.settings });
  }

  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  async function verifyPassword(password) {
    const settings = getSettings();
    const expected = settings.customPasswordHash || (await hashPassword(KAPLI_CONFIG.admin.defaultPassword));
    const attempt = await hashPassword(password);
    return attempt === expected;
  }

  async function setPassword(password) {
    const settings = getSettings();
    settings.customPasswordHash = await hashPassword(password);
    saveSettings(settings);
  }

  function isAdminSessionValid() {
    const session = read(KAPLI_CONFIG.admin.sessionKey, null);
    if (!session) return false;
    const expires = new Date(session.expiresAt);
    return expires > new Date();
  }

  function setAdminSession() {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 8);
    write(KAPLI_CONFIG.admin.sessionKey, { expiresAt: expiresAt.toISOString() });
  }

  function clearAdminSession() {
    localStorage.removeItem(KAPLI_CONFIG.admin.sessionKey);
  }

  return {
    getAppointments,
    saveAppointments,
    getSettings,
    saveSettings,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    exportData,
    importData,
    verifyPassword,
    setPassword,
    isAdminSessionValid,
    setAdminSession,
    clearAdminSession,
    hashPassword,
  };
})();

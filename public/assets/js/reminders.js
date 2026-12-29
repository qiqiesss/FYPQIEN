// Reminders Management with Semi-Automatic WhatsApp Integration, Tracking & Filter
document.addEventListener('DOMContentLoaded', () => {
  if (window.Clinic && window.Clinic.app) {
    if (window.Clinic.app.initRoleBadge) window.Clinic.app.initRoleBadge();
    if (window.Clinic.app.initLogout) window.Clinic.app.initLogout();
    if (window.Clinic.app.enforceRole && !window.Clinic.app.enforceRole(['admin'])) return;
  }

  initReminders();
});

let currentLang = localStorage.getItem('kpst.v1.reminder_lang') || 'bm';
let currentDateFilter = 'all'; // 'all', 'tomorrow', 'week'
let activePreviewReminder = null;
let activeEditingReminder = null;
let editMessageResetLang = null;

function convertReminderLanguage(text, toLang) {
  if (!text) return '';
  if (toLang === 'en') {
    return text
      .replace(/^Peringatan Temujanji:/i, 'Appointment Reminder:')
      .replace(/\sdi Klinik Pergigian Sofea Taman Tas pada\s/i, ' at Klinik Pergigian Sofea Taman Tas on ')
      .replace(/\sjam\s/i, ' at ')
      .replace(/\sbersama\s/i, ' with ')
      .replace(/Sila balas Y untuk sahkan\./i, 'Please reply Y to confirm.')
      .replace(/^Assalamualaikum\s+/i, 'Hello ')
      .replace(/ini peringatan temujanji anda di\s+/i, 'this is a reminder for your dental appointment at ')
      .replace(/Sila hadir 10 minit awal\. Terima kasih\./i, 'Please arrive 10 minutes early. Thank you.');
  } else {
    return text
      .replace(/^Appointment Reminder:/i, 'Peringatan Temujanji:')
      .replace(/\sat Klinik Pergigian Sofea Taman Tas on\s/i, ' di Klinik Pergigian Sofea Taman Tas pada ')
      .replace(/\sat\s(?=[0-1]?[0-9]:[0-9]{2})/i, ' jam ')
      .replace(/\swith\s/i, ' bersama ')
      .replace(/Please reply Y to confirm\./i, 'Sila balas Y untuk sahkan.')
      .replace(/^Hello\s+/i, 'Assalamualaikum ')
      .replace(/this is a reminder for your dental appointment at\s+/i, 'ini peringatan temujanji anda di ')
      .replace(/Please arrive 10 minutes early\. Thank you\./i, 'Sila hadir 10 minit awal. Terima kasih.');
  }
}

function generateReminderMessage(item, lang, fallbackText) {
  if (!item && fallbackText) {
    return convertReminderLanguage(fallbackText, lang);
  }
  if (!item) return '';

  var patientName = item.patientName || (item.patient && item.patient.full_name) || item.name || 'Patient';

  // Determine formatted date
  var dateLabel = '';
  if (item.dateObj instanceof Date && !isNaN(item.dateObj)) {
    dateLabel = (window.Clinic && window.Clinic.utils && window.Clinic.utils.formatReadableDate)
      ? window.Clinic.utils.formatReadableDate(item.dateObj)
      : item.dateObj.toDateString();
  } else if (item.dateISO || item.date) {
    var d = new Date((item.dateISO || item.date) + 'T00:00:00');
    dateLabel = (window.Clinic && window.Clinic.utils && window.Clinic.utils.formatReadableDate && !isNaN(d))
      ? window.Clinic.utils.formatReadableDate(d)
      : (item.dateISO || item.date);
  } else if (item.appointment && item.appointment.appointment_date) {
    var d2 = new Date(item.appointment.appointment_date + 'T00:00:00');
    dateLabel = (window.Clinic && window.Clinic.utils && window.Clinic.utils.formatReadableDate && !isNaN(d2))
      ? window.Clinic.utils.formatReadableDate(d2)
      : item.appointment.appointment_date;
  } else {
    dateLabel = 'Upcoming';
  }

  // Determine formatted 12-hour time
  var rawTime = item.appointmentTime || item.time || (item.appointment && item.appointment.start_time) || '09:00';
  var timeFormatted = (window.Clinic && window.Clinic.utils && window.Clinic.utils.formatTime12h)
    ? window.Clinic.utils.formatTime12h(rawTime)
    : String(rawTime).substring(0, 5);

  // Determine treatment name
  var treatment = item.treatmentName
    || (item.appointment && item.appointment.treatment && item.appointment.treatment.treatment_name)
    || item.treatment
    || 'Scaling & Polishing';

  // Determine doctor name
  var dentist = item.dentistName
    || (item.appointment && item.appointment.dentist && item.appointment.dentist.full_name)
    || 'Dr. Zarul Ikhwan';

  if (lang === 'en') {
    return 'Appointment Reminder: ' + patientName + ' at Klinik Pergigian Sofea Taman Tas on ' +
      dateLabel + ' at ' + timeFormatted + ' (' + treatment + ') with ' + dentist +
      '. Please reply Y to confirm.';
  } else {
    return 'Peringatan Temujanji: ' + patientName + ' di Klinik Pergigian Sofea Taman Tas pada ' +
      dateLabel + ' jam ' + timeFormatted + ' (' + treatment + ') bersama ' + dentist +
      '. Sila balas Y untuk sahkan.';
  }
}

function escapeHtml(str) {
  if (window.Clinic && window.Clinic.app && window.Clinic.app.escapeHtml) {
    return window.Clinic.app.escapeHtml(str);
  }
  return String(str || '').replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function cleanPhoneForWa(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '6' + digits;
  if (digits.startsWith('60')) return digits;
  return '60' + digits;
}

function isValidWaPhone(phone) {
  const clean = cleanPhoneForWa(phone);
  return clean.length >= 10 && clean.length <= 13;
}

function getStoredReminders() {
  if (!window.Clinic || !window.Clinic.storage) return {};
  return window.Clinic.storage.getJSON(window.Clinic.storage.KEYS.reminders) || {};
}

function setStoredReminders(data) {
  if (!window.Clinic || !window.Clinic.storage) return;
  window.Clinic.storage.setJSON(window.Clinic.storage.KEYS.reminders, data);
}

function formatLocalDateISO(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getUpcomingRemindersList(ignoreDateFilter = false) {
  const stored = getStoredReminders();

  // True MVC: If server passed live reminders from MySQL, use them directly (even when empty)
  if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.reminders)) {
    const todayDate = (window.Clinic && window.Clinic.utils && window.Clinic.utils.todayDate) ? window.Clinic.utils.todayDate() : new Date();
    const tomorrowDate = (window.Clinic && window.Clinic.utils && window.Clinic.utils.tomorrowDate) ? window.Clinic.utils.tomorrowDate() : new Date(todayDate.getTime() + 86400000);
    const tomorrowISO = (window.Clinic && window.Clinic.utils && window.Clinic.utils.toDateISO) ? window.Clinic.utils.toDateISO(tomorrowDate) : formatLocalDateISO(tomorrowDate);
    const weekEndDate = new Date(todayDate);
    weekEndDate.setDate(weekEndDate.getDate() + 7);
    const weekEndISO = (window.Clinic && window.Clinic.utils && window.Clinic.utils.toDateISO) ? window.Clinic.utils.toDateISO(weekEndDate) : formatLocalDateISO(weekEndDate);

    let mapped = window.SERVER_DATA.reminders.map(function(r) {
      var appt = r.appointment || {};
      var patient = r.patient || {};
      var rawDate = appt.appointment_date || appt.date || r.appointment_date || r.date || '';
      var dateStr = (typeof rawDate === 'string') ? rawDate.split('T')[0] : (rawDate || '');
      var rawTime = appt.start_time || appt.time || r.start_time || r.time || '09:00';
      var timeStr = String(rawTime).substring(0, 5);
      var apptDate = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();

      var cleanId = String(r.reminder_id || r.id || '').replace(/[^0-9]/g, '');
      var saved = stored[r.reminder_id] || (cleanId ? stored[cleanId] : null) || stored[r.id] || {};
      var currentStatus = r.status === 'Sent' ? 'Sent' : (saved.status || r.status || 'Pending');
      var currentSentAt = r.sent_at || saved.sentAt || null;
      var isCustom = !!(saved.isCustomized || r.is_customized);
      var currentMsg = saved.message || r.message || '';
      if (!isCustom && currentLang && currentLang === 'en' && (r.lang === 'bm' || !saved.message)) {
        currentMsg = convertReminderLanguage(currentMsg, 'en');
      } else if (!isCustom && currentLang && currentLang === 'bm' && r.lang === 'en' && !saved.message) {
        currentMsg = convertReminderLanguage(currentMsg, 'bm');
      }

      return {
        id: r.reminder_id || r.id,
        appointmentId: r.appointment_id || appt.appointment_id,
        patientName: patient.full_name || patient.name || r.patient_name || 'Patient',
        phone: patient.phone_number || patient.phone || r.phone || '',
        date: dateStr,
        dateISO: dateStr,
        dateObj: apptDate,
        time: timeStr,
        appointmentTime: timeStr,
        treatmentName: (appt.treatment && appt.treatment.treatment_name) ? appt.treatment.treatment_name : 'Dental Consultation',
        dentistName: (appt.dentist && appt.dentist.full_name) ? appt.dentist.full_name : 'Dr. Zarul Ikhwan',
        status: currentStatus,
        sentAt: currentSentAt,
        isCustomized: isCustom,
        message: currentMsg,
        lang: isCustom ? (r.lang || currentLang) : currentLang,
        appointment: appt,
        patient: patient
      };
    });

    if (!ignoreDateFilter) {
      if (currentDateFilter === 'tomorrow') {
        mapped = mapped.filter(r => r.dateISO === tomorrowISO);
      } else if (currentDateFilter === 'week') {
        mapped = mapped.filter(r => r.dateISO >= tomorrowISO && r.dateISO <= weekEndISO);
      }
    }

    return mapped;
  }

  if (!window.Clinic || !window.Clinic.APPOINTMENTS) return [];

  const todayDate = window.Clinic.utils.todayDate ? window.Clinic.utils.todayDate() : new Date();
  const todayISO = window.Clinic.utils.toDateISO(todayDate);
  const tomorrowDate = window.Clinic.utils.tomorrowDate ? window.Clinic.utils.tomorrowDate() : new Date(todayDate.getTime() + 86400000);
  const tomorrowISO = window.Clinic.utils.toDateISO(tomorrowDate);

  // 7 days ahead
  const weekEndDate = new Date(todayDate);
  weekEndDate.setDate(weekEndDate.getDate() + 7);
  const weekEndISO = window.Clinic.utils.toDateISO(weekEndDate);

  let upcomingAppts = window.Clinic.APPOINTMENTS.filter(a => {
    if (!a.dateISO) return false;
    if (a.statusPill === 'Canceled') return false;
    return a.dateISO >= tomorrowISO;
  });

  if (!ignoreDateFilter) {
    if (currentDateFilter === 'tomorrow') {
      upcomingAppts = upcomingAppts.filter(a => a.dateISO === tomorrowISO);
    } else if (currentDateFilter === 'week') {
      upcomingAppts = upcomingAppts.filter(a => a.dateISO >= tomorrowISO && a.dateISO <= weekEndISO);
    }
  }

  // Sort chronologically by date and time
  upcomingAppts.sort((a, b) => {
    const dComp = a.dateISO.localeCompare(b.dateISO);
    if (dComp !== 0) return dComp;
    return (a.time || '').localeCompare(b.time || '');
  });

  return upcomingAppts.map((appt) => {
    const apptDate = new Date(appt.dateISO + 'T00:00:00');
    const base = window.Clinic.reminders.buildReminderForAppt(appt, apptDate, 'Pending', currentLang);
    const saved = stored[base.id] || {};

    return {
      ...base,
      message: saved.message || base.message,
      status: saved.status || 'Pending',
      sentAt: saved.sentAt || null,
      appointment: appt,
      dateISO: appt.dateISO,
      dateObj: apptDate
    };
  });
}

function getTomorrowRemindersList() {
  return getUpcomingRemindersList();
}

function updateStatChips(reminders) {
  const container = document.getElementById('statChips');
  if (!container) return;

  const total = reminders.length;
  const pending = reminders.filter(r => r.status === 'Pending').length;
  const sent = reminders.filter(r => r.status === 'Sent').length;

  container.innerHTML = `
    <span class="stat-chip queued" style="background: #fef9c3; color: #854d0e; border: 1px solid #fef08a;" title="Awaiting reminder dispatch">
      <i class="bi bi-clock-history me-1"></i> Pending: ${pending}
    </span>
    <span class="stat-chip sent" title="Reminder sent via WhatsApp">
      <i class="bi bi-check-circle-fill me-1"></i> Sent: ${sent}
    </span>
    <span class="stat-chip" style="background: #f8fafc; color: #64748b; border: 1px solid #e2e8f0;">
      <i class="bi bi-people me-1"></i> Total: ${total}
    </span>
  `;
}

function markReminderAsSent(id, patientName) {
  const cleanId = String(id).replace(/[^0-9]/g, '');
  const nowIso = new Date().toISOString();

  // 1. Update in local storage
  const stored = getStoredReminders();
  stored[id] = {
    ...(stored[id] || {}),
    status: 'Sent',
    sentAt: nowIso
  };
  if (cleanId) {
    stored[cleanId] = {
      ...(stored[cleanId] || {}),
      status: 'Sent',
      sentAt: nowIso
    };
  }
  setStoredReminders(stored);

  // 2. Update in-memory SERVER_DATA so re-rendering reflects it instantly
  if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.reminders)) {
    window.SERVER_DATA.reminders.forEach(function(r) {
      if (String(r.reminder_id) === String(id) || String(r.reminder_id) === String(cleanId) ||
          String(r.id) === String(id) || String(r.id) === String(cleanId)) {
        r.status = 'Sent';
        r.sent_at = nowIso;
      }
    });
  }

  // 3. Re-render table and stat chips immediately
  renderRemindersTable();

  // 4. Update MySQL backend via fetch
  try {
    const origin = window.location.origin;
    const path = window.location.pathname;
    const baseUrl = origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];
    const csrfMeta = document.querySelector('meta[name="csrf-token"]');
    const csrfToken = csrfMeta ? csrfMeta.content : '';

    fetch(baseUrl + '/reminders/' + encodeURIComponent(cleanId || id) + '/mark-sent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': csrfToken
      }
    })
    .then(r => r.json())
    .then(d => console.log('[KPSTT MVC] Reminder marked as Sent in MySQL:', d))
    .catch(e => console.warn('[KPSTT MVC] Reminder sync notice:', e));
  } catch(e) {}

  if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
    window.Clinic.app.showToast('Reminder Sent', `WhatsApp opened for ${patientName}. Status marked as Sent.`, 'success');
  }
}

window.markReminderAsSent = markReminderAsSent;

function renderRemindersTable() {
  const tbody = document.getElementById('remindersBody');
  if (!tbody) return;

  const allReminders = getUpcomingRemindersList(true);
  const reminders = getUpcomingRemindersList(false);
  tbody.innerHTML = '';

  updateStatChips(allReminders);

  if (reminders.length === 0) {
    const filterText = currentDateFilter === 'tomorrow' ? 'for tomorrow' : (currentDateFilter === 'week' ? 'for the next 7 days' : 'for upcoming dates');
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No reminders scheduled ${filterText}.</td></tr>`;
    return;
  }

  const tomorrowISO = window.Clinic.utils.toDateISO(window.Clinic.utils.tomorrowDate());

  reminders.forEach(reminder => {
    const isSent = reminder.status === 'Sent';
    const tr = document.createElement('tr');
    tr.id = `row-${reminder.id}`;

    let statusBadge = '';
    let actionHtml = '';

    const cleanPhone = cleanPhoneForWa(reminder.phone);
    const phoneValid = isValidWaPhone(reminder.phone);
    const waLink = phoneValid ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(reminder.message)}` : '#';
    const rawTime = reminder.appointmentTime || reminder.time || '09:00';
    let timeFormatted = '09:00 AM';
    if (window.Clinic && window.Clinic.utils && window.Clinic.utils.formatTime12h) {
      timeFormatted = window.Clinic.utils.formatTime12h(rawTime);
    } else {
      const parts = String(rawTime).split(':');
      let h = parseInt(parts[0], 10) || 0;
      const m = parseInt(parts[1], 10) || 0;
      const ampm = h >= 12 ? 'PM' : 'AM';
      let h12 = h % 12;
      if (h12 === 0) h12 = 12;
      timeFormatted = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
    }
    if (!timeFormatted || timeFormatted === 'undefined' || timeFormatted.indexOf('undefined') !== -1) {
      timeFormatted = '09:00 AM';
    }

    const isTomorrow = (reminder.dateISO === tomorrowISO || reminder.date === tomorrowISO);
    let dateFormatted = 'Upcoming';
    if (reminder.dateObj && !isNaN(reminder.dateObj.getTime())) {
      dateFormatted = reminder.dateObj.toLocaleDateString('en-MY', {
        weekday: 'short',
        day: '2-digit',
        month: 'short'
      });
    } else if (reminder.dateISO || reminder.date) {
      const d = new Date((reminder.dateISO || reminder.date) + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        dateFormatted = d.toLocaleDateString('en-MY', {
          weekday: 'short',
          day: '2-digit',
          month: 'short'
        });
      } else {
        dateFormatted = String(reminder.dateISO || reminder.date);
      }
    }
    if (!dateFormatted || dateFormatted === 'undefined' || dateFormatted.indexOf('undefined') !== -1) {
      dateFormatted = 'Scheduled Date';
    }

    if (isSent) {
      let sentTimeDisplay = '';
      if (reminder.sentAt) {
        const d = new Date(reminder.sentAt);
        if (!isNaN(d.getTime())) {
          const timePart = window.Clinic.utils.formatTime12h(
            String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
          );
          const isSentToday = d.toDateString() === new Date().toDateString();
          const sentLabel = isSentToday
            ? `Today at ${timePart}`
            : `${d.toLocaleDateString('en-MY', { day: '2-digit', month: 'short' })}, ${timePart}`;
          sentTimeDisplay = `<small class="d-block text-muted" style="font-size: 0.72rem; margin-top: 2px;">${sentLabel}</small>`;
        }
      }
      statusBadge = `
        <span class="badge rounded-pill bg-success-subtle text-success border border-success border-opacity-25 px-2.5 py-1 fw-bold">
          <i class="bi bi-check-circle-fill me-1"></i> Sent
        </span>
        ${sentTimeDisplay}
      `;
      actionHtml = phoneValid
        ? `<a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn-resend send-wa-link" data-id="${reminder.id}" data-patient="${escapeHtml(reminder.patientName)}" title="Resend message via WhatsApp">
            <i class="bi bi-arrow-clockwise"></i> Resend
          </a>`
        : `<a href="#" class="btn-resend send-wa-link opacity-50" data-invalid-phone="true" aria-disabled="true" title="Missing or invalid phone number">
            <i class="bi bi-exclamation-circle"></i> Invalid Phone
          </a>`;
    } else {
      statusBadge = `
        <span class="badge rounded-pill bg-warning-subtle text-warning border border-warning border-opacity-25 px-2.5 py-1 fw-bold">
          <i class="bi bi-clock me-1"></i> Pending
        </span>
      `;
      actionHtml = phoneValid
        ? `<a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn-send-whatsapp send-wa-link" data-id="${reminder.id}" data-patient="${escapeHtml(reminder.patientName)}">
            <i class="bi bi-whatsapp"></i> Send WhatsApp
          </a>`
        : `<a href="#" class="btn-send-whatsapp send-wa-link opacity-50" data-invalid-phone="true" aria-disabled="true" title="Missing or invalid phone number">
            <i class="bi bi-exclamation-circle"></i> Invalid Phone
          </a>`;
    }

    tr.innerHTML = `
      <td style="padding-left: 1.5rem;">
        <div class="d-flex align-items-center">
          <div class="bg-light rounded-circle p-2 me-3 text-secondary d-flex justify-content-center align-items-center shrink-0" style="width:36px;height:36px;">
            <i class="bi bi-person"></i>
          </div>
          <div>
            <span class="fw-bold text-dark d-block">${escapeHtml(reminder.patientName)}</span>
          </div>
        </div>
      </td>
      <td class="text-muted align-middle font-monospace" style="font-size: 0.85rem;">${escapeHtml(reminder.phone)}</td>
      <td class="align-middle">
        <div class="d-flex flex-column">
          <div class="d-flex align-items-center gap-1.5 mb-0.5">
            ${isTomorrow ? '<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.68rem; padding: 1px 6px;">Tomorrow</span>' : ''}
            <span class="fw-bold text-dark" style="font-size: 0.88rem;">${dateFormatted}</span>
          </div>
          <span class="text-muted small"><i class="bi bi-clock me-1 text-slate-400"></i>${timeFormatted}</span>
        </div>
      </td>
      <td class="align-middle text-center">
        <div class="d-inline-flex align-items-center gap-1.5 justify-content-center">
          <button class="btn btn-sm btn-light border d-inline-flex align-items-center gap-1 preview-msg-btn" data-msg="${encodeURIComponent(reminder.message)}" data-id="${reminder.id}" data-phone="${cleanPhone}">
            <i class="bi bi-eye text-primary"></i> Preview
          </button>
          <button class="btn btn-sm btn-light border d-inline-flex align-items-center justify-content-center edit-msg-btn" data-msg="${encodeURIComponent(reminder.message)}" data-id="${reminder.id}" data-apptid="${reminder.appointmentId}" style="width: 32px; height: 32px; padding: 0;">
            <i class="bi bi-pencil text-secondary"></i>
          </button>
        </div>
      </td>
      <td class="align-middle text-center status-cell">
        ${statusBadge}
      </td>
      <td class="align-middle text-center action-cell" style="padding-right: 1.5rem;">
        ${actionHtml}
      </td>
    `;

    tbody.appendChild(tr);
  });

  bindTableEvents();
}

function bindTableEvents() {
  // Bind Send WhatsApp / Resend links to track status (with E1 phone validation)
  document.querySelectorAll('.send-wa-link').forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.currentTarget.getAttribute('data-invalid-phone') === 'true') {
        e.preventDefault();
        if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
          window.Clinic.app.showToast('Invalid Phone Number', 'Missing or invalid phone number.', 'danger');
        }
        return;
      }
      const id = e.currentTarget.getAttribute('data-id');
      const patientName = e.currentTarget.getAttribute('data-patient');
      markReminderAsSent(id, patientName);
    });
  });

  // Bind Preview buttons
  document.querySelectorAll('.preview-msg-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const msg = decodeURIComponent(e.currentTarget.getAttribute('data-msg'));
      const cleanPhone = e.currentTarget.getAttribute('data-phone');
      const id = e.currentTarget.getAttribute('data-id');
      const tr = e.currentTarget.closest('tr');
      const patientName = tr.querySelector('.fw-bold').innerText;
      const patientPhone = tr.querySelectorAll('td')[1].innerText;

      activePreviewReminder = { id: id, patientName: patientName };

      document.getElementById('previewMessageContent').innerText = msg;
      document.getElementById('previewPatientName').innerText = patientName;
      document.getElementById('previewPatientPhone').innerText = patientPhone;

      const now = new Date();
      const timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      document.getElementById('previewTimestamp').innerText = window.Clinic.utils.formatTime12h(timeStr);

      const waBtn = document.getElementById('previewWaLink');
      if (waBtn) {
        if (isValidWaPhone(cleanPhone)) {
          waBtn.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
          waBtn.removeAttribute('data-invalid-phone');
          waBtn.classList.remove('opacity-50');
        } else {
          waBtn.href = '#';
          waBtn.setAttribute('data-invalid-phone', 'true');
          waBtn.classList.add('opacity-50');
        }
      }

      const modalEl = document.getElementById('messagePreviewModal');
      const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
      modal.show();
    });
  });

  // Bind Edit buttons
  document.querySelectorAll('.edit-msg-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const msg = decodeURIComponent(e.currentTarget.getAttribute('data-msg'));
      const id = e.currentTarget.getAttribute('data-id');
      const apptId = e.currentTarget.getAttribute('data-apptid');

      // Find the active reminder object so Reset BM / Reset EN can access all clinical details
      const remindersList = getUpcomingRemindersList();
      activeEditingReminder = remindersList.find(r => 
        String(r.id) === String(id) || 
        String(r.appointmentId) === String(apptId) ||
        (id && String(r.id).replace(/\D/g, '') === String(id).replace(/\D/g, ''))
      ) || null;

      editMessageResetLang = null;
      document.getElementById('editMessageContent').value = msg;
      document.getElementById('editMessageId').value = id;
      document.getElementById('editApptId').value = apptId;

      const modalEl = document.getElementById('editMessageModal');
      const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
      modal.show();
    });
  });
}

function initReminders() {
  // Sync Language Toggle buttons
  const langBM = document.getElementById('langBM');
  const langEN = document.getElementById('langEN');

  function updateLangUI() {
    if (langBM && langEN) {
      if (currentLang === 'en') {
        langEN.classList.add('active');
        langBM.classList.remove('active');
      } else {
        langBM.classList.add('active');
        langEN.classList.remove('active');
      }
    }
  }

  function applyLanguageToAllReminders(lang) {
    const stored = getStoredReminders();
    const list = getUpcomingRemindersList(true);
    list.forEach(r => {
      const rId = r.id;
      const cleanId = String(rId).replace(/\D/g, '');
      const isCustomized = !!r.isCustomized || (stored[rId] && stored[rId].isCustomized) || (stored[cleanId] && stored[cleanId].isCustomized);
      if (!isCustomized) {
        const fresh = generateReminderMessage(r, lang, r.message);
        if (fresh) {
          stored[rId] = { ...(stored[rId] || {}), message: fresh, lang: lang };
          if (cleanId) stored[cleanId] = { ...(stored[cleanId] || {}), message: fresh, lang: lang };
          if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.reminders)) {
            window.SERVER_DATA.reminders.forEach(sr => {
              if (String(sr.reminder_id) === String(rId) || String(sr.reminder_id) === String(cleanId) ||
                  String(sr.id) === String(rId) || String(sr.id) === String(cleanId)) {
                sr.message = fresh;
                sr.lang = lang;
              }
            });
          }
        }
      }
    });
    setStoredReminders(stored);
  }

  if (langBM) {
    langBM.addEventListener('click', () => {
      if (currentLang === 'bm') return;
      currentLang = 'bm';
      localStorage.setItem('kpst.v1.reminder_lang', 'bm');
      updateLangUI();
      applyLanguageToAllReminders('bm');
      renderRemindersTable();
      if (window.Clinic.app && window.Clinic.app.showToast) {
        window.Clinic.app.showToast('Language Updated', 'Reminder templates switched to Bahasa Melayu.', 'info');
      }
    });
  }

  if (langEN) {
    langEN.addEventListener('click', () => {
      if (currentLang === 'en') return;
      currentLang = 'en';
      localStorage.setItem('kpst.v1.reminder_lang', 'en');
      updateLangUI();
      applyLanguageToAllReminders('en');
      renderRemindersTable();
      if (window.Clinic.app && window.Clinic.app.showToast) {
        window.Clinic.app.showToast('Language Updated', 'Reminder templates switched to English.', 'info');
      }
    });
  }

  updateLangUI();

  // Date Filter Group Controls
  const filterBtns = document.querySelectorAll('#dateFilterGroup button');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      currentDateFilter = e.currentTarget.getAttribute('data-filter') || 'all';
      renderRemindersTable();
    });
  });

  // Preview modal's "Open in WhatsApp" button tracks sent status (with E1 guard)
  const previewWaBtn = document.getElementById('previewWaLink');
  if (previewWaBtn) {
    previewWaBtn.addEventListener('click', (e) => {
      if (previewWaBtn.getAttribute('data-invalid-phone') === 'true') {
        e.preventDefault();
        if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
          window.Clinic.app.showToast('Invalid Phone Number', 'Missing or invalid phone number.', 'danger');
        }
        return;
      }
      if (activePreviewReminder) {
        markReminderAsSent(activePreviewReminder.id, activePreviewReminder.patientName);
      }
    });
  }

  // Edit Message Quick Template Reset Buttons (Supports both live MySQL & local reminders)
  const resetBM = document.getElementById('resetTemplateBM');
  const resetEN = document.getElementById('resetTemplateEN');
  const editApptId = document.getElementById('editApptId');
  const editContent = document.getElementById('editMessageContent');

  if (editContent) {
    editContent.addEventListener('input', () => {
      editMessageResetLang = null; // Manual edit marks message as customized
    });
  }

  if (resetBM && editContent) {
    resetBM.addEventListener('click', () => {
      const apptId = editApptId ? editApptId.value : '';
      const id = document.getElementById('editMessageId') ? document.getElementById('editMessageId').value : '';

      let target = activeEditingReminder;
      if (!target) {
        const list = getUpcomingRemindersList();
        target = list.find(r => String(r.id) === String(id) || String(r.appointmentId) === String(apptId));
      }
      if (!target && window.Clinic && window.Clinic.APPOINTMENTS) {
        target = window.Clinic.APPOINTMENTS.find(a => a.id === apptId || String(a.appointment_id) === String(apptId));
      }

      const freshMsg = generateReminderMessage(target, 'bm', editContent.value);
      if (freshMsg) {
        editContent.value = freshMsg;
        editMessageResetLang = 'bm';
        if (window.Clinic.app && window.Clinic.app.showToast) {
          window.Clinic.app.showToast('Template Reset', 'Reset to Bahasa Melayu reminder template.', 'info');
        }
      }
    });
  }

  if (resetEN && editContent) {
    resetEN.addEventListener('click', () => {
      const apptId = editApptId ? editApptId.value : '';
      const id = document.getElementById('editMessageId') ? document.getElementById('editMessageId').value : '';

      let target = activeEditingReminder;
      if (!target) {
        const list = getUpcomingRemindersList();
        target = list.find(r => String(r.id) === String(id) || String(r.appointmentId) === String(apptId));
      }
      if (!target && window.Clinic && window.Clinic.APPOINTMENTS) {
        target = window.Clinic.APPOINTMENTS.find(a => a.id === apptId || String(a.appointment_id) === String(apptId));
      }

      const freshMsg = generateReminderMessage(target, 'en', editContent.value);
      if (freshMsg) {
        editContent.value = freshMsg;
        editMessageResetLang = 'en';
        if (window.Clinic.app && window.Clinic.app.showToast) {
          window.Clinic.app.showToast('Template Reset', 'Reset to English reminder template.', 'info');
        }
      }
    });
  }

  // Edit Message Form Submission
  const editForm = document.getElementById('editMessageForm');
  if (editForm) {
    editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('editMessageId').value;
      const cleanId = String(id).replace(/\D/g, '');
      const newMsg = document.getElementById('editMessageContent').value.trim();

      if (id && newMsg) {
        const isCustomizedFlag = editMessageResetLang === null;
        const chosenLang = editMessageResetLang || (activeEditingReminder && activeEditingReminder.lang) || currentLang || 'bm';

        // 1. Update in local storage
        const stored = getStoredReminders();
        stored[id] = {
          ...(stored[id] || {}),
          message: newMsg,
          lang: chosenLang,
          isCustomized: isCustomizedFlag
        };
        if (cleanId) {
          stored[cleanId] = {
            ...(stored[cleanId] || {}),
            message: newMsg,
            lang: chosenLang,
            isCustomized: isCustomizedFlag
          };
        }
        setStoredReminders(stored);

        // 2. Update active in-memory object & SERVER_DATA
        if (activeEditingReminder) {
          activeEditingReminder.message = newMsg;
          activeEditingReminder.lang = chosenLang;
          activeEditingReminder.isCustomized = isCustomizedFlag;
        }
        if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.reminders)) {
          window.SERVER_DATA.reminders.forEach(r => {
            if (String(r.reminder_id) === String(id) || String(r.reminder_id) === String(cleanId) ||
                String(r.id) === String(id) || String(r.id) === String(cleanId)) {
              r.message = newMsg;
              r.lang = chosenLang;
              r.is_customized = isCustomizedFlag;
            }
          });
        }

        // 3. Close modal & re-render table
        const modalEl = document.getElementById('editMessageModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();

        renderRemindersTable();

        // 4. Asynchronously persist message, lang & is_customized flag to MySQL backend
        try {
          const origin = window.location.origin;
          const path = window.location.pathname;
          const baseUrl = origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];
          const csrfMeta = document.querySelector('meta[name="csrf-token"]');
          const csrfToken = csrfMeta ? csrfMeta.content : '';

          fetch(baseUrl + '/reminders/' + encodeURIComponent(cleanId || id) + '/message', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({
              message: newMsg,
              lang: chosenLang,
              is_customized: isCustomizedFlag
            })
          })
          .then(r => r.json())
          .then(d => console.log('[KPSTT MVC] Reminder message updated in MySQL:', d))
          .catch(e => console.warn('[KPSTT MVC] Reminder message sync notice:', e));
        } catch(e) {}

        if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
          window.Clinic.app.showToast('Message Updated', 'WhatsApp template updated for this appointment.', 'success');
        }
      }
    });
  }

  renderRemindersTable();
}

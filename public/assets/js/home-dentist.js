/**
 * Dentist Dashboard - Dynamic Real-time Queue & Consultation Progression
 * Klinik Pergigian Sofea Taman Tas
 * 
 * Implements Idea 1: Operating Hours (9:00 AM - 5:00 PM) Awareness
 * with After-Hours & Daily Clinical Wrap-Up Mode
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.Clinic && window.Clinic.app) {
    if (window.Clinic.app.hydrate) window.Clinic.app.hydrate();
    if (window.Clinic.app.initRoleBadge) window.Clinic.app.initRoleBadge();
    if (window.Clinic.app.initLogout) window.Clinic.app.initLogout();
    if (window.Clinic.app.enforceRole && !window.Clinic.app.enforceRole(['dentist'])) return;
  }

  initDentistDashboard();
});

let searchQuery = '';

function escapeHtml(str) {
  if (window.Clinic && window.Clinic.app && window.Clinic.app.escapeHtml) {
    return window.Clinic.app.escapeHtml(str);
  }
  return String(str || '').replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function parseTimeHHMM(timeStr) {
  if (!timeStr) return 0;
  const parts = String(timeStr).split(':');
  return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
}

function formatTime12h(hhmm) {
  if (window.Clinic && window.Clinic.utils && window.Clinic.utils.formatTime12h) {
    return window.Clinic.utils.formatTime12h(hhmm);
  }
  if (!hhmm) return '';
  const parts = hhmm.split(':');
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  const period = h >= 12 ? 'PM' : 'AM';
  let hour12 = h % 12;
  if (hour12 === 0) hour12 = 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Operating Hours helper:
 * Clinic operates Mon - Sat from 09:00 to 17:00 (closed on Sundays).
 */
function getClinicOperatingState() {
  const now = new Date();
  const day = now.getDay(); // 0 is Sunday
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const OPEN_MINS = 9 * 60;   // 09:00 AM (540 mins)
  const CLOSE_MINS = 17 * 60; // 05:00 PM (1020 mins)

  const isSunday = (day === 0);
  const isOpen = !isSunday && currentMins >= OPEN_MINS && currentMins < CLOSE_MINS;

  return {
    isOpen: isOpen,
    isSunday: isSunday,
    isAfterHours: !isOpen,
    isBeforeOpen: !isSunday && currentMins < OPEN_MINS,
    isAfterClose: !isSunday && currentMins >= CLOSE_MINS,
    currentMins: currentMins
  };
}

function getLoggedInDentistId() {
  if (window.SERVER_DATA && window.SERVER_DATA.dentist && window.SERVER_DATA.dentist.dentist_id) {
    return parseInt(window.SERVER_DATA.dentist.dentist_id, 10);
  }
  return 1;
}

function getLoggedInDentistName() {
  if (window.SERVER_DATA && window.SERVER_DATA.dentist && window.SERVER_DATA.dentist.full_name) {
    return window.SERVER_DATA.dentist.full_name;
  }
  return getLoggedInDentistId() === 2 ? 'Dr. Faizal bin Azman' : 'Dr. Zarul Ikhwan';
}

function getLoggedInDentistRoom() {
  if (window.SERVER_DATA && window.SERVER_DATA.dentist && window.SERVER_DATA.dentist.room) {
    return window.SERVER_DATA.dentist.room;
  }
  const dId = getLoggedInDentistId();
  return dId === 2 ? 'Room 1' : (dId === 1 ? 'Room 2' : 'Room ' + dId);
}

function getAppBaseUrl() {
  const origin = window.location.origin;
  const path = window.location.pathname;
  const isLocalhost = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  return origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];
}

function normalizeAppt(item) {
  if (!item) return null;
  const copy = Object.assign({}, item);
  if (copy.appointment_id && (!copy.patientName || !copy.details)) {
    copy.id = 'appt-' + copy.appointment_id;
    copy.dateISO = String(copy.appointment_date).substring(0, 10);
    copy.time = String(copy.start_time).substring(0, 5);
    copy.endTime = String(copy.end_time || '').substring(0, 5);
    copy.patientName = (copy.patient && copy.patient.full_name) || copy.patientName || 'Patient';
    copy.phone = (copy.patient && copy.patient.phone_number) || copy.phone || '';
    copy.email = (copy.patient && copy.patient.email) || copy.email || '';
    copy.treatmentId = copy.treatment_id;
    copy.details = (copy.treatment && copy.treatment.treatment_name) || copy.details || 'Consultation';
    copy.duration = (copy.treatment && copy.treatment.duration_minutes) || 30;
    copy.status = copy.status || 'Scheduled';
    copy.statusPill = copy.status;
    copy.dentistInitials = (copy.dentist_id === 2 ? 'DF' : 'DZ');
    copy.dentistName = (copy.dentist && copy.dentist.full_name) || getLoggedInDentistName();
  } else {
    if (!copy.dateISO && copy.appointment_date) {
      copy.dateISO = String(copy.appointment_date).substring(0, 10);
    }
    if (!copy.time && copy.start_time) {
      copy.time = String(copy.start_time).substring(0, 5);
    }
    if (!copy.statusPill && copy.status) {
      copy.statusPill = copy.status;
    }
  }
  if (!copy.consultationStartTime && copy.consultation_start_time) {
    const m = String(copy.consultation_start_time).match(/(\d{2}:\d{2})/);
    if (m) copy.consultationStartTime = m[1];
  }
  if (!copy.actualEndTime && copy.actual_end_time) {
    const m2 = String(copy.actual_end_time).match(/(\d{2}:\d{2})/);
    if (m2) copy.actualEndTime = m2[1];
  }
  if (!copy.timingStatus && copy.timing_status) {
    copy.timingStatus = copy.timing_status;
  }
  if (copy.timingDiffMinutes === undefined && copy.timing_diff_minutes !== null && copy.timing_diff_minutes !== undefined) {
    copy.timingDiffMinutes = Number(copy.timing_diff_minutes);
  }
  return copy;
}

function getTodayAppointmentsForDoctor() {
  let list = [];
  if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.todayAppointments)) {
    list = window.SERVER_DATA.todayAppointments;
  } else if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.appointments)) {
    list = window.SERVER_DATA.appointments;
  } else if (window.Clinic && Array.isArray(window.Clinic.APPOINTMENTS)) {
    list = window.Clinic.APPOINTMENTS;
  }

  const today = window.Clinic && window.Clinic.utils ? window.Clinic.utils.todayDate() : new Date();
  const todayISO = window.Clinic && window.Clinic.utils ? window.Clinic.utils.toDateISO(today) : today.toISOString().split('T')[0];

  const normalized = list.map(normalizeAppt).filter(Boolean);
  const currentDocId = getLoggedInDentistId();

  // Return appointments for current doctor for today
  return normalized.filter(a => {
    const isToday = (a.dateISO === todayISO || (a.appointment_date && String(a.appointment_date).substring(0, 10) === todayISO));
    const docId = parseInt(a.dentist_id || (a.dentist ? a.dentist.dentist_id : (a.dentistInitials === 'DF' ? 2 : 1)), 10);
    const isDoctor = (docId === currentDocId);
    return isToday && isDoctor;
  });
}

/**
 * Calculates live consultation progression, elapsed minutes, and overrun
 */
function getConsultationTiming(appt) {
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const duration = appt.duration || (window.Clinic && window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[appt.treatmentId]?.duration) || 60;

  // Use consultationStartTime if recorded, otherwise fallback to appointment time
  let startHHMM = appt.consultationStartTime || appt.time || '12:00';
  let startMins = parseTimeHHMM(startHHMM);

  let elapsed = currentMins - startMins;

  // If session appears > 180 min or negative, provide a realistic active duration
  if (elapsed < 0 || elapsed > 180) {
    elapsed = 24;
  }

  const remaining = Math.max(0, duration - elapsed);
  const isOverrun = elapsed > duration;
  const overrunMins = isOverrun ? (elapsed - duration) : 0;

  return {
    startHHMM,
    startTimeFormatted: formatTime12h(startHHMM),
    elapsed,
    remaining,
    duration,
    isOverrun,
    overrunMins
  };
}

/**
 * Determines dynamic real-time status of each appointment in the queue
 */
function getApptRealtimeStatus(appt, clinicState) {
  if (appt.statusPill === 'In Consultation' || appt.statusPill === 'In Progress') {
    // If clinic is already closed for the day, active consultation cannot physically be ongoing
    if (clinicState.isAfterHours) {
      return {
        status: 'unclosed',
        badgeText: 'PAST DUE (UNCLOSED)',
        badgeClass: 'text-amber-800 bg-amber-50 border-amber-300 font-bold',
        pillClass: 'bg-amber-500',
        actionType: 'unclosed-actions',
        subtext: 'Scheduled 12:00 PM • Unclosed checkout'
      };
    }

    return {
      status: 'in-session',
      badgeText: 'IN SESSION',
      badgeClass: 'text-blue-700 bg-blue-50 border-blue-200 font-bold',
      pillClass: 'bg-blue-500',
      actionType: 'complete',
      subtext: `In ${getLoggedInDentistRoom()} with ${getLoggedInDentistName()}`
    };
  }

  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const slotMins = parseTimeHHMM(appt.time);
  const diff = currentMins - slotMins;

  // If clinic is closed for the day
  if (clinicState.isAfterHours) {
    return {
      status: 'unclosed',
      badgeText: 'PAST DUE',
      badgeClass: 'text-amber-800 bg-amber-50 border-amber-300 font-bold',
      pillClass: 'bg-amber-500',
      actionType: 'unclosed-actions',
      subtext: `Slot passed (${formatTime12h(appt.time)})`
    };
  }

  // During operating hours:
  if (diff > 15) {
    const overdueMins = Math.min(diff, 120);
    const overdueText = overdueMins >= 60 
      ? `${Math.floor(overdueMins / 60)}h ${overdueMins % 60}m overdue`
      : `${overdueMins}m overdue`;

    return {
      status: 'overdue',
      badgeText: 'DELAYED',
      badgeClass: 'text-amber-800 bg-amber-50 border-amber-300 font-bold',
      pillClass: 'bg-amber-500',
      actionType: 'call',
      subtext: overdueText
    };
  } else if (Math.abs(diff) <= 15) {
    return {
      status: 'current',
      badgeText: 'READY NOW',
      badgeClass: 'text-emerald-800 bg-emerald-50 border-emerald-300 font-bold',
      pillClass: 'bg-emerald-500',
      actionType: 'call',
      subtext: 'Current slot • In lobby'
    };
  } else {
    const untilMins = Math.abs(diff);
    const untilStr = untilMins >= 60 
      ? `in ${Math.floor(untilMins / 60)}h ${untilMins % 60}m` 
      : `in ${untilMins}m`;

    return {
      status: 'upcoming',
      badgeText: 'UPCOMING',
      badgeClass: 'text-slate-600 bg-slate-100 border-slate-200',
      pillClass: 'bg-slate-400',
      actionType: 'call',
      subtext: untilStr
    };
  }
}

/**
 * Ticks the real-time digital clock in header with clinic status
 */
function updateLiveClock() {
  const clockEl = document.getElementById('liveClockTime');
  const clockBadge = document.getElementById('liveClockBadge');
  const now = new Date();
  const state = getClinicOperatingState();

  const timeFormatted = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  if (clockEl) {
    clockEl.textContent = timeFormatted;
  }

  if (clockBadge) {
    if (state.isOpen) {
      clockBadge.innerHTML = `
        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span class="font-mono text-[12px] font-bold" id="liveClockTime">${timeFormatted}</span>
        <span class="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider pl-1 border-l border-slate-200">Live</span>
      `;
      clockBadge.title = 'Clinic Operating Hours (9:00 AM – 5:00 PM)';
    } else {
      const closedLabel = state.isSunday ? 'Sunday' : 'Closed';
      clockBadge.innerHTML = `
        <span class="w-2 h-2 rounded-full bg-amber-400"></span>
        <span class="font-mono text-[12px] font-bold" id="liveClockTime">${timeFormatted}</span>
        <span class="text-[10px] text-amber-600 font-semibold uppercase tracking-wider pl-1 border-l border-slate-200">${closedLabel}</span>
      `;
      clockBadge.title = 'Clinic is currently closed (Operating hours: 9:00 AM – 5:00 PM)';
    }
  }

  const headerDateText = document.getElementById('headerDateText');
  if (headerDateText) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    headerDateText.textContent = `Here is your daily clinical overview for ${now.toLocaleDateString('en-US', options)}.`;
  }
}

function renderDashboard() {
  // Sync latest appointments from memory/storage
  const allToday = getTodayAppointmentsForDoctor();
  const clinicState = getClinicOperatingState();

  // Filter by search query if typed (matches patient name, treatment, phone, or appointment ID)
  const appts = allToday.filter(a => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const name = (a.patientName || '').toLowerCase();
    const details = (a.details || String(a.treatmentId || '')).toLowerCase();
    const phone = (a.phone || '').toLowerCase();
    const idStr = String(a.appointment_id || a.id || '').toLowerCase();
    return name.includes(q) || details.includes(q) || phone.includes(q) || idStr.includes(q);
  });

  // Check active calling event waiting for admin approval
  let callingId = null;
  let callingEvent = null;
  try {
    const storedCall = localStorage.getItem('kpst.v1.patient_call_event');
    if (storedCall) {
      callingEvent = JSON.parse(storedCall);
      // Valid within 30 minutes
      if (Date.now() - (callingEvent.timestamp || 0) < 30 * 60 * 1000) {
        callingId = callingEvent.apptId;
      } else {
        localStorage.removeItem('kpst.v1.patient_call_event');
        localStorage.removeItem('kpst.v1.calling_patient_id');
      }
    }
  } catch (e) {}

  const completed = allToday.filter(a => a.statusPill === 'Completed');
  const pending = allToday.filter(a => a.statusPill !== 'Completed' && a.statusPill !== 'Canceled' && a.statusPill !== 'Cancelled' && a.statusPill !== 'No-Show');
  
  // During active consultation, find patient in consultation or in progress (not currently waiting for admin check-in)
  const inConsult = allToday.find(a => (a.statusPill === 'In Consultation' || a.statusPill === 'In Progress' || a.status === 'In Progress' || a.status === 'In Consultation') && (!callingId || String(a.id) !== String(callingId)));

  // Patient called by dentist, waiting for admin approval
  const callingAppt = callingId ? allToday.find(a => (String(a.id) === String(callingId) || (callingEvent && a.patientName === callingEvent.patientName)) && a.statusPill !== 'Completed') : null;

  // Update Stat Counters
  const statTotal = document.getElementById('statTotalPatients');
  const statCompleted = document.getElementById('statCompletedPatients');
  const statPending = document.getElementById('statPendingPatients');
  const statTotalSubtext = document.getElementById('statTotalSubtext');
  const statCompletedSubtext = document.getElementById('statCompletedSubtext');
  const statPendingSubtext = document.getElementById('statPendingSubtext');

  const activeScheduledCount = allToday.filter(a => a.statusPill !== 'Canceled' && a.statusPill !== 'Cancelled' && a.statusPill !== 'No-Show').length;
  const canceledCount = allToday.length - activeScheduledCount;

  if (statTotal) statTotal.textContent = allToday.length;
  if (statTotalSubtext) {
    statTotalSubtext.textContent = canceledCount > 0 
      ? `${activeScheduledCount} Active • ${canceledCount} Canceled` 
      : `${getLoggedInDentistName()} Clinical Schedule`;
  }

  if (statCompleted) statCompleted.textContent = completed.length;
  if (statCompletedSubtext) {
    const pct = activeScheduledCount > 0 ? Math.round((completed.length / activeScheduledCount) * 100) : 0;
    statCompletedSubtext.textContent = `${pct}% completed today`;
  }

  if (statPending) statPending.textContent = pending.length;
  if (statPendingSubtext) {
    if (inConsult) {
      statPendingSubtext.textContent = `1 in session • ${Math.max(0, pending.length - 1)} in queue`;
    } else if (callingAppt) {
      statPendingSubtext.textContent = `1 waiting admin approval • ${Math.max(0, pending.length - 1)} in queue`;
    } else if (clinicState.isAfterHours) {
      statPendingSubtext.textContent = pending.length > 0 
        ? `${pending.length} unclosed checkout${pending.length > 1 ? 's' : ''}` 
        : `All procedures closed`;
    } else {
      statPendingSubtext.textContent = `${pending.length} waiting in lobby`;
    }
  }

  // Cards
  const activeCard = document.getElementById('activeConsultationCard');
  const noActiveCard = document.getElementById('noActiveConsultationCard');
  const afterHoursCard = document.getElementById('afterHoursCard');
  const waitingApprovalCard = document.getElementById('waitingApprovalCard');

  // Active consultation takes precedence so dentist can monitor & complete session
  if (inConsult) {
    if (waitingApprovalCard) waitingApprovalCard.classList.add('hidden');
    if (afterHoursCard) afterHoursCard.classList.add('hidden');
    if (noActiveCard) noActiveCard.classList.add('hidden');
    if (activeCard) activeCard.classList.remove('hidden');

    const activeName = document.getElementById('activePatientName');
    const activeDetail = document.getElementById('activePatientDetail');
    const activeBtnFinish = document.getElementById('btnFinishActiveConsultation');
    const btnOpenActiveChart = document.getElementById('btnOpenActiveChart');
    const elapsedBadge = document.getElementById('consultationElapsedBadge');
    const elapsedText = document.getElementById('consultationElapsedText');
    const overrunBadge = document.getElementById('consultationOverrunBadge');
    const overrunText = document.getElementById('consultationOverrunText');
    const startTimeEl = document.getElementById('activeStartTime');
    const durationEl = document.getElementById('activeDuration');
    const remainingEl = document.getElementById('activeRemainingTime');
    const remainingWrapper = document.getElementById('activeRemainingWrapper');
    const progressBar = document.getElementById('consultationProgressBar');

    const timing = getConsultationTiming(inConsult);

    if (activeName) activeName.textContent = inConsult.patientName;
    if (activeDetail) {
      const treatmentName = inConsult.details || (window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[inConsult.treatmentId]?.name) || inConsult.treatmentId || 'Consultation';
      activeDetail.textContent = `${treatmentName} • ${getLoggedInDentistRoom()} • Scheduled ${formatTime12h(inConsult.time)}`;
    }

    if (startTimeEl) startTimeEl.textContent = timing.startTimeFormatted;
    if (durationEl) durationEl.textContent = `${timing.duration} min`;
    if (elapsedText) elapsedText.textContent = `${timing.elapsed} mins`;

    // Dynamic Consultation Progress Bar calculation (Red overrun alert per UC-10)
    if (progressBar) {
      const dur = Math.max(1, timing.duration || 30);
      const pct = Math.min(100, Math.max(5, Math.round((timing.elapsed / dur) * 100)));
      progressBar.style.width = `${pct}%`;
      if (timing.isOverrun) {
        progressBar.className = 'h-full bg-rose-500 rounded-full transition-all duration-500';
      } else {
        progressBar.className = 'h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full transition-all duration-500';
      }
    }

    if (timing.isOverrun) {
      if (overrunBadge) overrunBadge.classList.remove('hidden');
      if (overrunText) overrunText.textContent = `${timing.overrunMins}m`;
      if (remainingWrapper) remainingWrapper.classList.add('hidden');
    } else {
      if (overrunBadge) overrunBadge.classList.add('hidden');
      if (remainingWrapper) remainingWrapper.classList.remove('hidden');
      if (remainingEl) remainingEl.textContent = `${timing.remaining}m remaining`;
    }

    if (btnOpenActiveChart) {
      btnOpenActiveChart.onclick = () => {
        try { sessionStorage.setItem('selectedApptId', inConsult.id); } catch (e) {}
      };
    }

    if (activeBtnFinish) {
      activeBtnFinish.onclick = () => updatePatientStatus(inConsult.id, 'Completed');
    }

  // =========================================================================
  // STATE 1: WAITING FOR ADMIN APPROVAL (Patient called into Room 2)
  // =========================================================================
  } else if (callingAppt) {
    if (activeCard) activeCard.classList.add('hidden');
    if (afterHoursCard) afterHoursCard.classList.add('hidden');
    if (noActiveCard) noActiveCard.classList.add('hidden');
    if (waitingApprovalCard) waitingApprovalCard.classList.remove('hidden');

    const waitingNameEl = document.getElementById('waitingApprovalPatientName');
    const waitingSubtextEl = document.getElementById('waitingApprovalSubtext');
    const btnCancelCall = document.getElementById('btnCancelPatientCall');
    const btnForceStart = document.getElementById('btnForceStartConsultation');

    if (waitingNameEl) waitingNameEl.textContent = callingAppt.patientName;
    if (waitingSubtextEl) {
      const treatmentName = callingAppt.details || (window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[callingAppt.treatmentId]?.name) || callingAppt.treatmentId || 'Consultation';
      waitingSubtextEl.innerHTML = `Called <strong class="text-slate-900">${escapeHtml(callingAppt.patientName)}</strong> (${escapeHtml(treatmentName)} • ${formatTime12h(callingAppt.time)}). Alert sent to Front Desk — waiting for admin to check in &amp; send patient into ${escapeHtml(getLoggedInDentistRoom())}.`;
    }

    if (btnCancelCall) {
      btnCancelCall.onclick = () => cancelPatientCall(callingAppt.id);
    }
    if (btnForceStart) {
      btnForceStart.onclick = () => {
        if ((callingAppt.statusPill === 'Scheduled' || callingAppt.status === 'Scheduled')) {
          if (!confirm('Patient has not been checked in at Reception yet. Start consultation anyway?')) {
            return;
          }
        }
        try {
          localStorage.removeItem('kpst.v1.patient_call_event');
          localStorage.removeItem('kpst.v1.calling_patient_id');
        } catch (e) {}
        updatePatientStatus(callingAppt.id, 'In Progress');
      };
    }

  // =========================================================================
  // STATE 2: AFTER-HOURS / CLINIC CLOSED (When no patient is in consultation)
  // =========================================================================
  } else if (clinicState.isAfterHours) {
    if (waitingApprovalCard) waitingApprovalCard.classList.add('hidden');
    if (activeCard) activeCard.classList.add('hidden');
    if (noActiveCard) noActiveCard.classList.add('hidden');
    if (afterHoursCard) afterHoursCard.classList.remove('hidden');

    const iconWrapper = document.getElementById('afterHoursIconWrapper');
    const unclosedTag = document.getElementById('afterHoursUnclosedTag');
    const unclosedCountEl = document.getElementById('afterHoursUnclosedCount');
    const headline = document.getElementById('afterHoursHeadline');
    const subtext = document.getElementById('afterHoursSubtext');
    const actionContainer = document.getElementById('afterHoursActionContainer');
    const pillText = document.getElementById('afterHoursPillText');

    if (pillText) {
      pillText.textContent = clinicState.isSunday ? 'Sunday Closed' : 'After Hours';
    }

    if (clinicState.isSunday) {
      if (afterHoursCard) {
        afterHoursCard.className = 'p-4 bg-white text-slate-800 rounded-xl shadow-xs flex items-center justify-between border border-slate-200/90 border-l-4 border-l-slate-400 transition';
      }
      if (iconWrapper) {
        iconWrapper.className = 'w-11 h-11 rounded-xl bg-slate-100 text-slate-600 border border-slate-200/80 flex items-center justify-center shrink-0';
        iconWrapper.innerHTML = `
          <svg class="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
        `;
      }
      if (unclosedTag) unclosedTag.classList.add('hidden');
      if (headline) headline.textContent = `Clinic Closed Today (Sunday)`;
      if (subtext) subtext.textContent = `Klinik Pergigian Sofea is closed on Sundays. The clinic reopens tomorrow (Monday) at 9:00 AM.`;
      if (actionContainer) {
        actionContainer.innerHTML = `
          <a href="${getAppBaseUrl()}/dentist" class="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition shadow-xs flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            View Tomorrow's Schedule
          </a>
        `;
      }
    } else if (pending.length > 0) {
      // Unclosed appointments remain from earlier today (e.g. Tan Mei Ling at 12:00 PM)
      const unclosed = pending[0];
      const unclosedTime = formatTime12h(unclosed.time);
      const unclosedTreatment = unclosed.details || (window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[unclosed.treatmentId]?.name) || 'Consultation';

      if (afterHoursCard) {
        afterHoursCard.className = 'p-4 bg-amber-50/20 text-slate-800 rounded-xl shadow-xs flex items-center justify-between border border-amber-200/90 border-l-4 border-l-amber-500 transition';
      }

      if (iconWrapper) {
        iconWrapper.className = 'w-11 h-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0';
        iconWrapper.innerHTML = `
          <svg class="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        `;
      }

      if (unclosedTag) unclosedTag.classList.remove('hidden');
      if (unclosedCountEl) unclosedCountEl.textContent = pending.length;
      if (headline) headline.textContent = `Daily Clinical Wrap-Up • Action Required`;
      if (subtext) {
        subtext.innerHTML = `
          <strong class="text-slate-900 font-semibold">${escapeHtml(unclosed.patientName)}</strong> (${escapeHtml(unclosedTreatment)} • ${unclosedTime}) was scheduled today but was not checked out before 5:00 PM closing.
        `;
      }
      if (actionContainer) {
        actionContainer.innerHTML = `
          <button class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs transition flex items-center gap-1.5 shadow-xs btn-quick-close" data-id="${unclosed.id}">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
            Complete Checkout
          </button>
          <button class="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium rounded-lg text-xs transition shadow-xs btn-quick-noshow" data-id="${unclosed.id}">
            Mark No-Show
          </button>
        `;
      }
    } else {
      // All appointments for today have been attended/closed
      if (afterHoursCard) {
        afterHoursCard.className = 'p-4 bg-white text-slate-800 rounded-xl shadow-xs flex items-center justify-between border border-slate-200/90 border-l-4 border-l-blue-600 transition';
      }
      if (iconWrapper) {
        iconWrapper.className = 'w-11 h-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center shrink-0';
        iconWrapper.innerHTML = `
          <svg class="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        `;
      }
      if (unclosedTag) unclosedTag.classList.add('hidden');
      if (headline) headline.textContent = `Daily Clinical Wrap-Up • Session Closed`;
      if (subtext) {
        subtext.textContent = `Clinic operating hours ended at 5:00 PM. All ${completed.length} scheduled procedures for today have concluded.`;
      }
      if (actionContainer) {
        actionContainer.innerHTML = `
          <a href="${getAppBaseUrl()}/past-records" class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs transition shadow-xs flex items-center gap-2">
            <svg class="w-4 h-4 text-blue-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            View Full History
          </a>
        `;
      }
    }

  // =========================================================================
  // STATE 3: CLINIC OPEN & ROOM READY FOR NEXT PATIENT
  // =========================================================================
  } else {
    if (waitingApprovalCard) waitingApprovalCard.classList.add('hidden');
    if (afterHoursCard) afterHoursCard.classList.add('hidden');
    if (activeCard) activeCard.classList.add('hidden');
    if (noActiveCard) noActiveCard.classList.remove('hidden');

    const headline = document.getElementById('readyRoomHeadline');
    const subtext = document.getElementById('readyRoomSubtext');
    const actionContainer = document.getElementById('readyRoomActionContainer');

    const visiblePending = appts.filter(a => a.statusPill !== 'Completed' && a.statusPill !== 'Canceled' && a.statusPill !== 'Cancelled' && a.statusPill !== 'No-Show');

    if (allToday.length === 0) {
      if (headline) headline.textContent = `No appointments scheduled for today.`;
      if (subtext) subtext.textContent = `No appointments scheduled for today. Room is ready for walk-ins.`;
      if (actionContainer) {
        actionContainer.innerHTML = `
          <span class="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1">
            <i class="fa-solid fa-door-open"></i> Room Ready
          </span>
        `;
      }
    } else if (visiblePending.length > 0) {
      const nextAppt = visiblePending[0];
      const nextTime = formatTime12h(nextAppt.time);
      const nextTreatment = nextAppt.details || (window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[nextAppt.treatmentId]?.name) || 'Consultation';

      if (headline) headline.textContent = `Ready for Next Consultation`;
      if (subtext) subtext.innerHTML = `Next patient in queue: <strong class="text-slate-800">${escapeHtml(nextAppt.patientName)}</strong> (${escapeHtml(nextTreatment)} • ${nextTime})`;
      if (actionContainer) {
        actionContainer.innerHTML = `
          <button class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm btn-call-appt" data-id="${nextAppt.id}" style="background-color: #2563eb !important; color: #ffffff !important; font-weight: 700 !important;">
            <i class="fa-solid fa-bell"></i> Call Patient
          </button>
        `;
      }
    } else {
      if (headline) headline.textContent = `All Consultations Completed for Today`;
      if (subtext) subtext.textContent = `All scheduled patients for ${getLoggedInDentistName()} today have been attended to.`;
      if (actionContainer) {
        actionContainer.innerHTML = `
          <span class="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1">
            <i class="fa-solid fa-circle-check"></i> Queue Clear
          </span>
        `;
      }
    }
  }

  // =========================================================================
  // Pending Queue List Rendering
  // =========================================================================
  const pendingList = document.getElementById('pendingQueueList');
  const pendingBadge = document.getElementById('pendingBadge');
  const visiblePending = appts.filter(a => a.statusPill !== 'Completed' && a.statusPill !== 'Canceled' && a.statusPill !== 'Cancelled' && a.statusPill !== 'No-Show');

  if (pendingBadge) {
    pendingBadge.textContent = `${pending.length} WAITING`;
  }

  if (pendingList) {
    pendingList.innerHTML = '';
    if (visiblePending.length === 0) {
      const emptyMsg = searchQuery
        ? 'No matching patients found in today\'s queue.'
        : (allToday.length === 0 ? 'No appointments scheduled for today. Room is ready for walk-ins.' : 'No pending patients in queue');
      pendingList.innerHTML = `<li class="p-6 text-center text-xs text-slate-400"><i class="fa-solid ${searchQuery ? 'fa-magnifying-glass text-slate-400' : 'fa-circle-check text-emerald-500'} me-1"></i> ${emptyMsg}</li>`;
    } else {
      visiblePending.forEach(appt => {
        const rt = getApptRealtimeStatus(appt, clinicState);
        const timeDisplay = formatTime12h(appt.time);
        const treatmentName = appt.details || (window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[appt.treatmentId]?.name) || appt.treatmentId || 'Consultation';
        const isAwaitingAdmin = callingAppt && (String(appt.id) === String(callingAppt.id) || appt.patientName === callingAppt.patientName);
        const isInConsult = !isAwaitingAdmin && (appt.statusPill === 'In Consultation' || appt.statusPill === 'In Progress' || appt.status === 'In Progress' || appt.status === 'In Consultation');
        const isCheckedInWaiting = (appt.statusPill === 'Waiting' || appt.status === 'Waiting');

        const li = document.createElement('li');
        if (isInConsult) {
          li.className = 'p-4 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between bg-blue-50/70 border border-blue-200 rounded-xl my-1 shadow-xs queue-item-row';
        } else if (isAwaitingAdmin) {
          li.className = 'p-4 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between bg-amber-50/70 border border-amber-300 rounded-xl my-1 shadow-xs queue-item-row';
        } else {
          li.className = 'p-4 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between queue-item-row';
        }
        li.dataset.apptId = appt.id;

        let badgeStatusClass = rt.badgeClass;
        let badgeStatusText = rt.badgeText;
        let badgeSubtext = rt.subtext;

        if (!isInConsult && !isAwaitingAdmin) {
          if (isCheckedInWaiting) {
            badgeStatusText = 'CHECKED IN';
            badgeStatusClass = 'text-amber-800 bg-amber-50 border-amber-300 font-bold';
            badgeSubtext = 'Waiting in lobby';
          } else {
            badgeStatusText = 'SCHEDULED';
            badgeStatusClass = 'text-sky-700 bg-sky-50 border-sky-200 font-semibold';
          }
        }
        
        let actionsHtml = '';
        if (isInConsult) {
          badgeStatusText = 'IN SESSION';
          badgeStatusClass = 'text-blue-700 bg-blue-50 border-blue-200 font-bold';
          badgeSubtext = `In ${getLoggedInDentistRoom()} with ${getLoggedInDentistName()}`;
          actionsHtml = `
            <button class="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition shadow-xs flex items-center gap-1.5 btn-complete-appt" data-id="${appt.id}" style="background-color: #16a34a !important; color: #ffffff !important; font-weight: 700 !important;" title="Mark procedure completed">
              <i class="fa-solid fa-check"></i> Complete
            </button>
            <a href="${getAppBaseUrl()}/dentist" class="p-1.5 text-slate-400 hover:text-blue-600 transition btn-patient-chart" data-id="${appt.id}" title="Open patient chart & calendar">
              <i class="fa-solid fa-calendar-check"></i>
            </a>
          `;
        } else if (isAwaitingAdmin) {
          badgeStatusText = 'WAITING ADMIN';
          badgeStatusClass = 'text-amber-800 bg-amber-100 border-amber-300 font-bold';
          badgeSubtext = 'Alert sent to Front Desk';
          actionsHtml = `
            <button class="px-2.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition shadow-xs flex items-center gap-1 btn-force-start" data-id="${appt.id}" style="background-color: #2563eb !important; color: #ffffff !important; font-weight: 700 !important;" title="Start consultation now">
              <i class="fa-solid fa-play"></i> Start
            </button>
            <button class="px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition border border-slate-200 btn-cancel-call" data-id="${appt.id}" title="Cancel call">
              <i class="fa-solid fa-xmark"></i>
            </button>
            <a href="${getAppBaseUrl()}/dentist" class="p-1.5 text-slate-400 hover:text-blue-600 transition btn-patient-chart" data-id="${appt.id}" title="Open patient chart & calendar">
              <i class="fa-solid fa-calendar-check"></i>
            </a>
          `;
        } else {
          actionsHtml = `
            <button class="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition shadow-xs flex items-center gap-1.5 btn-call-appt" data-id="${appt.id}" style="background-color: #2563eb !important; color: #ffffff !important; font-weight: 700 !important;" title="Call patient to room">
              <i class="fa-solid fa-bell"></i> Call
            </button>
            <button class="px-2.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition shadow-xs flex items-center gap-1 btn-force-start" data-id="${appt.id}" title="Start consultation now">
              <i class="fa-solid fa-play"></i> Start
            </button>
            <button class="px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-lg transition border border-slate-200 btn-noshow-appt" data-id="${appt.id}" title="Mark as No-Show">
              No-Show
            </button>
            <a href="${getAppBaseUrl()}/dentist" class="p-1.5 text-slate-400 hover:text-blue-600 transition btn-patient-chart" data-id="${appt.id}" title="Open patient chart & calendar">
              <i class="fa-solid fa-calendar-check"></i>
            </a>
          `;
        }

        li.innerHTML = `
          <div class="flex-1 min-w-0 pr-3">
            <div class="flex items-center gap-2">
              <p class="font-bold text-sm text-slate-800 uppercase tracking-wide truncate mb-0">${escapeHtml(appt.patientName)}</p>
              ${isInConsult ? `
                <span class="inline-flex items-center gap-1 text-[10px] text-blue-700 font-bold bg-blue-100/90 border border-blue-300 px-2 py-0.5 rounded-full shadow-xs">
                  <span class="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span> IN ROOM
                </span>
              ` : (isAwaitingAdmin ? `
                <span class="inline-flex items-center gap-1 text-[10px] text-amber-800 font-bold bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full shadow-xs">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span> WAITING APPROVAL
                </span>
              ` : '')}
            </div>
            <p class="text-xs font-medium text-slate-500 mt-0.5 truncate">${escapeHtml(treatmentName)}</p>
          </div>
          <div class="text-right shrink-0 flex items-center gap-3">
            <div class="text-right">
              <span class="text-xs font-bold text-slate-700 block">${timeDisplay}</span>
              <span class="text-[10px] ${badgeStatusClass} px-2 py-0.5 rounded border mt-0.5 inline-block">${badgeStatusText}</span>
              <span class="text-[10px] text-slate-400 block mt-0.5">${badgeSubtext}</span>
            </div>
            <div class="flex items-center gap-1.5">
              ${actionsHtml}
            </div>
          </div>
        `;
        li.addEventListener('click', (e) => {
          if (e.target.closest('button') || e.target.closest('a')) return;
          openPatientDetailModal(appt);
        });
        pendingList.appendChild(li);
      });
    }
  }

  // =========================================================================
  // Completed Queue List Rendering
  // =========================================================================
  const completedList = document.getElementById('completedQueueList');
  const completedBadge = document.getElementById('completedBadge');
  const visibleCompleted = appts.filter(a => a.statusPill === 'Completed');

  if (completedBadge) {
    completedBadge.textContent = `${completed.length} DONE`;
  }

  if (completedList) {
    completedList.innerHTML = '';
    if (visibleCompleted.length === 0) {
      const compEmptyMsg = searchQuery
        ? 'No matching patients found in today\'s queue.'
        : 'No completed procedures recorded yet today';
      completedList.innerHTML = `<li class="p-6 text-center text-xs text-slate-400">${compEmptyMsg}</li>`;
    } else {
      visibleCompleted.forEach(appt => {
        const timeDisplay = formatTime12h(appt.time);
        const doneDisplay = appt.actualEndTime ? formatTime12h(appt.actualEndTime) : '';
        const treatmentName = appt.details || (window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[appt.treatmentId]?.name) || appt.treatmentId || 'Consultation';

        let timingPill = '';
        if (appt.timingStatus === 'overrun' && appt.timingDiffMinutes) {
          timingPill = `<span class="text-[10px] text-rose-700 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">+${appt.timingDiffMinutes}m OVERRUN</span>`;
        } else if (appt.timingStatus === 'earlier' && appt.timingDiffMinutes) {
          timingPill = `<span class="text-[10px] text-blue-700 font-bold bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">${Math.abs(appt.timingDiffMinutes)}m EARLY</span>`;
        } else if (appt.timingStatus === 'on-time') {
          timingPill = `<span class="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">ON TIME</span>`;
        }

        const li = document.createElement('li');
        li.className = 'p-4 hover:bg-slate-50 transition cursor-pointer flex items-center justify-between queue-item-row';
        li.innerHTML = `
          <div class="flex-1 min-w-0 pr-3">
            <p class="font-bold text-sm text-slate-800 uppercase tracking-wide truncate mb-0">${escapeHtml(appt.patientName)}</p>
            <p class="text-xs font-medium text-slate-500 mt-0.5 truncate">${escapeHtml(treatmentName)}</p>
            ${appt.notes ? `<p class="text-[11px] text-slate-400 italic mt-0.5 truncate max-w-sm mb-0"><i class="fa-regular fa-note-sticky me-1"></i>${escapeHtml(appt.notes)}</p>` : ''}
          </div>
          <div class="text-right shrink-0">
            <span class="text-xs font-bold text-slate-700 block">${timeDisplay}</span>
            <div class="flex items-center justify-end gap-1 mt-1">
              ${timingPill}
              <span class="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">COMPLETED</span>
            </div>
            ${doneDisplay ? `<span class="text-[10px] text-slate-400 block mt-0.5">Finished ${doneDisplay}</span>` : ''}
          </div>
        `;
        li.addEventListener('click', () => openPatientDetailModal(appt));
        completedList.appendChild(li);
      });
    }
  }

  bindActionButtons();
}

function openPatientDetailModal(appt) {
  const modal = document.getElementById('patientDetailModal');
  if (!modal || !appt) return;
  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt('modalPatientName', appt.patientName || 'Patient');
  setTxt('modalApptStatus', appt.statusPill || appt.status || 'Scheduled');
  setTxt('modalApptTime', formatTime12h(appt.time) + (appt.endTime ? ' – ' + formatTime12h(appt.endTime) : ''));
  setTxt('modalPatientPhone', appt.phone || 'Not recorded');
  setTxt('modalApptTreatment', appt.details || 'Dental Consultation');
  setTxt('modalApptNotes', (appt.notes && appt.notes.trim()) ? appt.notes.trim() : 'No clinical notes recorded yet.');

  const allergyBox = document.getElementById('modalAllergyAlert');
  const allergyText = document.getElementById('modalAllergyText');
  const notesLower = (appt.notes || '').toLowerCase();
  if (allergyBox && allergyText) {
    if (/allerg|penicillin|asthma|diabet|bleed|hypertens|pregnan|sensitive/.test(notesLower)) {
      allergyText.textContent = appt.notes;
      allergyBox.classList.remove('hidden');
    } else {
      allergyBox.classList.add('hidden');
    }
  }

  const openChartBtn = document.getElementById('btnModalOpenChart');
  if (openChartBtn) {
    openChartBtn.onclick = () => {
      try { sessionStorage.setItem('selectedApptId', appt.id); } catch (e) {}
    };
  }

  modal.classList.remove('hidden');
}

function closePatientDetailModal() {
  const modal = document.getElementById('patientDetailModal');
  if (modal) modal.classList.add('hidden');
}

function bindActionButtons() {
  const closeModalBtn = document.getElementById('btnClosePatientDetailModal');
  const dismissModalBtn = document.getElementById('btnDismissPatientDetailModal');
  const modalBackdrop = document.getElementById('patientDetailModal');
  if (closeModalBtn) closeModalBtn.onclick = closePatientDetailModal;
  if (dismissModalBtn) dismissModalBtn.onclick = closePatientDetailModal;
  if (modalBackdrop) {
    modalBackdrop.onclick = (e) => { if (e.target === modalBackdrop) closePatientDetailModal(); };
  }

  document.querySelectorAll('.btn-call-appt').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = e.currentTarget.getAttribute('data-id');
      e.currentTarget.disabled = true;
      e.currentTarget.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Calling...';
      setTimeout(() => {
        callPatientToRoom(id);
      }, 40);
    };
  });

  document.querySelectorAll('.btn-force-start').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = e.currentTarget.getAttribute('data-id');
      const allToday = getTodayAppointmentsForDoctor();
      const target = allToday.find(a => String(a.id) === String(id));
      if (target && (target.statusPill === 'Scheduled' || target.status === 'Scheduled')) {
        if (!confirm('Patient has not been checked in at Reception yet. Start consultation anyway?')) {
          return;
        }
      }
      try {
        localStorage.removeItem('kpst.v1.patient_call_event');
        localStorage.removeItem('kpst.v1.calling_patient_id');
      } catch (err) {}
      updatePatientStatus(id, 'In Progress');
    };
  });

  document.querySelectorAll('.btn-cancel-call').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      const id = e.currentTarget.getAttribute('data-id');
      cancelPatientCall(id);
    };
  });

  document.querySelectorAll('.btn-complete-appt, .btn-quick-close').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      const id = e.currentTarget.getAttribute('data-id');
      e.currentTarget.disabled = true;
      e.currentTarget.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
      setTimeout(() => {
        updatePatientStatus(id, 'Completed');
      }, 40);
    };
  });

  document.querySelectorAll('.btn-noshow-appt, .btn-quick-noshow').forEach(btn => {
    btn.onclick = (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      updatePatientStatus(id, 'No-Show');
    };
  });

  document.querySelectorAll('.btn-patient-chart').forEach(btn => {
    btn.onclick = (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      try { sessionStorage.setItem('selectedApptId', id); } catch (err) {}
    };
  });
}

function callPatientToRoom(apptId) {
  const allToday = getTodayAppointmentsForDoctor();
  const targetAppt = allToday.find(a => String(a.id) === String(apptId) || a.patientName === apptId);
  if (!targetAppt) return;

  const now = new Date();
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const callPayload = {
    apptId: targetAppt.id,
    patientName: targetAppt.patientName,
    treatment: targetAppt.details || (window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[targetAppt.treatmentId]?.name) || 'Consultation',
    room: getLoggedInDentistRoom(),
    dentistName: getLoggedInDentistName(),
    time: nowHHMM,
    timestamp: Date.now()
  };

  try {
    localStorage.setItem('kpst.v1.patient_call_event', JSON.stringify(callPayload));
    localStorage.setItem('kpst.v1.calling_patient_id', String(targetAppt.id));
  } catch (err) {}

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('kpst_clinic_sync');
      bc.postMessage({ type: 'PATIENT_CALLED', payload: callPayload });
    }
  } catch (err) {}

  if (window.Clinic && window.Clinic.app && window.Clinic.app.playChime) {
    window.Clinic.app.playChime();
  }

  renderDashboard();

  if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
    window.Clinic.app.showToast(
      'Waiting for Admin Approval',
      `Called ${targetAppt.patientName}. Waiting for Front Desk admin to check in & send patient in.`,
      'info'
    );
  }
}

function cancelPatientCall(apptId) {
  try {
    localStorage.removeItem('kpst.v1.patient_call_event');
    localStorage.removeItem('kpst.v1.calling_patient_id');
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('kpst_clinic_sync');
      bc.postMessage({ type: 'CALL_CANCELED', apptId: apptId });
    }
  } catch (err) {}

  renderDashboard();

  if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
    window.Clinic.app.showToast(
      'Call Canceled',
      'Patient call request was canceled.',
      'cancel'
    );
  }
}

async function updatePatientStatus(apptId, newStatus) {
  const now = new Date();
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  try {
    localStorage.removeItem('kpst.v1.patient_call_event');
    localStorage.removeItem('kpst.v1.calling_patient_id');
  } catch (e) {}

  const normalizedTargetId = String(apptId).replace('appt-', '');
  let targetAppt = null;
  if (window.Clinic && window.Clinic.APPOINTMENTS) {
    targetAppt = window.Clinic.APPOINTMENTS.find(item => String(item.appointment_id || item.id).replace('appt-', '') === normalizedTargetId || (item.patientName && item.patientName === apptId));
  }
  if (!targetAppt && window.SERVER_DATA && Array.isArray(window.SERVER_DATA.todayAppointments)) {
    const rawSrv = window.SERVER_DATA.todayAppointments.find(item => String(item.appointment_id || item.id).replace('appt-', '') === normalizedTargetId);
    if (rawSrv) targetAppt = normalizeAppt(rawSrv);
  }

  const patch = { statusPill: newStatus, status: newStatus };

  if (newStatus === 'In Consultation' || newStatus === 'In Progress') {
    patch.consultationStartTime = nowHHMM;
  } else if (newStatus === 'Completed') {
    patch.actualEndTime = nowHHMM;
    if (targetAppt) {
      const endMins = now.getHours() * 60 + now.getMinutes();
      const schedEnd = parseTimeHHMM(targetAppt.endTime || targetAppt.time);
      const diff = endMins - schedEnd;
      patch.timingDiffMinutes = diff;
      patch.timingStatus = diff > 2 ? 'overrun' : (diff < -2 ? 'earlier' : 'on-time');
    }
  } else if (newStatus === 'No-Show') {
    patch.notes = (targetAppt && targetAppt.notes ? targetAppt.notes + ' ' : '') + 'Patient did not attend appointment (marked no-show).';
  }

  // Single authoritative PUT to Laravel AppointmentController::updateStatus
  const rawDbId = (targetAppt && targetAppt.appointment_id)
    ? targetAppt.appointment_id
    : parseInt(normalizedTargetId, 10);

  if (!isNaN(rawDbId) && rawDbId > 0) {
    try {
      const csrfMeta = document.querySelector('meta[name="csrf-token"]');
      const csrfToken = csrfMeta ? csrfMeta.content : '';
      const payload = { status: newStatus };
      if (patch.notes) payload.notes = patch.notes;
      if (patch.actualEndTime) payload.actual_end_time = patch.actualEndTime;
      if (patch.timingStatus) payload.timing_status = patch.timingStatus;
      if (patch.timingDiffMinutes !== undefined) payload.timing_diff_minutes = patch.timingDiffMinutes;

      const res = await fetch(getAppBaseUrl() + '/appointments/' + rawDbId + '/status', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': csrfToken
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
          window.Clinic.app.showToast('Action Blocked', data.message || 'Unable to update consultation status.', 'danger');
        }
        renderDashboard();
        return;
      }
      if (data && data.appointment) {
        if (data.appointment.timing_status) patch.timingStatus = data.appointment.timing_status;
        if (data.appointment.timing_diff_minutes !== null && data.appointment.timing_diff_minutes !== undefined) {
          patch.timingDiffMinutes = Number(data.appointment.timing_diff_minutes);
        }
      }
    } catch (err) {
      if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
        window.Clinic.app.showToast('Sync Error', 'Unable to update consultation status. Please try again.', 'danger');
      }
      renderDashboard();
      return;
    }
  }

  // Apply patch to in-memory state after server confirmation
  if (window.Clinic && window.Clinic.APPOINTMENTS) {
    const inMem = window.Clinic.APPOINTMENTS.find(item => String(item.appointment_id || item.id).replace('appt-', '') === normalizedTargetId);
    if (inMem) {
      inMem.dentistInitials = (getLoggedInDentistId() === 2 ? 'DF' : 'DZ');
      Object.assign(inMem, patch);
    }
  }
  if (window.SERVER_DATA) {
    [window.SERVER_DATA.todayAppointments, window.SERVER_DATA.appointments].forEach(arr => {
      if (Array.isArray(arr)) {
        const srv = arr.find(item => String(item.appointment_id || item.id).replace('appt-', '') === normalizedTargetId);
        if (srv) {
          Object.assign(srv, patch);
          srv.status = newStatus;
        }
      }
    });
  }

  // Broadcast status change across tabs
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('kpst_clinic_sync');
      bc.postMessage({ type: 'STATUS_CHANGED', apptId: apptId, status: newStatus, patch: patch });
    }
  } catch (err) {}

  if (window.Clinic && window.Clinic.app && window.Clinic.app.playChime) {
    window.Clinic.app.playChime();
  }

  renderDashboard();

  if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
    let title = 'Status Updated';
    let msg = 'Appointment status updated.';

    if (newStatus === 'In Progress' || newStatus === 'In Consultation') {
      title = 'Consultation Started';
      msg = `${targetAppt ? targetAppt.patientName : 'Patient'} is now In Consultation in ${getLoggedInDentistRoom()}.`;
    } else if (newStatus === 'Completed') {
      title = 'Consultation Completed';
      msg = `${targetAppt ? targetAppt.patientName : 'Patient'} marked as Completed. Clinical records synced.`;
    } else if (newStatus === 'No-Show') {
      title = 'Marked as No-Show';
      msg = 'Appointment marked as No-Show and archived.';
    }

    window.Clinic.app.showToast(title, msg, 'success');
  }
}

async function fetchLiveAppointmentsFromApi() {
  try {
    const origin = window.location.origin;
    const path = window.location.pathname;
    const isLocalhost = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    const baseUrl = origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];

    const docId = getLoggedInDentistId();
    const res = await fetch(baseUrl + '/api/appointments?dentist_id=' + encodeURIComponent(docId));
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        if (!window.SERVER_DATA) window.SERVER_DATA = {};
        window.SERVER_DATA.appointments = data;
        const today = window.Clinic && window.Clinic.utils ? window.Clinic.utils.todayDate() : new Date();
        const todayISO = window.Clinic && window.Clinic.utils ? window.Clinic.utils.toDateISO(today) : today.toISOString().split('T')[0];
        window.SERVER_DATA.todayAppointments = data.filter(a => String(a.appointment_date || a.dateISO || '').substring(0, 10) === todayISO);
        const normalized = data.map(normalizeAppt).filter(Boolean);
        if (window.Clinic) {
          window.Clinic.APPOINTMENTS = normalized;
        }
        renderDashboard();
      }
    }
  } catch (err) {
    console.warn('API fetch notice:', err);
  }
}

function initDentistDashboard() {
  updateLiveClock();

  // Search Input Handler
  const searchInput = document.getElementById('patientSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      renderDashboard();
    });
  }

  renderDashboard();
  fetchLiveAppointmentsFromApi();

  // Real-time ticking clock every second
  setInterval(updateLiveClock, 1000);

  // Real-time queue and timer re-computation heartbeat every 10 seconds
  setInterval(renderDashboard, 10000);
  setInterval(fetchLiveAppointmentsFromApi, 15000);

  // Cross-tab real-time sync with Front Desk & Calendar via BroadcastChannel
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('kpst_clinic_sync');
      bc.onmessage = function (ev) {
        if (!ev.data) return;
        if (ev.data.type === 'PATIENT_SENT') {
          try {
            localStorage.removeItem('kpst.v1.patient_call_event');
            localStorage.removeItem('kpst.v1.calling_patient_id');
          } catch (e) {}
          if (window.Clinic && window.Clinic.app && window.Clinic.app.hydrate) {
            window.Clinic.app.hydrate();
          }
          if (window.Clinic && window.Clinic.app && window.Clinic.app.playChime) {
            window.Clinic.app.playChime();
          }
          if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
            const pName = (ev.data.payload && ev.data.payload.patientName) || 'Patient';
            window.Clinic.app.showToast('Patient Sent In', `${pName} has been checked in by Admin and sent into ${getLoggedInDentistRoom()}.`, 'success');
          }
          renderDashboard();
        } else if (ev.data.type === 'STATUS_CHANGED' || ev.data.type === 'PATIENT_CALLED' || ev.data.type === 'CALL_CANCELED' || ev.data.type === 'CALL_DISMISSED') {
          if (window.Clinic && window.Clinic.app && window.Clinic.app.hydrate) {
            window.Clinic.app.hydrate();
          }
          if (ev.data.apptId) {
            const normEvId = String(ev.data.apptId).replace('appt-', '');
            if (window.Clinic && window.Clinic.APPOINTMENTS) {
              const m = window.Clinic.APPOINTMENTS.find(a => String(a.appointment_id || a.id).replace('appt-', '') === normEvId);
              if (m) {
                if (ev.data.patch) Object.assign(m, ev.data.patch);
                if (ev.data.status) {
                  m.statusPill = ev.data.status;
                  m.status = ev.data.status;
                }
              }
            }
            if (window.SERVER_DATA) {
              [window.SERVER_DATA.todayAppointments, window.SERVER_DATA.appointments].forEach(arr => {
                if (Array.isArray(arr)) {
                  const srv = arr.find(a => String(a.appointment_id || a.id).replace('appt-', '') === normEvId);
                  if (srv) {
                    if (ev.data.patch) Object.assign(srv, ev.data.patch);
                    if (ev.data.status) srv.status = ev.data.status;
                  }
                }
              });
            }
          }
          renderDashboard();
        }
      };
    }
  } catch (err) {}

  // Cross-tab real-time sync with Front Desk & Calendar via Storage Events
  window.addEventListener('storage', (e) => {
    if (e.key === 'kpst.v1.appointments' || e.key === 'kpst.v1.seedDate' || e.key === 'kpst.v1.patient_call_event') {
      if (window.Clinic && window.Clinic.app && window.Clinic.app.hydrate) {
        window.Clinic.app.hydrate();
      }
      renderDashboard();
    }
  });
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.classList.toggle('hidden');
  }
}

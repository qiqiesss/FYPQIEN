(function (window) {
  'use strict';

  const Clinic = window.Clinic || {};
  const app = Clinic.app || {};
  const utils = Clinic.utils || {};

  const CLINIC_START = '09:00';
  const CLINIC_END = '17:00'; // Standard clinic hours 09:00 to 17:00 (5:00 PM)
  const SLOT_INTERVAL_MIN = 30;
  const BUFFER_MIN = 5;

  // Single source of truth for treatment color themes matching legend
  const TREATMENT_THEMES = {
    checkup: {
      id: 'checkup',
      name: 'Check-up',
      color: '#22bd69', // Green
      bg: '#f0fdf4',
      text: '#15803d',
      border: '#22bd69',
      lightBg: '#dcfce7'
    },
    scaling: {
      id: 'scaling',
      name: 'Scaling',
      color: '#4285f4', // Blue
      bg: '#eff6ff',
      text: '#1e40af',
      border: '#4285f4',
      lightBg: '#dbeafe'
    },
    filling: {
      id: 'filling',
      name: 'Filling',
      color: '#f59e0b', // Orange/Amber
      bg: '#fffbeb',
      text: '#b45309',
      border: '#f59e0b',
      lightBg: '#fef3c7'
    },
    extraction: {
      id: 'extraction',
      name: 'Extraction',
      color: '#ef4444', // Red
      bg: '#fef2f2',
      text: '#b91c1c',
      border: '#ef4444',
      lightBg: '#fee2e2'
    },
    whitening: {
      id: 'whitening',
      name: 'Whitening',
      color: '#06b6d4', // Cyan
      bg: '#ecfeff',
      text: '#0e7490',
      border: '#06b6d4',
      lightBg: '#cffafe'
    },
    mos: {
      id: 'mos',
      name: 'Minor Oral Surgery',
      color: '#a855f7', // Purple
      bg: '#faf5ff',
      text: '#6b21a8',
      border: '#a855f7',
      lightBg: '#f3e8ff'
    },
    crowns_bridges: {
      id: 'crowns_bridges',
      name: 'Crowns & Bridges',
      color: '#ec4899', // Pink
      bg: '#fdf2f8',
      text: '#be185d',
      border: '#ec4899',
      lightBg: '#fce7f3'
    },
    veneers: {
      id: 'veneers',
      name: 'Veneers',
      color: '#8b5cf6', // Violet
      bg: '#f5f3ff',
      text: '#6d28d9',
      border: '#8b5cf6',
      lightBg: '#ede9fe'
    },
    braces: {
      id: 'braces',
      name: 'Braces',
      color: '#0d9488', // Teal
      bg: '#f0fdfa',
      text: '#0f766e',
      border: '#0d9488',
      lightBg: '#ccfbf1'
    }
  };

  function getTreatmentTheme(treatmentId, details) {
    let key = String(treatmentId || '').toLowerCase().trim();
    if (!TREATMENT_THEMES[key]) {
      const det = (details || '').toLowerCase();
      if (det.includes('brace')) key = 'braces';
      else if (det.includes('extract') || det.includes('cabut')) key = 'extraction';
      else if (det.includes('whiten')) key = 'whitening';
      else if (det.includes('crown') || det.includes('bridge')) key = 'crowns_bridges';
      else if (det.includes('veneer')) key = 'veneers';
      else if (det.includes('scali') || det.includes('polish')) key = 'scaling';
      else if (det.includes('fill') || det.includes('tampal') || det.includes('inlay')) key = 'filling';
      else if (det.includes('check') || det.includes('consult')) key = 'checkup';
      else if (det.includes('surg') || det.includes('mos') || det.includes('implant') || det.includes('excision') || det.includes('root') || det.includes('operculectomy')) key = 'mos';
    }
    return TREATMENT_THEMES[key] || {
      id: 'checkup',
      name: 'Check-up',
      color: '#22c55e',
      bg: '#f0fdf4',
      text: '#15803d',
      border: '#22c55e',
      lightBg: '#dcfce7'
    };
  }

  let currentDate = utils.todayDate ? new Date(utils.todayDate()) : new Date();
  let currentView = 'day'; // 'day' | 'week'
  let selectedSlotTime = null;
  let editingAppointmentId = null;
  let currentStatusFilter = 'All';
  let currentDentistFilter = 'All';
  let currentSearchQuery = '';

  function getApiBaseUrl() {
    var origin = window.location.origin;
    var path = window.location.pathname;
    return origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];
  }

  function getDentistRoom(appt) {
    if (!appt) return 'Room 2';
    if (appt.room) return appt.room;
    var dId = appt.dentistId || appt.dentist_id;
    if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.dentists)) {
      var found = window.SERVER_DATA.dentists.find(function (d) {
        return String(d.dentist_id) === String(dId);
      });
      if (found && found.room) return found.room;
    }
    if (String(dId) === '2' || (appt.dentistName && appt.dentistName.indexOf('Faizal') !== -1)) {
      return 'Room 1';
    }
    if (String(dId) === '1' || (appt.dentistName && appt.dentistName.indexOf('Zarul') !== -1)) {
      return 'Room 2';
    }
    return dId ? ('Room ' + dId) : 'Room 2';
  }

  function getDentistLeavesForDate(dateISO) {
    var leaves = [];
    if (!dateISO || !window.SERVER_DATA || !Array.isArray(window.SERVER_DATA.dentists)) {
      return leaves;
    }
    window.SERVER_DATA.dentists.forEach(function (doc) {
      if (currentDentistFilter !== 'All' && String(doc.dentist_id) !== String(currentDentistFilter)) {
        return;
      }
      var docLeaves = Array.isArray(doc.leaves) ? doc.leaves : [];
      docLeaves.forEach(function (lv) {
        var lvDate = typeof lv.leave_date === 'string' ? lv.leave_date.split('T')[0] : '';
        if (lvDate === dateISO) {
          leaves.push({
            dentistId: doc.dentist_id,
            dentistName: doc.full_name || 'Dentist',
            reason: lv.reason || 'Scheduled Leave'
          });
        }
      });
    });
    return leaves;
  }

  function mapDbAppointmentToUi(row) {
    if (!row) return null;
    var tIdMap = {
      1: 'checkup', 2: 'scaling', 3: 'filling', 4: 'extraction',
      5: 'whitening', 6: 'mos', 7: 'crowns_bridges', 8: 'veneers', 9: 'braces'
    };
    var dateStr = (typeof row.appointment_date === 'string')
      ? row.appointment_date.split('T')[0]
      : (row.appointment_date || '');
    var docId = row.dentist_id || (row.dentist ? row.dentist.dentist_id : 1);
    var docName = (row.dentist && row.dentist.full_name)
      ? row.dentist.full_name
      : (docId == 2 ? 'Dr. Faizal bin Azman' : 'Dr. Zarul Ikhwan');
    var docRoom = (row.dentist && row.dentist.room)
      ? row.dentist.room
      : (docId == 2 ? 'Room 1' : (docId == 1 ? 'Room 2' : 'Room ' + docId));
    var initials = 'DR';
    if (docId == 2 || docName.indexOf('Faizal') !== -1) {
      initials = 'DF';
    } else if (docId == 1 || docName.indexOf('Zarul') !== -1) {
      initials = 'DZ';
    } else {
      var words = docName.replace(/^Dr\.?\s*/i, '').trim().split(/\s+/);
      initials = ('D' + (words[0] ? words[0][0] : 'R')).toUpperCase();
    }
    var actualEndStr = '';
    if (row.actual_end_time) {
      var aeMatch = String(row.actual_end_time).match(/(\d{2}:\d{2})/);
      if (aeMatch) actualEndStr = aeMatch[1];
    }
    var consultStartStr = '';
    if (row.consultation_start_time) {
      var csMatch = String(row.consultation_start_time).match(/(\d{2}:\d{2})/);
      if (csMatch) consultStartStr = csMatch[1];
    }
    return {
      id: row.appointment_id,
      appointment_id: row.appointment_id,
      dateISO: dateStr,
      time: row.start_time ? String(row.start_time).substring(0, 5) : '09:00',
      endTime: row.end_time ? String(row.end_time).substring(0, 5) : '09:30',
      patientName: (row.patient && row.patient.full_name) ? row.patient.full_name : 'Patient',
      phone: (row.patient && row.patient.phone_number) ? row.patient.phone_number : '',
      treatmentId: (row.treatment && tIdMap[row.treatment.treatment_id]) ? tIdMap[row.treatment.treatment_id] : (tIdMap[row.treatment_id] || 'scaling'),
      details: (row.treatment && row.treatment.treatment_name) ? row.treatment.treatment_name : '',
      dentistId: docId,
      dentistName: docName,
      dentistInitials: initials,
      room: docRoom,
      notes: row.notes || '',
      statusPill: row.status || 'Scheduled',
      status: row.status || 'Scheduled',
      consultationStartTime: consultStartStr || undefined,
      actualEndTime: actualEndStr || undefined,
      timingStatus: row.timing_status || undefined,
      timingDiffMinutes: (row.timing_diff_minutes !== null && row.timing_diff_minutes !== undefined) ? Number(row.timing_diff_minutes) : undefined
    };
  }

  function refreshAppointmentsFromApi() {
    return fetch(getApiBaseUrl() + '/api/appointments', {
      headers: { 'Accept': 'application/json' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        if (Array.isArray(rows)) {
          Clinic.APPOINTMENTS = rows.map(mapDbAppointmentToUi).filter(Boolean);
          renderGrid();
          renderSummary();
          refreshOpenDetailModal();
        }
      })
      .catch(function (err) {
        console.warn('[KPSTT MVC] Live API refresh skipped:', err);
      });
  }

  // True MVC: Hydrate directly from Laravel Server Data (MySQL Single Source of Truth, even when empty)
  if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.appointments)) {
    Clinic.APPOINTMENTS = window.SERVER_DATA.appointments.map(mapDbAppointmentToUi).filter(Boolean);
  }
  if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.patients)) {
    Clinic.PATIENTS = window.SERVER_DATA.patients.map(function (p) {
      return {
        id: p.patient_id,
        name: p.full_name || '',
        phone: p.phone_number || '',
        email: p.email || ''
      };
    });
  }

  function parseTimeHHMM(t) {
    if (!t) return 0;
    const parts = t.split(':');
    const h = parseInt(parts[0], 10) || 0;
    const m = parseInt(parts[1], 10) || 0;
    return h * 60 + m;
  }

  function formatTimeHHMM(minsTotal) {
    const h = Math.floor(minsTotal / 60) % 24;
    const m = minsTotal % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function getSlotList() {
    const slots = [];
    let t = parseTimeHHMM(CLINIC_START);
    const endT = parseTimeHHMM(CLINIC_END);
    // Slots run up to 30 mins before closing time so appointments end by CLINIC_END
    while (t < endT) {
      slots.push(formatTimeHHMM(t));
      t += SLOT_INTERVAL_MIN;
    }
    return slots;
  }

  function getApptRange(appt) {
    const start = parseTimeHHMM(appt.time);
    let end;
    if (appt.endTime) {
      end = parseTimeHHMM(appt.endTime);
    } else {
      let dur = SLOT_INTERVAL_MIN;
      if (Clinic.TREATMENTS) {
        const tr = Clinic.TREATMENTS.find(t => t.id === appt.treatmentId);
        if (tr && tr.duration) dur = tr.duration;
      }
      end = start + dur;
    }
    return { start, end };
  }

  function isSlotPast(slotTime, dateISO) {
    const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
    if (!dateISO) return false;
    if (dateISO < todayISO) return true; // Entire past day has passed
    if (dateISO > todayISO) return false; // Future day
    // For today:
    const now = new Date();
    const [sh, sm] = slotTime.split(':').map((x) => parseInt(x, 10));
    // A slot is only considered past when its 30-minute duration is over
    const slotEndDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), sh, sm + SLOT_INTERVAL_MIN, 0, 0);
    return slotEndDate <= now;
  }

  function getAppointmentsForDate(dateISO) {
    if (!dateISO) return [];
    // Strict Sunday Closure: No appointments can ever exist or display on Sundays
    const d = new Date(dateISO + 'T00:00:00');
    if (d.getDay() === 0) {
      return [];
    }

    const list = Clinic.APPOINTMENTS || [];
    const result = [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].dateISO === dateISO) {
        if (currentDentistFilter !== 'All') {
          const docId = list[i].dentistId || list[i].dentist_id || (list[i].dentist ? list[i].dentist.dentist_id : null) || 1;
          if (String(docId) !== String(currentDentistFilter)) {
            continue;
          }
        }
        result.push(list[i]);
      }
    }
    return result;
  }

  function findAppointmentsAt(dateISO, slotTime) {
    const appts = getAppointmentsForDate(dateISO);
    const matches = [];
    for (let i = 0; i < appts.length; i++) {
      if (appts[i].time === slotTime) matches.push(appts[i]);
    }
    return matches;
  }

  function findAppointmentAt(dateISO, slotTime) {
    const matches = findAppointmentsAt(dateISO, slotTime);
    return matches.length > 0 ? matches[0] : null;
  }

  function findAppointmentCovering(dateISO, slotTime) {
    const appts = getAppointmentsForDate(dateISO);
    const slotStart = parseTimeHHMM(slotTime);
    const slotEnd = slotStart + SLOT_INTERVAL_MIN;
    for (let i = 0; i < appts.length; i++) {
      if (appts[i].statusPill === 'Canceled') continue;
      const range = getApptRange(appts[i]);
      if (range.start < slotEnd && range.end > slotStart) {
        return appts[i];
      }
    }
    return null;
  }

  /**
   * Returns true only if the appointment is genuinely "in progress" right now.
   * Conditions:
   *  1. The appointment date is today.
   *  2. The current clock time is within [appt.time, appt.endTime).
   *  3. The status is NOT Waiting, Completed, or Canceled
   *     (those statuses mean it hasn't started yet or is already done).
   */
  function isAppointmentActiveNow(appt, dateISO) {
    const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
    if (dateISO !== todayISO) return false; // only possible on today
    if (!appt) return false;

    // Bad and terminal statuses ALWAYS take precedence
    const badStatuses = ['Waiting', 'Completed', 'Canceled', 'Cancelled', 'No-Show', 'Past Scheduled'];
    if (badStatuses.includes(appt.statusPill) || badStatuses.includes(appt.status)) return false;

    if (appt.statusPill === 'In Progress' || appt.statusPill === 'In Consultation' || appt.status === 'In Progress' || appt.status === 'In Consultation') return true;

    return false;
  }

  function getEffectiveStatus(appt) {
    if (!appt) return 'Scheduled';
    const st = appt.statusPill || appt.status || 'Scheduled';
    if (st === 'In Progress' || st === 'In Consultation') {
      return 'In Progress';
    }
    if (st === 'Completed' || st === 'Canceled' || st === 'Cancelled' || st === 'No-Show') {
      return st === 'Cancelled' ? 'Canceled' : st;
    }
    // Automatically transition to Past Scheduled if the appointment time/date has passed
    if (isSlotPast(appt.time, appt.dateISO)) {
      return 'Past Scheduled';
    }
    return st;
  }

  function isBufferSlot(dateISO, slotTime) {
    const appts = getAppointmentsForDate(dateISO);
    const slotStart = parseTimeHHMM(slotTime);
    const slotEnd = slotStart + SLOT_INTERVAL_MIN;
    for (let i = 0; i < appts.length; i++) {
      if (appts[i].statusPill === 'Canceled') continue;
      const range = getApptRange(appts[i]);
      const bufStart = range.end;
      const bufEnd = range.end + BUFFER_MIN;
      if ((slotStart >= bufStart && slotStart < bufEnd) || (bufStart >= slotStart && bufStart < slotEnd)) {
        return true;
      }
    }
    return false;
  }

  function getBufferInfoForSlot(dateISO, slotTime) {
    const appts = getAppointmentsForDate(dateISO);
    const slotStart = parseTimeHHMM(slotTime);
    const slotEnd = slotStart + SLOT_INTERVAL_MIN;
    for (let i = 0; i < appts.length; i++) {
      if (appts[i].statusPill === 'Canceled') continue;
      const range = getApptRange(appts[i]);
      // If appointment ends on a slot boundary (e.g. 09:30, 10:00), the turnaround completes within turnover; next slot is clean
      if (range.end % SLOT_INTERVAL_MIN === 0) continue;
      const bufStart = range.end;
      const bufEnd = range.end + BUFFER_MIN;
      if ((slotStart >= bufStart && slotStart < bufEnd) || (bufStart >= slotStart && bufStart < slotEnd)) {
        return {
          active: true,
          range: formatTimeHHMM(bufStart) + '–' + formatTimeHHMM(bufEnd),
          bufStart: bufStart,
          bufEnd: bufEnd,
          appt: appts[i]
        };
      }
    }
    return { active: false };
  }

  function updateAppointmentById(id, updatedData) {
    if (!Clinic.APPOINTMENTS) return Promise.resolve({ success: false });
    if (updatedData.statusPill && !updatedData.status) {
      updatedData.status = updatedData.statusPill;
    } else if (updatedData.status && !updatedData.statusPill) {
      updatedData.statusPill = updatedData.status;
    }

    var normalizedId = String(id).replace('appt-', '');
    var targetItem = null;
    var previousSnapshot = null;
    for (let i = 0; i < Clinic.APPOINTMENTS.length; i++) {
      var candidateId = String(Clinic.APPOINTMENTS[i].id).replace('appt-', '');
      if (Clinic.APPOINTMENTS[i].id === id || candidateId === normalizedId) {
        previousSnapshot = Object.assign({}, Clinic.APPOINTMENTS[i]);
        Object.assign(Clinic.APPOINTMENTS[i], updatedData);
        targetItem = Clinic.APPOINTMENTS[i];
        break;
      }
    }
    // Fallback match if id differed
    if (!targetItem && (updatedData.patientName || updatedData.time)) {
      for (let i = 0; i < Clinic.APPOINTMENTS.length; i++) {
        const item = Clinic.APPOINTMENTS[i];
        if ((updatedData.patientName && item.patientName === updatedData.patientName) || (updatedData.time && item.time === updatedData.time)) {
          previousSnapshot = Object.assign({}, item);
          Object.assign(item, updatedData);
          targetItem = item;
          break;
        }
      }
    }

    if (app.persistAppointments) app.persistAppointments();

    // Persist status and notes directly to MySQL via Laravel Controller
    if (targetItem) {
      var rawDbId = targetItem.appointment_id || (typeof targetItem.id === 'number' ? targetItem.id : parseInt(String(targetItem.id).replace('appt-', ''), 10));
      if (!isNaN(rawDbId) && rawDbId > 0) {
        var csrfMeta = document.querySelector('meta[name="csrf-token"]');
        var csrfToken = (csrfMeta && csrfMeta.content) ? csrfMeta.content : '';

        var statusVal = targetItem.statusPill || targetItem.status || 'Scheduled';
        var bodyPayload = {
          status: statusVal,
          notes: targetItem.notes !== undefined ? targetItem.notes : undefined
        };
        if (updatedData.actualEndTime) bodyPayload.actual_end_time = updatedData.actualEndTime;
        if (updatedData.timingStatus) bodyPayload.timing_status = updatedData.timingStatus;
        if (updatedData.timingDiffMinutes !== undefined) bodyPayload.timing_diff_minutes = updatedData.timingDiffMinutes;

        return fetch(getApiBaseUrl() + '/appointments/' + rawDbId + '/status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': csrfToken
          },
          body: JSON.stringify(bodyPayload)
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
              if (!res.ok) {
                throw new Error(data.message || 'Unable to update check-in status. Please try again.');
              }
              return data;
            });
          })
          .then(function (data) {
            console.log('[KPSTT MVC] Appointment #' + rawDbId + ' status synchronized with MySQL:', data);
            return { success: true, data: data };
          })
          .catch(function (err) {
            console.error('[KPSTT MVC] Status update failed:', err);
            if (previousSnapshot) {
              Object.assign(targetItem, previousSnapshot);
              if (app.persistAppointments) app.persistAppointments();
              renderGrid();
              renderSummary();
              refreshOpenDetailModal(targetItem.id);
            }
            if (app.showToast) {
              app.showToast('Status Update Failed', err.message || 'Unable to update check-in status. Please try again.', 'danger');
            }
            return { success: false, error: err };
          });
      }
    }
    return Promise.resolve({ success: true });
  }

  function hasConflictAtSubmit(dateISO, slotTime, phone, ignoreId = null, durationMin = 30) {
    const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';

    // 0a. Check Sunday Closure
    const targetDayOfWeek = new Date(dateISO + 'T00:00:00').getDay();
    if (targetDayOfWeek === 0) {
      return {
        has: true,
        reason: 'The clinic is closed on Sundays. Operating hours are Monday to Saturday, 9:00 AM – 5:00 PM.'
      };
    }

    // 0b. Check Past Date & Time
    if (dateISO < todayISO) {
      return {
        has: true,
        reason: 'Cannot book or reschedule an appointment for a past date (' + dateISO + ').'
      };
    }
    if (dateISO === todayISO && isSlotPast(slotTime, dateISO)) {
      return {
        has: true,
        reason: 'The selected time slot (' + slotTime + ') has already passed for today.'
      };
    }

    const reqStart = parseTimeHHMM(slotTime);
    const reqEnd = reqStart + durationMin;
    const clinicClose = parseTimeHHMM(CLINIC_END);

    // 0c. Check Dentist Scheduled Leave
    try {
      const rawLeave = localStorage.getItem('kpst.v1.dentist_leave');
      if (rawLeave) {
        const leaveList = JSON.parse(rawLeave);
        const matchLeave = leaveList.find(l => l.date === dateISO);
        if (matchLeave) {
          return {
            has: true,
            reason: `Dr. Zarul Ikhwan is on scheduled leave on ${dateISO} (${matchLeave.reason}). Bookings cannot be accepted on this date.`
          };
        }
      }
    } catch (e) { /* ignore */ }

    // 1. Clinic closing boundary (23:00 / 11:00 PM)
    if (reqEnd > clinicClose) {
      return { has: true, reason: 'Appointment duration extends beyond clinic closing time (11:00 PM / 23:00).' };
    }

    // 2. Clinic rest break (13:00 - 14:00 / 1:00 PM - 2:00 PM)
    const breakStart = parseTimeHHMM('13:00');
    const breakEnd = parseTimeHHMM('14:00');
    if (reqStart < breakEnd && reqEnd > breakStart) {
      return { has: true, reason: 'Appointment time conflicts with clinic rest break (01:00 PM – 02:00 PM).' };
    }

    // 3. Overlap check with active bookings on this date
    const appts = getAppointmentsForDate(dateISO);
    for (let i = 0; i < appts.length; i++) {
      if (appts[i].id === ignoreId || appts[i].statusPill === 'Canceled') continue;
      const range = getApptRange(appts[i]);
      if (range.start < reqEnd && range.end > reqStart) {
        return {
          has: true,
          reason: 'Slot overlaps with existing booking for ' + (appts[i].patientName || 'another patient') + ' (' + formatTimeHHMM(range.start) + '–' + formatTimeHHMM(range.end) + ').'
        };
      }
    }

    // 4. Cleaning buffer check
    for (let i = 0; i < appts.length; i++) {
      if (appts[i].id === ignoreId || appts[i].statusPill === 'Canceled') continue;
      const range = getApptRange(appts[i]);
      // If previous appointment ended exactly on a slot boundary, next slot starts cleanly
      if (range.end % SLOT_INTERVAL_MIN === 0) continue;
      const bufStart = range.end;
      const bufEnd = range.end + BUFFER_MIN;
      if (reqStart >= bufStart && reqStart < bufEnd) {
        return {
          has: true,
          reason: 'Slot falls within the 5-minute cleaning buffer following another booking (' + formatTimeHHMM(bufStart) + '–' + formatTimeHHMM(bufEnd) + ').'
        };
      }
    }

    // 5. Same phone within ±60 min
    if (phone) {
      const normalizedPhone = phone.trim().replace(/\s+/g, '');
      for (let i = 0; i < appts.length; i++) {
        if (appts[i].id === ignoreId || appts[i].statusPill === 'Canceled') continue;
        if (appts[i].phone && appts[i].phone.replace(/\s+/g, '') === normalizedPhone) {
          const range = getApptRange(appts[i]);
          const diff = Math.abs(reqStart - range.start);
          if (diff <= 60) {
            return {
              has: true,
              reason: 'Same patient phone already booked that day within ±60 minutes of this time.'
            };
          }
        }
      }
    }

    return { has: false };
  }

  function addAppointment(newAppt) {
    // Deprecated in favor of direct async Controller dispatch in handleFormSubmit
    if (!Clinic.APPOINTMENTS) Clinic.APPOINTMENTS = [];
    Clinic.APPOINTMENTS.push(newAppt);
  }

  function cancelAppointmentById(id) {
    if (!Clinic.APPOINTMENTS) return Promise.resolve({ success: false });
    var normalizedId = String(id).replace('appt-', '');
    var target = null;
    var previousSnapshot = null;
    for (let i = 0; i < Clinic.APPOINTMENTS.length; i++) {
      var candidateId = String(Clinic.APPOINTMENTS[i].id).replace('appt-', '');
      if (Clinic.APPOINTMENTS[i].id === id || candidateId === normalizedId) {
        previousSnapshot = Object.assign({}, Clinic.APPOINTMENTS[i]);
        Clinic.APPOINTMENTS[i].statusPill = 'Canceled';
        Clinic.APPOINTMENTS[i].status = 'Canceled';
        target = Clinic.APPOINTMENTS[i];
        break;
      }
    }

    // Persist Canceled state directly to MySQL via Laravel Controller
    if (target) {
      var rawDbId = target.appointment_id || (typeof target.id === 'number' ? target.id : parseInt(String(target.id).replace('appt-', ''), 10));
      if (!isNaN(rawDbId) && rawDbId > 0) {
        var csrfMeta = document.querySelector('meta[name="csrf-token"]');
        var csrfToken = (csrfMeta && csrfMeta.content) ? csrfMeta.content : '';

        return fetch(getApiBaseUrl() + '/appointments/' + rawDbId + '/status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': csrfToken
          },
          body: JSON.stringify({ status: 'Canceled' })
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
              if (!res.ok) {
                throw new Error(data.message || 'Unable to cancel appointment in database.');
              }
              return data;
            });
          })
          .then(function (data) {
            console.log('[KPSTT MVC] Appointment #' + rawDbId + ' marked Canceled in MySQL (kpstt_db):', data);
            try {
              if (typeof BroadcastChannel !== 'undefined') {
                const bc = new BroadcastChannel('kpst_clinic_sync');
                bc.postMessage({ type: 'STATUS_CHANGED', apptId: target.id, status: 'Canceled', source: 'front-desk' });
              }
            } catch (bcErr) { }
            return { success: true, data: data };
          })
          .catch(function (err) {
            console.error('[KPSTT MVC] Error canceling appointment in MySQL:', err);
            if (previousSnapshot) {
              Object.assign(target, previousSnapshot);
              renderGrid();
              renderSummary();
            }
            if (app.showToast) {
              app.showToast('Cancellation Failed', err.message || 'Unable to cancel appointment in database.', 'danger');
            }
            return { success: false, error: err };
          });
      }
    }
    return Promise.resolve({ success: true });
  }

  function generateId() {
    return 'appt-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }

  function renderDateLabel() {
    const label = document.getElementById('dateLabel');
    if (!label) return;
    if (currentView === 'week' && utils.toDateISO) {
      const weekDays = getWeekDays(currentDate);
      const first = weekDays[0];
      const last = weekDays[weekDays.length - 1];
      const fmt = (d) => d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short' });
      label.textContent = fmt(first) + ' – ' + last.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
    } else if (utils.formatReadableDate) {
      label.textContent = utils.formatReadableDate(currentDate);
    }

    const prev = document.getElementById('prevDay');
    const next = document.getElementById('nextDay');
    if (prev) prev.title = currentView === 'week' ? 'Previous Week' : 'Previous Day';
    if (next) next.title = currentView === 'week' ? 'Next Week' : 'Next Day';
  }

  function getTimingPillHtml(appt, isCompact) {
    if (appt.statusPill !== 'Completed') return '';
    const diff = appt.timingDiffMinutes !== undefined ? appt.timingDiffMinutes : 0;
    const actual = appt.actualEndTime || appt.endTime;

    if (appt.timingStatus === 'overrun' || diff > 2) {
      const label = isCompact ? `+${diff}m` : `Overrun +${diff}m (${actual})`;
      return `<span class="badge-timing-overrun" title="Treatment overran by ${diff} minutes (Ended ${actual})"><i class="bi bi-exclamation-triangle-fill"></i> ${label}</span>`;
    }
    if (appt.timingStatus === 'earlier' || diff < -2) {
      const earlyMins = Math.abs(diff);
      const label = isCompact ? `-${earlyMins}m` : `Ended Early (-${earlyMins}m)`;
      return `<span class="badge-timing-early" title="Treatment ended ${earlyMins} minutes earlier (Ended ${actual})"><i class="bi bi-clock-history"></i> ${label}</span>`;
    }
    const label = isCompact ? `On Time` : `On Time (${actual})`;
    return `<span class="badge-timing-ontime" title="Treatment completed on schedule (${actual})"><i class="bi bi-check2"></i> ${label}</span>`;
  }

  function getPrecedingOverrunNotice(appt, dateISO) {
    if (appt.statusPill === 'Completed' || appt.statusPill === 'Canceled') return '';
    const dayAppts = getAppointmentsForDate(dateISO || utils.toDateISO(new Date()));
    const myStart = parseTimeHHMM(appt.time);

    // Find preceding completed appointments today that overran
    const overrunAppts = dayAppts.filter(a =>
      a.id !== appt.id &&
      a.statusPill === 'Completed' &&
      (a.timingStatus === 'overrun' || (a.timingDiffMinutes && a.timingDiffMinutes > 2)) &&
      parseTimeHHMM(a.time) < myStart
    );
    if (!overrunAppts.length) return '';

    // Sort to pick the closest preceding overrun
    overrunAppts.sort((a, b) => parseTimeHHMM(b.time) - parseTimeHHMM(a.time));
    const latest = overrunAppts[0];
    const diff = latest.timingDiffMinutes;
    return `<span class="badge-delay-warning" title="Preceding treatment for ${app.escapeHtml(latest.patientName)} overran by ${diff}m. Staff: notify patient of potential delay."><i class="bi bi-clock-history"></i> Delay Notice (+${diff}m)</span>`;
  }

  function renderTreatmentLegend() {
    const list = document.getElementById('treatmentList');
    const badge = document.getElementById('treatmentCountBadge');
    const treatments = Clinic.TREATMENTS || [];

    if (badge) {
      badge.textContent = String(treatments.length).padStart(2, '0');
    }

    if (list) {
      list.innerHTML = '';
      treatments.forEach(function (t) {
        const item = document.createElement('div');
        item.className = 'treatment';
        item.innerHTML = `
          <i style="--c:${t.color}"></i>
          <div><b>${app.escapeHtml(t.name)}</b><small>${t.duration ? t.duration + ' min' : '30 min'}</small></div>
        `;
        list.appendChild(item);
      });
    }

    const oldList = document.getElementById('treatmentLegend');
    if (oldList) {
      oldList.innerHTML = '';
      treatments.forEach(function (t) {
        const li = document.createElement('li');
        li.className = 'd-inline-flex align-items-center gap-1.5 small';
        li.innerHTML = `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${t.color}"></span><span class="fw-medium text-dark">${t.name} (${t.duration || 30}m)</span>`;
        oldList.appendChild(li);
      });
    }
  }

  function renderSummary() {
    const list = document.getElementById('summaryList');
    const badge = document.getElementById('appointmentCountBadge');

    const dateISO = utils.toDateISO(currentDate);
    const todayISO = utils.toDateISO(new Date());

    if (badge) {
      if (currentView === 'week') {
        // Count all non-cancelled appointments across the whole week
        const weekDays = getWeekDays(currentDate);
        let weekTotal = 0;
        weekDays.forEach(d => {
          const iso = utils.toDateISO(d);
          weekTotal += getAppointmentsForDate(iso).filter(a => a.statusPill !== 'Canceled').length;
        });
        badge.textContent = weekTotal + ' Appointments This Week';
      } else {
        const isSunday = currentDate.getDay() === 0;
        if (isSunday) {
          badge.textContent = 'Clinic Closed on Sundays';
        } else {
          const appts = getAppointmentsForDate(dateISO);
          let total = appts.length;
          let dayWord = 'Today';
          if (dateISO !== todayISO) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (dateISO === utils.toDateISO(tomorrow)) dayWord = 'Tomorrow';
            else if (dateISO === utils.toDateISO(yesterday)) dayWord = 'Yesterday';
            else dayWord = 'on ' + utils.formatReadableDate(currentDate);
          }
          const chairSuffix = (currentDentistFilter === '1') ? ' (Room 2) ' : ((currentDentistFilter === '2') ? ' (Room 1) ' : ' ');
          badge.textContent = total + ' Appointments' + chairSuffix + dayWord;
        }
      }
    }

    const appts = getAppointmentsForDate(dateISO);
    let total = appts.length;

    if (!list) return;

    let pastCompleted = 0;
    let remaining = 0;
    if (dateISO === todayISO) {
      const now = new Date();
      appts.forEach(function (a) {
        const [h, m] = a.time.split(':').map((x) => parseInt(x, 10));
        const slotDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
        if (slotDate < now) {
          pastCompleted++;
        } else {
          remaining++;
        }
      });
    } else {
      remaining = total;
      pastCompleted = 0;
    }
    list.innerHTML = '';
    const items = [
      { label: 'Total appointments', value: total },
      { label: 'Past/completed', value: pastCompleted },
      { label: 'Remaining', value: remaining }
    ];
    items.forEach(function (it) {
      const li = document.createElement('li');
      li.className = 'summary-item';
      const lbl = document.createElement('span');
      lbl.textContent = it.label;
      const val = document.createElement('strong');
      val.textContent = it.value;
      li.appendChild(lbl);
      li.appendChild(val);
      list.appendChild(li);
    });
  }

  function getWeekDays(d) {
    const dayOfWeek = d.getDay(); // 0 = Sun, 1 = Mon ...
    const distToMon = (dayOfWeek === 0 ? -6 : 1) - dayOfWeek;
    const monday = new Date(d);
    monday.setDate(d.getDate() + distToMon);

    const days = [];
    for (let i = 0; i < 6; i++) { // Mon to Sat
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      days.push(day);
    }
    return days;
  }

  function updateTopLiveClock() {
    const el = document.getElementById('topLiveTimeDisplay');
    if (!el) return;
    const now = new Date();
    const nowH = now.getHours();
    const nowM = now.getMinutes();
    const now12 = nowH % 12 || 12;
    const nowAmpm = nowH >= 12 ? 'PM' : 'AM';
    el.textContent = `${String(now12).padStart(2, '0')}:${String(nowM).padStart(2, '0')} ${nowAmpm}`;
  }

  function renderGrid() {
    updateTopLiveClock();
    const table = document.getElementById('slotTable');
    if (!table) return;
    table.innerHTML = '';

    // Keep datePicker in sync
    const datePicker = document.getElementById('datePickerInput');
    if (datePicker && utils.toDateISO) {
      datePicker.value = utils.toDateISO(currentDate);
    }

    if (currentView === 'week') {
      renderWeekGrid(table);
    } else {
      renderDayGrid(table);
    }
    renderSummary();
  }

  function renderWeekGrid(table) {
    const weekDays = getWeekDays(currentDate);
    const container = document.createElement('div');
    container.className = 'week-view-grid';

    const columnsContainer = document.createElement('div');
    columnsContainer.className = 'week-columns-container';

    weekDays.forEach(day => {
      const dateISO = utils.toDateISO(day);
      const isSelectedDay = dateISO === utils.toDateISO(currentDate);
      const todayISO = utils.toDateISO(new Date());
      const isToday = dateISO === todayISO;
      const isPastDay = dateISO < todayISO;

      const dayName = day.toLocaleDateString('en-MY', { weekday: 'short' });
      const dayNum = day.getDate();
      const monthName = day.toLocaleDateString('en-MY', { month: 'short' });

      const allDayAppts = getAppointmentsForDate(dateISO).filter(a => currentStatusFilter === 'Canceled' ? a.statusPill === 'Canceled' : a.statusPill !== 'Canceled');
      const activeApptCount = allDayAppts.length;

      // Check if any dentist is on leave from MySQL server data
      let leaveReason = null;
      const mysqlLeaves = getDentistLeavesForDate(dateISO);
      if (mysqlLeaves.length > 0) {
        leaveReason = mysqlLeaves.map(l => l.dentistName + ': ' + l.reason).join(' | ');
      } else {
        try {
          if (window.Clinic && window.Clinic.getLeaveReasonForDate) {
            leaveReason = window.Clinic.getLeaveReasonForDate(dateISO);
          }
        } catch (err) {
          leaveReason = null;
        }
      }

      const col = document.createElement('div');
      col.className = 'week-day-col' + (isPastDay ? ' past-day' : '');

      // Day Header (Click to drill into Day view)
      const header = document.createElement('div');
      header.className = `week-day-header ${isSelectedDay ? 'selected' : ''} ${isToday ? 'today' : ''} ${isPastDay ? 'past' : ''}`;
      header.setAttribute('role', 'button');
      header.setAttribute('tabindex', '0');
      header.setAttribute('title', `Click to view full Day schedule for ${dayName}, ${dayNum} ${monthName}`);
      header.innerHTML = `
        <div class="d-flex justify-content-between align-items-center">
          <span class="day-name">${dayName}</span>
          ${isToday ? '<span class="badge text-white" style="background-color: var(--primary-teal); font-size: 0.6rem; padding: 2px 6px;">TODAY</span>' : (isPastDay ? '<span class="badge bg-secondary text-white" style="font-size: 0.6rem; padding: 2px 5px;">PAST</span>' : '')}
        </div>
        <div class="day-date">${dayNum} ${monthName}</div>
        <div class="day-count-badge">${activeApptCount} appointment${activeApptCount === 1 ? '' : 's'}</div>
      `;

      function switchToDay() {
        currentDate = new Date(day);
        currentView = 'day';
        const dayBtn = document.getElementById('dayViewBtn');
        const weekBtn = document.getElementById('weekViewBtn');
        if (dayBtn) dayBtn.classList.add('active');
        if (weekBtn) weekBtn.classList.remove('active');
        renderDateLabel();
        renderGrid();
      }

      header.addEventListener('click', switchToDay);
      header.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          switchToDay();
        }
      });
      col.appendChild(header);

      // Leave Notice if dentist on leave on this day
      if (leaveReason) {
        const leaveBanner = document.createElement('div');
        leaveBanner.className = 'alert alert-danger py-1 px-2 mb-2 text-center rounded-2 small';
        leaveBanner.style.fontSize = '0.72rem';
        leaveBanner.innerHTML = `<i class="bi bi-calendar-x me-1"></i> Dentist on Leave`;
        leaveBanner.title = 'Scheduled leave: ' + leaveReason;
        col.appendChild(leaveBanner);
      }

      // Column Body
      const body = document.createElement('div');
      body.className = 'week-day-body';

      if (allDayAppts.length === 0) {
        body.innerHTML = `
          <div class="text-center text-muted small py-4 my-auto">
            <i class="bi bi-calendar-check d-block fs-3 mb-1 opacity-50"></i>
            <span>No bookings</span>
          </div>
        `;
      } else {
        allDayAppts.sort((a, b) => parseTimeHHMM(a.time) - parseTimeHHMM(b.time));
        allDayAppts.forEach(appt => {
          const treatTheme = getTreatmentTheme(appt.treatmentId, appt.details);
          const isOngoing = isAppointmentActiveNow(appt, dateISO);
          const effectiveStatus = getEffectiveStatus(appt);

          let statusBadgeStyle = 'background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd;'; // Scheduled
          if (effectiveStatus === 'Waiting') {
            statusBadgeStyle = 'background: #fef3c7; color: #92400e; border: 1px solid #fde68a;'; // Waiting
          } else if (effectiveStatus === 'Completed') {
            statusBadgeStyle = 'background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0;'; // Completed
          } else if (effectiveStatus === 'Canceled') {
            statusBadgeStyle = 'background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca;'; // Canceled
          } else if (effectiveStatus === 'No-Show') {
            statusBadgeStyle = 'background: #fef2f2; color: #991b1b; border: 1px solid #fca5a5;'; // No-Show
          } else if (effectiveStatus === 'Past Scheduled') {
            statusBadgeStyle = 'background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1;'; // Past Scheduled
          }

          // Search & Filter support
          let isOpaque = false;
          let isHighlighted = false;
          if (currentStatusFilter !== 'All' && effectiveStatus !== currentStatusFilter) {
            isOpaque = true;
          }
          if (currentSearchQuery && currentSearchQuery.trim() !== '') {
            const query = currentSearchQuery.toLowerCase().trim();
            const patientName = (appt.patientName || '').toLowerCase();
            if (!patientName.includes(query)) {
              isOpaque = true;
            } else {
              isHighlighted = true;
            }
          }

          const card = document.createElement('div');
          card.className = 'week-appt-card shadow-xs' + (isOngoing ? ' in-progress-card' : '');
          card.style.backgroundColor = treatTheme.bg;
          card.style.borderLeft = `3px solid ${isOngoing ? '#0d9488' : treatTheme.border}`;
          card.setAttribute('tabindex', '0');
          card.setAttribute('role', 'button');
          card.setAttribute('aria-label', `Appointment for ${appt.patientName} at ${appt.time}`);

          if (isOpaque) {
            card.style.opacity = '0.3';
          } else if (isHighlighted) {
            card.style.boxShadow = `0 0 10px ${treatTheme.border}88`;
            card.style.transform = 'scale(1.02)';
          }

          const timingPill = getTimingPillHtml(appt, true);
          const delayNotice = getPrecedingOverrunNotice(appt, dateISO);

          const isTerminal = (effectiveStatus === 'Completed' || effectiveStatus === 'Canceled' || effectiveStatus === 'Cancelled' || effectiveStatus === 'No-Show');
          const isInProgress = !isTerminal && (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation' || isOngoing);

          card.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="badge bg-white text-dark border" style="font-size: 0.65rem;">
                <i class="bi bi-clock me-1"></i>${appt.time}${appt.endTime ? ' - ' + appt.endTime : ''}
              </span>
              <span class="badge text-white" style="background: ${treatTheme.border}; font-size: 0.6rem;">${appt.dentistInitials || 'DZ'}</span>
            </div>
            <div class="d-flex align-items-center gap-1 mb-1 flex-wrap">
              ${isInProgress ? '<span class="badge in-progress-badge text-white d-inline-flex align-items-center gap-1 shadow-xs" style="background: #0d9488; font-size: 0.6rem; padding: 1px 6px; border-radius: 4px; font-weight: 600;"><span class="live-dot-pulse"></span> In Progress</span>' : `<span class="badge" style="${statusBadgeStyle} font-size: 0.6rem; padding: 1px 5px;">${app.escapeHtml(effectiveStatus)}</span>`}
              ${timingPill}
              ${delayNotice}
              <span class="badge text-white" style="background: ${treatTheme.border}; font-size: 0.6rem; padding: 1px 5px;">${app.escapeHtml(treatTheme.name)}</span>
            </div>
            <div class="fw-bold text-dark text-truncate" style="font-size: 0.82rem;" title="${app.escapeHtml(appt.patientName)}">${app.escapeHtml(appt.patientName)}</div>
            <div class="text-truncate text-muted" style="font-size: 0.7rem;">${app.escapeHtml(appt.details || appt.phone || '')}</div>
            ${isInProgress ? `
              <div class="in-progress-live-bar mt-1.5 rounded-pill overflow-hidden" style="height: 4px; background: rgba(37, 99, 235, 0.15); width: 100%; border: 0.5px solid rgba(59, 130, 246, 0.3);" title="Active Consultation In Progress">
                <div style="height: 100%; width: 65%; background: linear-gradient(90deg, #2563eb, #38bdf8); border-radius: 9999px;"></div>
              </div>
            ` : ''}
          `;

          card.addEventListener('click', (e) => {
            e.stopPropagation();
            openDetailPopover(appt);
          });
          card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openDetailPopover(appt);
            }
          });
          body.appendChild(card);
        });
      }
      col.appendChild(body);

      // Footer quick booking button
      const footer = document.createElement('div');
      footer.className = 'week-day-footer mt-auto pt-2';

      if (isPastDay) {
        footer.innerHTML = `
          <button type="button" class="btn btn-sm btn-past-slot w-100 py-1" style="font-size: 0.75rem;" disabled title="Cannot add slots for past dates">
            <i class="bi bi-clock-history me-1"></i>Past Date
          </button>
        `;
      } else if (leaveReason) {
        footer.innerHTML = `
          <button type="button" class="btn btn-sm btn-light text-danger w-100 py-1 border-0" style="font-size: 0.75rem; cursor: not-allowed; background-color: #fee2e2;" disabled title="Dentist on scheduled leave: ${app.escapeHtml(leaveReason)}">
            <i class="bi bi-calendar-x me-1"></i>On Leave
          </button>
        `;
      } else {
        const slots = getSlotList();
        const allPassedToday = isToday && slots.every(s => isSlotPast(s, dateISO));
        if (allPassedToday) {
          footer.innerHTML = `
            <button type="button" class="btn btn-sm btn-past-slot w-100 py-1" style="font-size: 0.75rem;" disabled title="Clinic hours ended for today">
              <i class="bi bi-clock-history me-1"></i>Hours Ended
            </button>
          `;
        } else {
          footer.innerHTML = `
            <button type="button" class="btn btn-sm btn-outline-teal w-100 py-1" style="font-size: 0.75rem;">
              <i class="bi bi-plus-lg me-1"></i>Add Slot
            </button>
          `;
          footer.querySelector('button').addEventListener('click', () => {
            currentDate = new Date(day);
            let firstFreeSlot = '09:00';
            for (let i = 0; i < slots.length; i++) {
              const s = slots[i];
              if (!isSlotPast(s, dateISO) && s !== '13:00' && s !== '13:30' && !findAppointmentAt(dateISO, s)) {
                firstFreeSlot = s;
                break;
              }
            }
            openBookingModal(firstFreeSlot, dateISO);
          });
        }
      }
      col.appendChild(footer);

      columnsContainer.appendChild(col);
    });

    container.appendChild(columnsContainer);
    table.appendChild(container);
  }

  function renderDayGrid(table) {
    const dateISO = utils.toDateISO(currentDate);
    const slots = getSlotList();
    const todayISO = utils.toDateISO(new Date());
    const isToday = (dateISO === todayISO);

    // Check if any dentist is on scheduled leave for this date (live MySQL data)
    const dayLeaves = getDentistLeavesForDate(dateISO);
    if (dayLeaves.length > 0) {
      dayLeaves.forEach(function (lv) {
        const leaveBanner = document.createElement('div');
        leaveBanner.className = 'alert alert-warning d-flex align-items-center gap-2 m-3 mb-2 rounded-3';
        leaveBanner.innerHTML = `<i class="bi bi-calendar-x fs-5 text-danger"></i><div><strong>${app.escapeHtml(lv.dentistName)} is on scheduled leave:</strong> ${app.escapeHtml(lv.reason)}. Booking slots for this dentist are blocked on this date.</div>`;
        table.appendChild(leaveBanner);
      });
    }

    const isPastDate = dateISO < todayISO;
    if (isPastDate) {
      const pastBanner = document.createElement('div');
      pastBanner.className = 'alert alert-secondary d-flex align-items-center gap-2 m-3 mb-2 rounded-3 py-2 px-3 small';
      pastBanner.innerHTML = `<i class="bi bi-clock-history fs-5 text-secondary"></i><div><strong>Viewing Past Schedule:</strong> ${utils.formatReadableDate ? utils.formatReadableDate(currentDate) : dateISO} has passed. Slots cannot be added or booked for past dates.</div>`;
      table.appendChild(pastBanner);
    }

    const isSunday = currentDate.getDay() === 0;
    if (isSunday) {
      const sundayContainer = document.createElement('div');
      sundayContainer.className = 'p-4 m-3';
      sundayContainer.innerHTML = `
        <div class="alert alert-warning d-flex align-items-center gap-3 rounded-4 p-3 mb-4 shadow-xs">
          <i class="bi bi-door-closed fs-2 text-warning"></i>
          <div>
            <h6 class="fw-bold text-dark mb-1">Clinic Closed on Sundays</h6>
            <div class="text-secondary small">Klinik Pergigian Sofea Taman Tas operates Monday to Saturday from 9:00 AM to 5:00 PM (Rest break from 1:00 PM to 2:00 PM).</div>
          </div>
        </div>
        <div class="text-center py-5 bg-light rounded-4 border border-dashed border-slate-300">
          <div class="mb-3">
            <span class="d-inline-flex align-items-center justify-content-center rounded-circle bg-white shadow-xs text-secondary" style="width: 56px; height: 56px;">
              <i class="bi bi-calendar-x fs-3"></i>
            </span>
          </div>
          <h5 class="fw-bold text-dark mb-1">No Booked Appointments on Sunday</h5>
          <p class="text-muted small mb-0">The clinic is closed. Please navigate to Monday through Saturday to view or schedule appointments.</p>
        </div>
      `;
      table.appendChild(sundayContainer);
      return; // Do not render any timeline slot rows or appointment lists on Sunday
    }

    // UC-02 E1: Show empty-schedule notice when a working day has 0 appointments (slots remain clickable for booking)
    const totalDayAppts = getAppointmentsForDate(dateISO).filter(a => currentStatusFilter === 'Canceled' ? true : a.statusPill !== 'Canceled');
    if (totalDayAppts.length === 0) {
      const emptyBanner = document.createElement('div');
      emptyBanner.className = 'alert alert-info d-flex align-items-center gap-2 m-3 mb-2 rounded-3 py-2 px-3 small';
      emptyBanner.innerHTML = '<i class="bi bi-calendar2-check fs-5 text-info"></i><div><strong>No appointments scheduled for this date.</strong> Click any available time slot below to book a new appointment.</div>';
      table.appendChild(emptyBanner);
    }

    // Identify next appointment for today
    let nextApptId = null;
    if (isToday) {
      const now = new Date();
      const currentMins = now.getHours() * 60 + now.getMinutes();
      const appts = getAppointmentsForDate(dateISO);

      let minDiff = Infinity;
      appts.forEach(a => {
        if (a.statusPill === 'Canceled' || a.statusPill === 'Cancelled' || a.statusPill === 'Completed' || a.statusPill === 'No-Show' || a.statusPill === 'In Progress' || a.statusPill === 'In Consultation') return;
        if (a.status === 'Canceled' || a.status === 'Cancelled' || a.status === 'Completed' || a.status === 'No-Show' || a.status === 'In Progress' || a.status === 'In Consultation') return;
        const [h, m] = a.time.split(':');
        const apptMins = parseInt(h, 10) * 60 + parseInt(m, 10);
        if (apptMins >= currentMins && (apptMins - currentMins) < minDiff) {
          minDiff = apptMins - currentMins;
          nextApptId = a.id;
        }
      });
    }

    let scrollTargetElement = null;

    slots.forEach(function (slotTime) {
      const row = document.createElement('div');
      row.className = 'time-slot-row position-relative';
      row.dataset.hour = slotTime.split(':')[0];

      const timeEl = document.createElement('div');
      timeEl.className = 'time-label text-center text-muted fw-medium';
      timeEl.style.fontSize = '0.85rem';

      const [sh, sm] = slotTime.split(':');
      const hour = parseInt(sh, 10);
      const min = parseInt(sm, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;

      let isOngoingSlot = false;
      if (isToday) {
        const now = new Date();
        const currentMins = now.getHours() * 60 + now.getMinutes();
        const startMins = hour * 60 + min;
        const endMins = startMins + SLOT_INTERVAL_MIN;
        if (currentMins >= startMins && currentMins < endMins) {
          isOngoingSlot = true;
        }
      }

      if (isOngoingSlot) {
        timeEl.classList.remove('text-muted');
        timeEl.style.cssText = 'background: linear-gradient(135deg, #0d9488, #0f766e) !important; color: #ffffff !important; padding: 0.5rem 0.25rem; border-radius: 8px; box-shadow: 0 4px 10px rgba(13, 148, 136, 0.25);';
        timeEl.innerHTML = `<strong style="font-size: 1rem; color: #ffffff;">${String(hour12).padStart(2, '0')}:${sm}</strong><br><span class="badge bg-white rounded-pill mt-1" style="color: #0f766e; font-size: 0.6rem; font-weight: 700; letter-spacing: 0.5px; padding: 1px 6px;">CURRENT</span>`;
        scrollTargetElement = row;
      } else {
        timeEl.innerHTML = `${String(hour12).padStart(2, '0')}:${sm}<br><span style="font-size: 0.75rem;">${ampm}</span>`;
      }

      const cell = document.createElement('div');
      cell.className = 'time-slot-content position-relative';
      cell.dataset.slot = slotTime;

      // Draw modern "Current Time" live indicator if ongoing slot
      if (isOngoingSlot) {
        const now = new Date();
        const currentMins = now.getHours() * 60 + now.getMinutes();
        const slotFraction = (currentMins - (hour * 60 + min)) / SLOT_INTERVAL_MIN;
        const topPct = Math.max(5, Math.min(95, Math.round(slotFraction * 100)));

        const nowH = now.getHours();
        const nowM = now.getMinutes();
        const now12 = nowH % 12 || 12;
        const nowAmpm = nowH >= 12 ? 'PM' : 'AM';
        const liveTimeFormatted = `${String(now12).padStart(2, '0')}:${String(nowM).padStart(2, '0')} ${nowAmpm}`;

        // Stationary badge pinned at the top-center of this active slot box section
        const topSlotBadge = document.createElement('div');
        topSlotBadge.className = 'slot-current-time-badge';
        topSlotBadge.innerHTML = `
          <span class="live-pulse-dot"></span>
          <span>CURRENT TIME • ${liveTimeFormatted}</span>
        `;
        cell.appendChild(topSlotBadge);

        // Moving line indicating exact progress within the slot
        const nowLine = document.createElement('div');
        nowLine.className = 'timeline-now-line';
        nowLine.style.top = `${topPct}%`;
        nowLine.innerHTML = `
          <div class="timeline-live-node" title="Live clock position (${liveTimeFormatted})"></div>
        `;
        cell.appendChild(nowLine);
      }

      // Handle Clinic Break at 13:00 and 13:30 (Rest break 1:00 PM – 2:00 PM)
      if (slotTime === '13:00' || slotTime === '13:30') {
        cell.classList.add('d-flex', 'align-items-center', 'justify-content-center', 'bg-light-subtle');
        cell.innerHTML += '<span class="text-secondary" style="font-size: 0.85rem; font-style: italic;"><i class="bi bi-cup-hot text-warning me-1"></i> Clinic Rest Break (01:00 PM – 02:00 PM)</span>';
      } else {
        const past = isSlotPast(slotTime, dateISO);
        const nowCheck = new Date();
        const currentMinsCheck = nowCheck.getHours() * 60 + nowCheck.getMinutes();
        const startMinsCheck = hour * 60 + min;

        let slotAppts = findAppointmentsAt(dateISO, slotTime).filter(function (a) {
          if (a.statusPill === 'Canceled' && dateISO === todayISO && currentStatusFilter !== 'Canceled' && currentMinsCheck < startMinsCheck) {
            return false; // Hide future canceled appointments on today unless explicitly filtering Canceled
          }
          return true;
        });

        // Check if slot is covered by an ongoing appointment that started earlier
        const coveringAppt = slotAppts.length === 0 ? findAppointmentCovering(dateISO, slotTime) : null;

        if (slotAppts.length > 0) {
          const cardHost = slotAppts.length > 1 ? document.createElement('div') : cell;
          if (slotAppts.length > 1) {
            cardHost.className = 'd-flex gap-2 w-100 h-100 align-items-stretch';
            cell.appendChild(cardHost);
          }

          slotAppts.forEach(function (appt) {
            const treatTheme = getTreatmentTheme(appt.treatmentId, appt.details);
            const range = getApptRange(appt);
            const isMultiSlot = (range.end - range.start) > SLOT_INTERVAL_MIN;
            const roomLabel = getDentistRoom(appt);

            const card = document.createElement('div');
            card.className = 'appointment-card' + (isMultiSlot ? ' multi-start' : '');
            if (slotAppts.length > 1) {
              card.style.flex = '1 1 0';
              card.style.minWidth = '0';
            }
            card.dataset.apptId = appt.id;
            card.setAttribute('data-styled', 'true');
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `Appointment for ${appt.patientName}`);

            if (isMultiSlot) {
              cell.classList.add('has-multi-start');
            }

            const isOngoing = isAppointmentActiveNow(appt, dateISO);
            const effectiveStatus = getEffectiveStatus(appt);
            const isTerminal = (effectiveStatus === 'Completed' || effectiveStatus === 'Canceled' || effectiveStatus === 'Cancelled' || effectiveStatus === 'No-Show');
            const isInProgress = !isTerminal && (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation' || isOngoing);

            // Match treatment legend color
            card.style.backgroundColor = treatTheme.bg;
            card.style.borderLeft = `4px solid ${isInProgress ? '#2563eb' : treatTheme.border}`;
            if (isInProgress) {
              card.classList.add('in-progress-card');
            }

            // Status badge colors
            let statusBadgeStyle = 'background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd;'; // Scheduled (sky)
            if (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation') {
              statusBadgeStyle = 'background: #eff6ff; color: #1d4ed8; border: 1px solid #93c5fd; font-weight: 700;'; // In Progress (blue)
            } else if (effectiveStatus === 'Waiting') {
              statusBadgeStyle = 'background: #fef3c7; color: #92400e; border: 1px solid #fde68a;'; // Waiting (amber)
            } else if (effectiveStatus === 'Completed') {
              statusBadgeStyle = 'background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0;'; // Completed (green)
            } else if (effectiveStatus === 'Canceled') {
              statusBadgeStyle = 'background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca;'; // Canceled (red)
              card.style.opacity = '0.65';
            } else if (effectiveStatus === 'No-Show') {
              statusBadgeStyle = 'background: #fef2f2; color: #991b1b; border: 1px solid #fca5a5;'; // No-Show (red/wine)
              card.style.opacity = '0.65';
            } else if (effectiveStatus === 'Past Scheduled') {
              statusBadgeStyle = 'background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1;'; // Past Scheduled (slate)
              card.style.opacity = '0.85';
            }

            let isOpaque = false;
            let isHighlighted = false;

            if (currentStatusFilter !== 'All' && effectiveStatus !== currentStatusFilter) {
              isOpaque = true;
            }

            if (currentSearchQuery && currentSearchQuery.trim() !== '') {
              const query = currentSearchQuery.toLowerCase().trim();
              const patientName = (appt.patientName || '').toLowerCase();
              const patientPhone = (appt.phone || '').toLowerCase();
              if (!patientName.includes(query) && !patientPhone.includes(query)) {
                isOpaque = true;
              } else {
                isHighlighted = true;
              }
            }

            if (isOpaque) {
              card.style.opacity = '0.3';
            } else if (isHighlighted) {
              card.style.boxShadow = `0 0 12px ${treatTheme.border}88`;
              card.style.transform = 'scale(1.02)';
              card.style.transition = 'all 0.2s ease-in-out';
              card.style.zIndex = '10';
              card.style.position = 'relative';
              card.style.border = `2px solid ${treatTheme.border}`;
            }

            const timingPill = getTimingPillHtml(appt, false);
            const delayNotice = getPrecedingOverrunNotice(appt, dateISO);

            let progressPct = 50;
            if (appt.consultationStartTime) {
              const now = new Date();
              const curMins = now.getHours() * 60 + now.getMinutes();
              const startMins = parseTimeHHMM(appt.consultationStartTime);
              const totalDuration = Math.max(15, range.end - range.start);
              const elapsed = Math.max(0, curMins - startMins);
              progressPct = Math.min(100, Math.max(15, Math.round((elapsed / totalDuration) * 100)));
            } else {
              const now = new Date();
              const curMins = now.getHours() * 60 + now.getMinutes();
              const totalDuration = Math.max(15, range.end - range.start);
              const elapsed = curMins - range.start;
              if (elapsed > 0) {
                progressPct = Math.min(100, Math.max(15, Math.round((elapsed / totalDuration) * 100)));
              } else {
                progressPct = 35;
              }
            }

            card.innerHTML = `
              <div class="d-flex justify-content-between align-items-start h-100">
                <div class="d-flex flex-column justify-content-center h-100 flex-grow-1 pr-2" style="min-width: 0;">
                  <div class="d-flex align-items-center gap-1 mb-1 flex-wrap">
                    <span class="badge-status d-inline-block" style="${statusBadgeStyle} font-size: 0.7rem; padding: 2px 8px; border-radius: 4px; font-weight: 600;">
                      ${(effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation') ? '<span class="live-consultation-pulse me-1"></span>In Progress' : app.escapeHtml(effectiveStatus)}
                    </span>
                    ${timingPill}
                    ${delayNotice}
                    <span class="badge d-inline-block text-white" style="background: ${treatTheme.border}; font-size: 0.65rem; padding: 2px 7px; border-radius: 4px; font-weight: 600;">${app.escapeHtml(treatTheme.name)}</span>
                    <span class="badge d-inline-block" style="background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; font-size: 0.65rem; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${app.escapeHtml(roomLabel)}</span>
                    ${(appt.id === nextApptId && !isTerminal && !isInProgress) ? '<span class="badge ms-1" style="background-color: var(--primary-teal); font-size: 0.65rem; padding: 3px 6px;">Up Next</span>' : ''}
                  </div>
                  <h6 class="mb-0 text-truncate" style="color: #0f172a; font-weight: 700; font-size: 0.95rem;">${app.escapeHtml(appt.patientName)} <span style="font-weight: 400; color: #64748b; font-size: 0.85rem;">(${app.escapeHtml(appt.details || appt.phone)})</span></h6>
                  ${appt.notes ? `<div class="text-muted small mt-1 text-truncate"><i class="bi bi-card-text me-1"></i>${app.escapeHtml(appt.notes)}</div>` : ''}
                  ${isInProgress ? `
                    <div class="in-progress-live-bar mt-2 rounded-pill overflow-hidden position-relative" style="height: 6px; background: rgba(37, 99, 235, 0.2); width: 100%; border: 1px solid rgba(59, 130, 246, 0.4);" title="Active Consultation In Progress (${progressPct}%)">
                      <div style="height: 100%; width: ${progressPct}%; background: linear-gradient(90deg, #2563eb, #38bdf8); border-radius: 9999px; transition: width 0.4s ease;"></div>
                    </div>
                  ` : ''}
                </div>
                <div class="d-flex align-items-center gap-2 h-100 shrink-0 ms-2">
                  <span class="text-muted" style="font-size: 0.8rem; color: #64748b !important; font-weight: 500; white-space: nowrap;"><i class="bi bi-clock me-1"></i>${appt.time} - ${appt.endTime || 'XX:XX'}</span>
                  <div class="dentist-avatar text-white fw-bold d-flex align-items-center justify-content-center" style="background: ${treatTheme.border}; width: 28px; height: 28px; border-radius: 50%; font-size: 0.8rem; flex-shrink: 0;" title="${app.escapeHtml(appt.dentistName || 'Assigned Dentist')} (${app.escapeHtml(roomLabel)})">${appt.dentistInitials || 'DZ'}</div>
                </div>
              </div>
            `;

            // Synchronized hover for multi-slot cards
            if (isMultiSlot) {
              card.addEventListener('mouseenter', function () {
                document.querySelectorAll(`.appointment-card[data-appt-id="${appt.id}"]`).forEach(el => el.classList.add('multi-hover'));
              });
              card.addEventListener('mouseleave', function () {
                document.querySelectorAll(`.appointment-card[data-appt-id="${appt.id}"]`).forEach(el => el.classList.remove('multi-hover'));
              });
            }

            card.addEventListener('click', function (e) {
              e.stopPropagation();
              openDetailPopover(appt);
            });
            card.addEventListener('keydown', function (e) {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openDetailPopover(appt);
              }
            });
            cardHost.appendChild(card);
          });

        } else if (coveringAppt) {
          // Continuation of a multi-slot appointment (e.g. 60-minute appointment extending into this slot)
          const isOngoing = isAppointmentActiveNow(coveringAppt, dateISO);
          const covTheme = getTreatmentTheme(coveringAppt.treatmentId, coveringAppt.details);
          const covRange = getApptRange(coveringAppt);
          const slotMins = hour * 60 + min;
          const isLastCoveringSlot = (slotMins + SLOT_INTERVAL_MIN >= covRange.end);

          cell.classList.add('has-multi-continuation');
          cell.classList.add(isLastCoveringSlot ? 'has-multi-end' : 'has-multi-middle');

          const continuationCard = document.createElement('div');
          continuationCard.className = 'appointment-card continuation ' + (isLastCoveringSlot ? 'multi-end' : 'multi-middle');
          continuationCard.dataset.apptId = coveringAppt.id;
          continuationCard.style.cssText = `background: ${covTheme.bg}; border-left: 4px solid ${isOngoing ? '#0d9488' : covTheme.border} !important; cursor: pointer; ${isOngoing ? 'box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.25);' : ''}`;
          continuationCard.setAttribute('tabindex', '0');
          continuationCard.setAttribute('role', 'button');
          continuationCard.setAttribute('aria-label', `Continuation of appointment for ${coveringAppt.patientName}`);
          continuationCard.setAttribute('title', `${coveringAppt.patientName} (${coveringAppt.time} – ${coveringAppt.endTime}) — ${covTheme.name}`);

          // Filter & Search support
          let isOpaque = false;
          let isHighlighted = false;
          if (currentStatusFilter !== 'All' && coveringAppt.statusPill !== currentStatusFilter) {
            isOpaque = true;
          }
          if (currentSearchQuery && currentSearchQuery.trim() !== '') {
            const query = currentSearchQuery.toLowerCase().trim();
            const patientName = (coveringAppt.patientName || '').toLowerCase();
            if (!patientName.includes(query)) {
              isOpaque = true;
            } else {
              isHighlighted = true;
            }
          }
          if (isOpaque) {
            continuationCard.style.opacity = '0.3';
          } else if (isHighlighted) {
            continuationCard.style.boxShadow = `0 0 10px ${covTheme.border}88`;
          }

          const covEffectiveStatus = getEffectiveStatus(coveringAppt);
          const isCovInProgress = covEffectiveStatus === 'In Progress' || covEffectiveStatus === 'In Consultation' || isOngoing;

          // Buffer & Completion details inside continuation slot
          if (isLastCoveringSlot && covRange.end < slotMins + SLOT_INTERVAL_MIN) {
            const bufStartStr = formatTimeHHMM(covRange.end);
            const bufEndStr = formatTimeHHMM(covRange.end + BUFFER_MIN);
            continuationCard.innerHTML = `
              <div class="d-flex align-items-center justify-content-between h-100 px-2 py-1 flex-wrap gap-2">
                <div class="d-flex align-items-center gap-2">
                  <span class="badge bg-white text-secondary border shadow-xs d-inline-flex align-items-center" style="font-size: 0.72rem; font-weight: 500;">
                    <i class="bi bi-clock me-1 text-muted"></i>Concludes at ${bufStartStr}
                  </span>
                  <span class="text-dark fw-bold small text-truncate" style="font-size: 0.85rem;">
                    ${app.escapeHtml(coveringAppt.patientName)}
                  </span>
                  ${isCovInProgress ? `
                    <span class="badge in-progress-badge d-inline-flex align-items-center gap-1 text-white shadow-xs" style="background: linear-gradient(135deg, #1d4ed8, #2563eb); font-size: 0.62rem; padding: 1px 6px; border-radius: 4px; font-weight: 700;">
                      <span class="live-dot-pulse"></span> In Progress
                    </span>
                  ` : ''}
                </div>
                <div class="d-flex align-items-center gap-2">
                  ${isCovInProgress ? `
                    <div class="in-progress-live-bar rounded-pill overflow-hidden" style="height: 5px; width: 80px; background: rgba(37, 99, 235, 0.2); border: 1px solid rgba(59, 130, 246, 0.4);">
                      <div style="height: 100%; width: 75%; background: linear-gradient(90deg, #2563eb, #38bdf8); border-radius: 9999px;"></div>
                    </div>
                  ` : ''}
                  <span class="badge d-inline-flex align-items-center gap-1 shadow-xs" style="background: #fef3c7; color: #92400e; border: 1px solid #fde68a; font-size: 0.75rem; padding: 4px 9px; font-weight: 600;">
                    <i class="bi bi-cup-hot text-amber-600"></i> Cleaning buffer ${bufStartStr}–${bufEndStr}
                  </span>
                </div>
              </div>
            `;
          } else {
            continuationCard.innerHTML = `
              <div class="d-flex align-items-center justify-content-between h-100 px-2 py-1">
                <span class="badge bg-white text-secondary border shadow-xs d-inline-flex align-items-center" style="font-size: 0.72rem; font-weight: 500;">
                  <i class="bi bi-clock me-1 text-muted"></i>Continues until ${formatTimeHHMM(covRange.end)}
                </span>
                <span class="text-dark fw-bold small text-truncate" style="font-size: 0.85rem;">
                  Continuation: ${app.escapeHtml(coveringAppt.patientName)}
                </span>
                ${isCovInProgress ? `
                  <span class="badge in-progress-badge d-inline-flex align-items-center gap-1 text-white shadow-xs" style="background: linear-gradient(135deg, #1d4ed8, #2563eb); font-size: 0.62rem; padding: 1px 6px; border-radius: 4px; font-weight: 700;">
                    <span class="live-dot-pulse"></span> In Progress
                  </span>
                ` : ''}
              </div>
            `;
          }

          // Synchronized hover for multi-slot cards
          continuationCard.addEventListener('mouseenter', function () {
            document.querySelectorAll(`.appointment-card[data-appt-id="${coveringAppt.id}"]`).forEach(el => el.classList.add('multi-hover'));
          });
          continuationCard.addEventListener('mouseleave', function () {
            document.querySelectorAll(`.appointment-card[data-appt-id="${coveringAppt.id}"]`).forEach(el => el.classList.remove('multi-hover'));
          });

          continuationCard.addEventListener('click', function (e) {
            e.stopPropagation();
            openDetailPopover(coveringAppt);
          });
          continuationCard.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openDetailPopover(coveringAppt);
            }
          });
          cell.appendChild(continuationCard);

        } else if (dayLeaves.length > 0 && (currentDentistFilter !== 'All' || (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.dentists) && dayLeaves.length >= window.SERVER_DATA.dentists.length))) {
          const leaveSummary = dayLeaves.map(l => `${l.dentistName}: ${l.reason}`).join('; ');
          cell.classList.add('bg-light', 'text-muted', 'd-flex', 'align-items-center');
          cell.innerHTML += `<span class="small fst-italic text-danger"><i class="bi bi-calendar-x me-1"></i> Dentist on Leave</span>`;
          cell.title = 'Dentist on scheduled leave: ' + leaveSummary;
        } else if (isSunday) {
          cell.classList.add('bg-light', 'text-muted', 'd-flex', 'align-items-center');
          cell.innerHTML += '<span class="small fst-italic text-secondary"><i class="bi bi-door-closed me-1"></i> Clinic Closed (Sunday)</span>';
          cell.title = 'Clinic is closed on Sundays';
        } else if (past) {
          cell.classList.add('bg-light', 'text-muted', 'd-flex', 'align-items-center');
          cell.innerHTML += '<span class="small fst-italic">Past slot</span>';
          cell.title = 'Time before now — not clickable';
        } else {
          const freeEl = document.createElement('div');
          freeEl.setAttribute('tabindex', '0');
          freeEl.setAttribute('role', 'button');
          freeEl.setAttribute('aria-label', `Free slot at ${slotTime} — click or press Enter to book`);
          freeEl.style.cssText = `opacity:0.4; height:100%; display:flex; align-items:center; cursor:pointer; font-size:0.85rem; ${isOngoingSlot ? 'padding-top: 16px;' : ''}`;
          freeEl.className = 'text-muted hover:text-dark';
          freeEl.textContent = 'Free slot — click to book';
          freeEl.addEventListener('click', function () {
            openBookingModal(slotTime);
          });
          freeEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openBookingModal(slotTime);
            }
          });
          cell.appendChild(freeEl);
        }
      }

      row.appendChild(timeEl);
      row.appendChild(cell);
      table.appendChild(row);
    });

    // Auto-scroll to current time once per session/day
    if (scrollTargetElement && !window.__hasScrolledToNow) {
      window.__hasScrolledToNow = true;
      setTimeout(() => {
        scrollTargetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 200);
    }
  }

  function populateTreatmentSelect() {
    const select = document.getElementById('treatmentType');
    if (!select) return;
    // keep placeholder
    select.innerHTML = '<option value="">Select treatment</option>';
    const treatments = Clinic.TREATMENTS || [];
    treatments.forEach(function (t) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.duration ? `${t.name} (~${t.duration} min)` : t.name;
      select.appendChild(opt);
    });
  }

  function resetForm() {
    const form = document.getElementById('appointmentForm');
    if (form) form.reset();
    clearFieldErrors();
    const panel = document.getElementById('formErrorPanel');
    if (panel) {
      panel.classList.add('hidden');
      panel.textContent = '';
    }
    selectedSlotTime = null;
    editingAppointmentId = null;
  }

  function clearFieldErrors() {
    const errs = document.querySelectorAll('.field-error');
    errs.forEach(function (el) {
      el.textContent = '';
    });
  }

  function showFieldError(field, msg) {
    const el = document.querySelector('[data-error-for="' + field + '"]');
    if (el) el.textContent = msg || '';
  }

  function showFormError(msg) {
    const panel = document.getElementById('formErrorPanel');
    if (panel) {
      panel.textContent = msg;
      panel.classList.remove('hidden');
    }
  }

  function populateTimeSlots(selectId, dateISO) {
    const select = document.getElementById(selectId);
    if (!select) return;
    select.innerHTML = '';
    const slots = getSlotList();
    const modalDateInput = document.getElementById('modalDate');
    const targetDate = dateISO || (modalDateInput && modalDateInput.value) || utils.toDateISO(currentDate);

    const isSunday = new Date(targetDate + 'T00:00:00').getDay() === 0;
    if (isSunday) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.disabled = true;
      opt.selected = true;
      opt.textContent = 'Clinic Closed on Sundays';
      select.appendChild(opt);
      return;
    }

    slots.forEach(slot => {
      if (slot === '13:00' || slot === '13:30') return;

      const opt = document.createElement('option');
      opt.value = slot;

      if (isSlotPast(slot, targetDate)) {
        opt.disabled = true;
        opt.textContent = `${slot} (Past)`;
      } else {
        opt.textContent = slot;
      }
      select.appendChild(opt);
    });
  }

  let appointmentModalInstance = null;

  function hideModal() {
    if (appointmentModalInstance) {
      appointmentModalInstance.hide();
    } else if (window.bootstrap) {
      const modalEl = document.getElementById('appointmentModal');
      if (modalEl) {
        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        if (modalInstance) modalInstance.hide();
      }
    }
    resetForm();
  }

  function openBookingModal(slotTime, targetDate) {
    const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
    let bookingDate = targetDate || utils.toDateISO(currentDate);

    // Guard: Prevent booking for past dates
    if (bookingDate < todayISO) {
      bookingDate = todayISO;
    }

    selectedSlotTime = slotTime;
    editingAppointmentId = null;
    populateTreatmentSelect();

    const form = document.getElementById('appointmentForm');
    if (form) {
      form.reset();
      if (form.modalDate) {
        form.modalDate.value = bookingDate;
        form.modalDate.min = todayISO;
      }
      if (form.modalDentist) {
        form.modalDentist.value = (currentDentistFilter !== 'All') ? currentDentistFilter : '1';
      }
    }

    populateTimeSlots('modalTimeSlot', bookingDate);

    const timeSelect = document.getElementById('modalTimeSlot');
    if (timeSelect && slotTime) {
      timeSelect.value = slotTime;
      // If the selected slot is disabled (past), select first enabled option
      if (timeSelect.selectedOptions && timeSelect.selectedOptions[0] && timeSelect.selectedOptions[0].disabled) {
        const firstEnabled = Array.from(timeSelect.options).find(opt => !opt.disabled);
        if (firstEnabled) {
          timeSelect.value = firstEnabled.value;
          selectedSlotTime = firstEnabled.value;
        }
      }
    }

    const modalTitle = document.querySelector('#appointmentModal .modal-title');
    if (modalTitle) modalTitle.innerHTML = '<i class="bi bi-calendar-plus text-teal me-2"></i> Book New Appointment';

    const confirmBtn = document.querySelector('#appointmentModal button[type="submit"]');
    if (confirmBtn) confirmBtn.textContent = 'Confirm Booking';

    if (window.bootstrap) {
      const el = document.getElementById('appointmentModal');
      appointmentModalInstance = bootstrap.Modal.getOrCreateInstance(el);
      appointmentModalInstance.show();
    }
  }

  let currentDetailModal = null;
  let currentDetailApptId = null;

  function refreshOpenDetailModal(targetApptId) {
    const modalEl = document.getElementById('appointmentDetailModal');
    if (!modalEl || !modalEl.classList.contains('show') || !currentDetailApptId) return;
    if (targetApptId && targetApptId !== currentDetailApptId) return;

    const liveAppt = (Clinic.APPOINTMENTS || []).find(a => a.id === currentDetailApptId);
    if (!liveAppt) return;

    const effectiveStatus = getEffectiveStatus(liveAppt);
    const statusEl = document.getElementById('detailStatusPill');
    const headerBg = document.getElementById('detailHeaderBg');

    let bgCol = '#f0fdf4';
    let pillBg = '#166534';
    let pillText = '#ffffff';
    let statusText = effectiveStatus;

    const roomLabel = getDentistRoom(liveAppt);

    if (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation') {
      bgCol = '#eff6ff'; pillBg = '#1d4ed8'; pillText = '#ffffff'; statusText = 'In Progress (' + roomLabel + ')';
    } else if (effectiveStatus === 'Waiting') {
      bgCol = '#fff7ed'; pillBg = '#c2410c'; pillText = '#ffffff'; statusText = 'Waiting (Checked In)';
    } else if (effectiveStatus === 'Completed') {
      bgCol = '#f8fafc'; pillBg = '#475569'; pillText = '#ffffff';
    } else if (effectiveStatus === 'Canceled' || effectiveStatus === 'No-Show') {
      bgCol = '#fef2f2'; pillBg = '#991b1b'; pillText = '#ffffff';
    } else if (effectiveStatus === 'Past Scheduled') {
      bgCol = '#f8fafc'; pillBg = '#475569'; pillText = '#ffffff';
    }

    if (statusEl) {
      statusEl.textContent = statusText;
      statusEl.style.backgroundColor = pillBg;
      statusEl.style.color = pillText;
    }
    if (headerBg) {
      headerBg.style.backgroundColor = bgCol;
    }

    const statusSelectEl = document.getElementById('detailStatusSelect');
    if (statusSelectEl) {
      const normalizedOpt = (effectiveStatus === 'Past Scheduled') ? 'Scheduled' : effectiveStatus;
      statusSelectEl.value = normalizedOpt;
    }

    // Refresh Check In button
    const btnCheckIn = document.getElementById('btnCheckInAppt');
    if (btnCheckIn) {
      const isTerminalStatus = effectiveStatus === 'Canceled' || effectiveStatus === 'Completed' || effectiveStatus === 'No-Show';
      if (isTerminalStatus) {
        btnCheckIn.style.display = 'none';
      } else if (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation') {
        btnCheckIn.style.display = 'inline-flex';
        btnCheckIn.disabled = true;
        btnCheckIn.className = 'btn btn-checkin-done align-items-center gap-1.5 fw-bold px-3 py-2';
        btnCheckIn.style.cssText = 'display: inline-flex; font-size: 0.85rem; background: #1e40af !important; color: #ffffff !important; font-weight: 700 !important; border: 1.5px solid #1d4ed8 !important; opacity: 1 !important; box-shadow: 0 2px 8px rgba(30, 64, 175, 0.35) !important; cursor: default !important;';
        btnCheckIn.innerHTML = '<i class="bi bi-play-circle-fill text-white"></i> In Progress (' + app.escapeHtml(roomLabel) + ')';
      } else if (effectiveStatus === 'Waiting') {
        btnCheckIn.style.display = 'inline-flex';
        btnCheckIn.disabled = true;
        btnCheckIn.className = 'btn btn-checkin-done align-items-center gap-1.5 fw-bold px-3 py-2';
        btnCheckIn.style.cssText = 'display: inline-flex; font-size: 0.85rem; background: #d97706 !important; color: #ffffff !important; font-weight: 700 !important; border: 1.5px solid #b45309 !important; opacity: 1 !important; box-shadow: 0 2px 8px rgba(217, 119, 6, 0.35) !important; cursor: default !important;';
        btnCheckIn.innerHTML = '<i class="bi bi-check-circle-fill text-white"></i> Checked In (Waiting)';
      } else {
        btnCheckIn.style.display = 'inline-flex';
        btnCheckIn.disabled = false;
        btnCheckIn.className = 'btn btn-primary btn-checkin-active align-items-center gap-1.5 fw-bold px-3 py-2';
        btnCheckIn.style.cssText = 'display: inline-flex; font-size: 0.85rem; background: #2563eb !important; color: #ffffff !important; font-weight: 700 !important; border: 1px solid #1d4ed8 !important; opacity: 1 !important; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.5) !important;';
        btnCheckIn.innerHTML = '<i class="bi bi-box-arrow-in-right text-white"></i> Check In';
      }
    }
  }

  function openDetailPopover(appt) {
    if (app.getRole && app.getRole() !== 'admin') return;
    currentDetailApptId = appt.id;
    const treatment = app.getTreatmentById ? app.getTreatmentById(appt.treatmentId) : { name: appt.treatmentId };

    // Format display dentist name & room dynamically based on assigned dentist
    const roomShort = getDentistRoom(appt);
    const dentistDisplayName = appt.dentistName || (appt.dentistId == 2 ? 'Dr. Faizal bin Azman' : 'Dr. Zarul Ikhwan');
    const roomDisplayName = roomShort + ' - KPSTT Taman Tas';

    // Set text contents
    document.getElementById('detailPatientName').textContent = appt.patientName || 'Unknown Patient';
    const detailPhoneEl = document.getElementById('detailPhone');
    if (detailPhoneEl) detailPhoneEl.textContent = appt.phone || 'Not recorded';
    document.getElementById('detailTreatment').textContent = treatment.name || appt.details || 'General Checkup';
    document.getElementById('detailTime').textContent = `${appt.time} - ${appt.endTime || 'XX:XX'}`;
    document.getElementById('detailDentist').textContent = dentistDisplayName;
    document.getElementById('detailLocation').textContent = roomDisplayName;

    const notesEl = document.getElementById('detailNotes');
    if (notesEl) {
      const remarkText = (appt.notes || '').trim();
      if (remarkText) {
        notesEl.textContent = remarkText;
        notesEl.classList.remove('text-muted', 'fst-italic');
        notesEl.classList.add('text-dark');
      } else {
        notesEl.textContent = 'No remarks recorded for this appointment.';
        notesEl.classList.add('text-muted', 'fst-italic');
        notesEl.classList.remove('text-dark');
      }
    }

    const statusEl = document.getElementById('detailStatusPill');
    const headerBg = document.getElementById('detailHeaderBg');

    const effectiveStatus = getEffectiveStatus(appt);

    // Default style
    let bgCol = '#f0fdf4';
    let pillBg = '#166534';
    let pillText = '#ffffff';
    let statusText = effectiveStatus;

    if (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation') {
      bgCol = '#eff6ff'; pillBg = '#1d4ed8'; pillText = '#ffffff'; statusText = 'In Progress (' + roomShort + ')';
    } else if (effectiveStatus === 'Waiting') {
      bgCol = '#fff7ed'; pillBg = '#c2410c'; pillText = '#ffffff'; statusText = 'Waiting (Checked In)';
    } else if (effectiveStatus === 'Completed') {
      bgCol = '#f8fafc'; pillBg = '#475569'; pillText = '#ffffff';
    } else if (effectiveStatus === 'Canceled' || effectiveStatus === 'No-Show') {
      bgCol = '#fef2f2'; pillBg = '#991b1b'; pillText = '#ffffff';
    } else if (effectiveStatus === 'Past Scheduled') {
      bgCol = '#f8fafc'; pillBg = '#475569'; pillText = '#ffffff';
    }

    statusEl.textContent = statusText;
    statusEl.style.backgroundColor = pillBg;
    statusEl.style.color = pillText;
    headerBg.style.backgroundColor = bgCol;

    // Wire UC-04 direct status dropdown (Scheduled / Waiting / In Progress / Completed / No-Show / Canceled)
    const statusSelectEl = document.getElementById('detailStatusSelect');
    if (statusSelectEl) {
      const normalizedStatus = (effectiveStatus === 'Past Scheduled') ? 'Scheduled' : effectiveStatus;
      statusSelectEl.value = normalizedStatus;
      statusSelectEl.onchange = async function () {
        const nextStatus = this.value;
        const todayCheckISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
        if (nextStatus === 'Waiting' && appt.dateISO && appt.dateISO !== todayCheckISO) {
          if (!confirm('This appointment is scheduled for ' + appt.dateISO + '. Do you want to check in early?')) {
            this.value = normalizedStatus;
            return;
          }
        }
        statusSelectEl.disabled = true;
        const res = await updateAppointmentById(appt.id, {
          statusPill: nextStatus,
          status: nextStatus
        });
        statusSelectEl.disabled = false;
        if (res && res.success) {
          try {
            if (typeof BroadcastChannel !== 'undefined') {
              const bc = new BroadcastChannel('kpst_clinic_sync');
              bc.postMessage({ type: 'STATUS_CHANGED', apptId: appt.id, status: nextStatus, source: 'front-desk' });
            }
          } catch (bcErr) { }
          renderGrid();
          renderSummary();
          refreshOpenDetailModal(appt.id);
          if (app.showToast) {
            app.showToast('Status Updated', appt.patientName + ' is now marked as ' + nextStatus + '.', 'success');
          }
        }
      };
    }

    // Treatment Timing Status Display in detail modal
    const timingSec = document.getElementById('detailTimingSection');
    const timingBadge = document.getElementById('detailTimingBadge');
    const timingSummary = document.getElementById('detailTimingSummary');
    const overrunNotice = document.getElementById('detailOverrunNotice');
    const overrunText = document.getElementById('detailOverrunNoticeText');

    if (timingSec) {
      // Helper to cleanly hide the overrun warning alert and clear text
      const hideOverrunNotice = () => {
        if (overrunNotice) {
          overrunNotice.style.setProperty('display', 'none', 'important');
        }
        if (overrunText) {
          overrunText.innerHTML = '';
        }
      };

      if (appt.statusPill === 'Completed') {
        timingSec.style.display = 'block';
        const diff = appt.timingDiffMinutes !== undefined ? appt.timingDiffMinutes : 0;
        const actualEnd = appt.actualEndTime || appt.endTime;

        if (appt.timingStatus === 'overrun' || diff > 2) {
          timingBadge.className = 'badge badge-timing-overrun';
          timingBadge.innerHTML = `<i class="bi bi-exclamation-triangle-fill"></i> Overrun +${diff}m`;
          timingSummary.innerHTML = `Scheduled: <strong>${appt.time} – ${appt.endTime}</strong> • Actual End: <strong>${actualEnd}</strong> (+${diff}m extra duration)`;

          if (overrunNotice && overrunText) {
            overrunNotice.style.setProperty('display', 'flex', 'important');
            overrunText.innerHTML = `<strong>Schedule Delay Alert:</strong> Treatment exceeded its scheduled duration by <strong>${diff} minutes</strong>. Front desk staff should inform upcoming patients of potential waiting times.`;
          }
        } else if (appt.timingStatus === 'earlier' || diff < -2) {
          timingBadge.className = 'badge badge-timing-early';
          timingBadge.innerHTML = `<i class="bi bi-clock-history"></i> Ended Early (-${Math.abs(diff)}m)`;
          timingSummary.innerHTML = `Scheduled: <strong>${appt.time} – ${appt.endTime}</strong> • Actual End: <strong>${actualEnd}</strong> (${Math.abs(diff)}m ahead of schedule)`;
          hideOverrunNotice();
        } else {
          timingBadge.className = 'badge badge-timing-ontime';
          timingBadge.innerHTML = `<i class="bi bi-check2-circle"></i> On Time`;
          timingSummary.innerHTML = `Scheduled: <strong>${appt.time} – ${appt.endTime}</strong> • Actual End: <strong>${actualEnd}</strong> (Completed on schedule)`;
          hideOverrunNotice();
        }
      } else {
        timingSec.style.display = 'none';
        hideOverrunNotice();
      }
    }

    // Show modal
    if (!currentDetailModal && window.bootstrap) {
      currentDetailModal = new bootstrap.Modal(document.getElementById('appointmentDetailModal'));
    }
    if (currentDetailModal) currentDetailModal.show();

    // Wire up action buttons
    const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
    const isPastAppt = appt.dateISO < todayISO;
    const isPastScheduled = effectiveStatus === 'Past Scheduled';
    const isTerminalStatus = effectiveStatus === 'Canceled' || effectiveStatus === 'Completed' || effectiveStatus === 'No-Show';

    const btnCancel = document.getElementById('btnCancelAppt');
    const btnNoShow = document.getElementById('btnNoShowAppt');
    const btnReschedule = document.querySelector('.btn-reschedule');
    const btnComplete = document.getElementById('btnCompleteAppt');

    // 1. Cancel and No-Show Buttons
    if (isPastScheduled) {
      if (btnCancel) {
        btnCancel.classList.add('d-none');
        btnCancel.style.setProperty('display', 'none', 'important');
      }
      if (btnNoShow) {
        btnNoShow.classList.remove('d-none');
        btnNoShow.style.setProperty('display', 'inline-flex', 'important');
        btnNoShow.disabled = false;
        btnNoShow.onclick = function () {
          const cancelModalEl = document.getElementById('cancelConfirmModal');
          const cancelTitle = document.getElementById('cancelConfirmTitle');
          const cancelMsg = document.getElementById('cancelConfirmMsg');
          const confirmBtn = document.getElementById('confirmCancelBtn');

          if (cancelTitle) cancelTitle.textContent = 'Record Patient No-Show?';
          if (cancelMsg) {
            cancelMsg.textContent = `Are you sure you want to mark ${appt.patientName} (${appt.time}) as No-Show? This will record that the patient did not attend their scheduled appointment.`;
          }
          if (confirmBtn) {
            confirmBtn.textContent = 'Yes, Record No-Show';
          }

          if (cancelModalEl && window.bootstrap) {
            const cancelModal = new bootstrap.Modal(cancelModalEl);
            confirmBtn.onclick = function () {
              const timeStamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const existingNotes = appt.notes ? appt.notes + ' ' : '';
              updateAppointmentById(appt.id, {
                statusPill: 'No-Show',
                notes: existingNotes + `[No-Show recorded at ${timeStamp}]`
              });
              renderGrid();
              if (app.showToast) {
                app.showToast(`Marked ${appt.patientName} as No-Show.`, 'warning');
              }
              cancelModal.hide();
              if (currentDetailModal) currentDetailModal.hide();
            };
            cancelModal.show();
          } else {
            updateAppointmentById(appt.id, { statusPill: 'No-Show' });
            renderGrid();
            if (app.showToast) app.showToast(`Marked ${appt.patientName} as No-Show.`, 'warning');
            if (currentDetailModal) currentDetailModal.hide();
          }
        };
      }
    } else {
      if (btnNoShow) {
        btnNoShow.classList.add('d-none');
        btnNoShow.style.setProperty('display', 'none', 'important');
      }
      if (btnCancel) {
        btnCancel.classList.remove('d-none');
        btnCancel.style.setProperty('display', 'inline-flex', 'important');
        if (isTerminalStatus || isPastAppt) {
          btnCancel.disabled = true;
          btnCancel.title = isTerminalStatus ? `Appointment is already ${effectiveStatus.toLowerCase()}` : 'Cannot cancel past appointments';
        } else {
          btnCancel.disabled = false;
          btnCancel.title = 'Cancel this appointment';
          btnCancel.onclick = function () {
            const cancelModalEl = document.getElementById('cancelConfirmModal');
            const cancelTitle = document.getElementById('cancelConfirmTitle');
            const cancelMsg = document.getElementById('cancelConfirmMsg');
            const confirmBtn = document.getElementById('confirmCancelBtn');

            if (cancelTitle) cancelTitle.textContent = 'Cancel Appointment?';
            if (cancelMsg) {
              cancelMsg.textContent = `Are you sure you want to cancel the appointment for ${appt.patientName} at ${appt.time}? The slot will be freed, and the record will be archived.`;
            }
            if (confirmBtn) {
              confirmBtn.textContent = 'Yes, Cancel';
            }

            if (cancelModalEl && window.bootstrap) {
              const cancelModal = new bootstrap.Modal(cancelModalEl);
              confirmBtn.onclick = function () {
                cancelAppointmentById(appt.id);
                renderGrid();
                if (app.showToast) {
                  app.showToast('Appointment canceled — ' + appt.time, 'success');
                }
                cancelModal.hide();
                if (currentDetailModal) currentDetailModal.hide();
              };
              cancelModal.show();
            } else {
              cancelAppointmentById(appt.id);
              renderGrid();
              if (app.showToast) app.showToast('Appointment canceled — ' + appt.time, 'success');
              if (currentDetailModal) currentDetailModal.hide();
            }
          };
        }
      }
    }

    // 2. Reschedule Button
    if (btnReschedule) {
      const newBtnReschedule = btnReschedule.cloneNode(true);
      btnReschedule.parentNode.replaceChild(newBtnReschedule, btnReschedule);

      if (effectiveStatus === 'Canceled' || effectiveStatus === 'Completed') {
        newBtnReschedule.disabled = true;
      } else {
        newBtnReschedule.disabled = false;
        newBtnReschedule.onclick = function () {
          if (currentDetailModal) currentDetailModal.hide();
          const reschDate = (appt.dateISO && appt.dateISO >= todayISO) ? appt.dateISO : todayISO;
          openBookingModal(appt.time, reschDate);

          editingAppointmentId = appt.id;

          const form = document.getElementById('appointmentForm');
          if (form) {
            form.patientName.value = appt.patientName || '';
            form.phoneNumber.value = appt.phone || '';
            form.treatmentType.value = appt.treatmentId || '';
            if (form.modalDate) {
              form.modalDate.value = reschDate;
              form.modalDate.min = todayISO;
            }
            if (form.modalDentist) {
              const docId = appt.dentistId || (appt.dentist ? appt.dentist.dentist_id : ((appt.dentistName && appt.dentistName.indexOf('Faizal') !== -1) ? 2 : 1));
              form.modalDentist.value = String(docId);
            }
            if (form.notes) form.notes.value = appt.notes || '';
          }

          const modalTitle = document.querySelector('#appointmentModal .modal-title');
          if (modalTitle) modalTitle.innerHTML = '<i class="bi bi-calendar-event text-teal me-2"></i> Reschedule Appointment';

          const confirmBtn = document.querySelector('#appointmentModal button[type="submit"]');
          if (confirmBtn) confirmBtn.textContent = 'Save Changes';
        };
      }
    }

    // Check In Button (UC-04: Reception Check-In -> Waiting)
    const btnCheckIn = document.getElementById('btnCheckInAppt');
    if (btnCheckIn) {
      const newBtnCheckIn = btnCheckIn.cloneNode(true);
      btnCheckIn.parentNode.replaceChild(newBtnCheckIn, btnCheckIn);

      if (isTerminalStatus) {
        newBtnCheckIn.style.display = 'none';
      } else if (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation') {
        newBtnCheckIn.style.display = 'inline-flex';
        newBtnCheckIn.disabled = true;
        newBtnCheckIn.className = 'btn btn-checkin-done align-items-center gap-1.5 fw-bold px-3 py-2';
        newBtnCheckIn.style.cssText = 'display: inline-flex; font-size: 0.85rem; background: #1e40af !important; color: #ffffff !important; font-weight: 700 !important; border: 1.5px solid #1d4ed8 !important; opacity: 1 !important; box-shadow: 0 2px 8px rgba(30, 64, 175, 0.35) !important; cursor: default !important;';
        newBtnCheckIn.innerHTML = '<i class="bi bi-play-circle-fill text-white"></i> In Progress (' + app.escapeHtml(roomShort) + ')';
      } else if (effectiveStatus === 'Waiting') {
        newBtnCheckIn.style.display = 'inline-flex';
        newBtnCheckIn.disabled = true;
        newBtnCheckIn.className = 'btn btn-checkin-done align-items-center gap-1.5 fw-bold px-3 py-2';
        newBtnCheckIn.style.cssText = 'display: inline-flex; font-size: 0.85rem; background: #d97706 !important; color: #ffffff !important; font-weight: 700 !important; border: 1.5px solid #b45309 !important; opacity: 1 !important; box-shadow: 0 2px 8px rgba(217, 119, 6, 0.35) !important; cursor: default !important;';
        newBtnCheckIn.innerHTML = '<i class="bi bi-check-circle-fill text-white"></i> Checked In (Waiting)';
      } else {
        newBtnCheckIn.style.display = 'inline-flex';
        newBtnCheckIn.disabled = false;
        newBtnCheckIn.className = 'btn btn-primary btn-checkin-active align-items-center gap-1.5 fw-bold px-3 py-2';
        newBtnCheckIn.style.cssText = 'display: inline-flex; font-size: 0.85rem; background: #2563eb !important; color: #ffffff !important; font-weight: 700 !important; border: 1px solid #1d4ed8 !important; opacity: 1 !important; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.5) !important;';
        newBtnCheckIn.innerHTML = '<i class="bi bi-box-arrow-in-right text-white"></i> Check In';
        newBtnCheckIn.onclick = async function () {
          // UC-04 E1: Non-today check-in confirmation
          if (appt.dateISO && appt.dateISO !== todayISO) {
            if (!confirm('This appointment is scheduled for ' + appt.dateISO + '. Do you want to check in early?')) {
              return;
            }
          }

          newBtnCheckIn.disabled = true;
          const result = await updateAppointmentById(appt.id, {
            statusPill: 'Waiting',
            status: 'Waiting'
          });
          if (!result || !result.success) {
            newBtnCheckIn.disabled = false;
            return;
          }

          // Sync across tabs
          try {
            if (typeof BroadcastChannel !== 'undefined') {
              const bc = new BroadcastChannel('kpst_clinic_sync');
              bc.postMessage({ type: 'STATUS_CHANGED', apptId: appt.id, status: 'Waiting', source: 'front-desk' });
            }
          } catch (e) { }

          renderGrid();
          renderSummary();
          refreshOpenDetailModal(appt.id);

          if (app.showToast) {
            app.showToast('Patient Checked In', `${appt.patientName} is now Waiting for ${roomShort}.`, 'success');
          }
        };
      }
    }

    // 3. Complete Button
    if (btnComplete) {
      const newBtnComplete = btnComplete.cloneNode(true);
      btnComplete.parentNode.replaceChild(newBtnComplete, btnComplete);

      if (isTerminalStatus) {
        newBtnComplete.disabled = true;
        newBtnComplete.title = `Appointment is already ${effectiveStatus.toLowerCase()}`;
      } else {
        newBtnComplete.disabled = false;
        newBtnComplete.title = isPastScheduled ? 'Complete and close out this past appointment' : 'Complete this appointment';
        newBtnComplete.onclick = function () {
          const detailModalEl = document.getElementById('appointmentDetailModal');
          if (currentDetailModal) {
            detailModalEl.addEventListener('hidden.bs.modal', function () {
              setTimeout(function () {
                openCompleteTimingModal(appt);
              }, 50);
            }, { once: true });
            currentDetailModal.hide();
          } else {
            openCompleteTimingModal(appt);
          }
        };
      }
    }
  }

  let completeModalInstance = null;

  function openCompleteTimingModal(appt) {
    const modalEl = document.getElementById('completeApptModal');
    if (!modalEl || !window.bootstrap) {
      updateAppointmentById(appt.id, { statusPill: 'Completed' });
      renderGrid();
      if (app.showToast) app.showToast('Appointment completed', 'success');
      return;
    }

    const tr = Clinic.TREATMENTS ? Clinic.TREATMENTS.find(t => t.id === appt.treatmentId) : null;
    const treatName = tr ? tr.name : (appt.details || 'Treatment');
    const treatDuration = tr && tr.duration ? tr.duration : (parseTimeHHMM(appt.endTime) - parseTimeHHMM(appt.time));

    document.getElementById('compModalPatient').textContent = appt.patientName;
    document.getElementById('compModalTreatment').textContent = treatName;
    document.getElementById('compModalSlot').textContent = `${appt.time} - ${appt.endTime}`;
    document.getElementById('compModalDuration').textContent = `${treatDuration} minutes`;

    // Prefill actual end time: default to scheduled endTime if appointment is in the past, otherwise current time
    const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
    const isPastDate = appt.dateISO && appt.dateISO < todayISO;
    const now = new Date();
    const curHH = String(now.getHours()).padStart(2, '0');
    const curMM = String(now.getMinutes()).padStart(2, '0');
    const curTimeStr = isPastDate ? (appt.endTime || `${curHH}:${curMM}`) : `${curHH}:${curMM}`;

    const timeInput = document.getElementById('compActualTimeInput');
    timeInput.value = curTimeStr;

    // "Set Current Time" button
    const btnSetNow = document.getElementById('btnSetCurrentTime');
    if (btnSetNow) {
      btnSetNow.onclick = function () {
        const d = new Date();
        timeInput.value = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        calcTiming();
      };
    }

    // Detect upcoming next patient today
    const dayAppts = getAppointmentsForDate(appt.dateISO || utils.toDateISO(new Date()));
    const scheduledEndMins = parseTimeHHMM(appt.endTime);
    const nextAppt = dayAppts
      .filter(a => a.id !== appt.id && a.statusPill !== 'Canceled' && parseTimeHHMM(a.time) >= scheduledEndMins)
      .sort((a, b) => parseTimeHHMM(a.time) - parseTimeHHMM(b.time))[0];

    function calcTiming() {
      const actualVal = timeInput.value || appt.endTime;
      const actualMins = parseTimeHHMM(actualVal);
      const diff = actualMins - scheduledEndMins;

      const badge = document.getElementById('compTimingBadge');
      const diffText = document.getElementById('compTimingDiffText');
      const alertBox = document.getElementById('compNextPatientAlert');
      const alertText = document.getElementById('compNextPatientText');

      if (diff > 2) {
        badge.className = 'badge badge-timing-overrun';
        badge.innerHTML = `<i class="bi bi-exclamation-triangle-fill"></i> Overrun (+${diff}m)`;
        diffText.innerHTML = `Treatment took <strong>${diff} minutes longer</strong> than scheduled (Scheduled: ${appt.endTime}, Ended: ${actualVal}).`;

        if (nextAppt) {
          alertBox.style.display = 'block';
          alertText.innerHTML = `Treatment exceeded scheduled duration by <strong>${diff} minutes</strong>. Upcoming patient <strong>${app.escapeHtml(nextAppt.patientName)}</strong> (scheduled at <strong>${nextAppt.time}</strong>) will likely experience a short wait. Front desk staff can inform them now.`;
        } else {
          alertBox.style.display = 'block';
          alertText.innerHTML = `Treatment exceeded scheduled duration by <strong>${diff} minutes</strong>. No immediate subsequent patients are scheduled today.`;
        }
      } else if (diff < -2) {
        const earlyMins = Math.abs(diff);
        badge.className = 'badge badge-timing-early';
        badge.innerHTML = `<i class="bi bi-clock-history"></i> Ended Early (-${earlyMins}m)`;
        diffText.innerHTML = `Treatment finished <strong>${earlyMins} minutes earlier</strong> than scheduled (Scheduled: ${appt.endTime}, Ended: ${actualVal}). Clinic is running ahead of schedule.`;
        alertBox.style.display = 'none';
      } else {
        badge.className = 'badge badge-timing-ontime';
        badge.innerHTML = `<i class="bi bi-check2-circle"></i> On Time`;
        diffText.innerHTML = `Treatment completed on time within the <strong>${treatDuration}-minute</strong> slot.`;
        alertBox.style.display = 'none';
      }
    }

    timeInput.oninput = calcTiming;
    calcTiming();

    const confirmBtn = document.getElementById('confirmCompleteBtn');
    confirmBtn.onclick = function () {
      const actualVal = timeInput.value || appt.endTime;
      const actualMins = parseTimeHHMM(actualVal);
      const diff = actualMins - scheduledEndMins;
      let timingStatus = 'on-time';
      if (diff > 2) timingStatus = 'overrun';
      else if (diff < -2) timingStatus = 'earlier';

      updateAppointmentById(appt.id, {
        statusPill: 'Completed',
        actualEndTime: actualVal,
        timingStatus: timingStatus,
        timingDiffMinutes: diff
      });

      renderGrid();

      if (completeModalInstance) completeModalInstance.hide();

      if (app.showToast) {
        if (timingStatus === 'overrun') {
          app.showToast(`Treatment Completed — Overrun by +${diff}m recorded. Pacing alert active.`, 'warning');
        } else if (timingStatus === 'earlier') {
          app.showToast(`Treatment Completed — Finished ${Math.abs(diff)}m early!`, 'success');
        } else {
          app.showToast(`Treatment Completed on time (${actualVal}).`, 'success');
        }
      }
    };

    if (window.bootstrap) {
      completeModalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
      completeModalInstance.show();
    }
  }

  function validatePhone(phone) {
    if (!phone) return false;
    const digits = String(phone).replace(/[^0-9]/g, '');
    if (digits.startsWith('60')) {
      return digits.length >= 10 && digits.length <= 13;
    }
    if (digits.startsWith('0')) {
      return digits.length >= 9 && digits.length <= 12;
    }
    return false;
  }

  function normalizePhoneDigits(phone) {
    var d = String(phone || '').replace(/[^0-9]/g, '');
    if (d.startsWith('60')) return '0' + d.slice(2);
    return d;
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;

    const panel = document.getElementById('formErrorPanel');
    if (panel) {
      panel.classList.add('hidden');
      panel.textContent = '';
    }

    // Update selectedSlotTime based on dropdown selection
    const timeSelect = document.getElementById('modalTimeSlot');
    if (timeSelect && timeSelect.value) {
      selectedSlotTime = timeSelect.value;
    }
    const lastChangedSlot = selectedSlotTime;

    let selectedDentistId = 1;
    let assignedDentist = 'Dr. Zarul Ikhwan';
    let initials = 'DZ';
    if (form.modalDentist && form.modalDentist.value) {
      const rawVal = form.modalDentist.value;
      if (rawVal == '2' || rawVal.indexOf('Faizal') !== -1) {
        selectedDentistId = 2;
        assignedDentist = 'Dr. Faizal bin Azman';
        initials = 'DF';
      } else if (!isNaN(parseInt(rawVal, 10))) {
        selectedDentistId = parseInt(rawVal, 10);
        const selOpt = form.modalDentist.options[form.modalDentist.selectedIndex];
        assignedDentist = selOpt ? selOpt.text.split('(')[0].trim() : 'Doktor';
        initials = (selectedDentistId == 2) ? 'DF' : 'DZ';
      }
    }

    const dateVal = (form.modalDate && form.modalDate.value) ? form.modalDate.value : utils.toDateISO(currentDate);

    const formData = {
      patientName: form.patientName.value,
      phoneNumber: form.phoneNumber.value,
      treatmentType: form.treatmentType.value,
      dateISO: dateVal,
      dentistName: assignedDentist,
      dentistInitials: initials,
      notes: form.notes ? form.notes.value : ''
    };

    if (!formData.patientName || formData.patientName.trim().length === 0 || !formData.phoneNumber || formData.phoneNumber.trim().length === 0 || !selectedSlotTime) {
      showFormError('Patient name, phone number, and time slot are required.');
      return;
    }
    if (!validatePhone(formData.phoneNumber)) {
      showFormError('Enter a valid phone number (e.g., 012-3456789).');
      return;
    }
    if (!formData.treatmentType) {
      showFormError('Treatment Type is required.');
      return;
    }

    const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
    if (formData.dateISO < todayISO) {
      showFormError('Cannot book or reschedule an appointment for a past date.');
      return;
    }
    const targetDayOfWeek = new Date(formData.dateISO + 'T00:00:00').getDay();
    if (targetDayOfWeek === 0) {
      showFormError('The clinic is closed on Sundays. Please choose Monday to Saturday.');
      return;
    }

    // Submit button state - feedback to user
    const submitBtn = form.querySelector('button[type="submit"]');
    const origBtnHtml = submitBtn ? submitBtn.innerHTML : 'Save Appointment';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Saving to Database...';
    }

    // Base URL resolution
    var origin = window.location.origin;
    var path = window.location.pathname;
    var baseUrl = origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];

    var treatmentMap = {
      checkup: 1, scaling: 2, filling: 3, extraction: 4,
      whitening: 5, mos: 6, crowns_bridges: 7, veneers: 8, braces: 9
    };
    var tId = treatmentMap[formData.treatmentType] || 2;
    var dId = selectedDentistId || 1;

    var rawTime = selectedSlotTime || '09:00';
    if (rawTime.length === 5) rawTime += ':00';

    var csrfMeta = document.querySelector('meta[name="csrf-token"]');
    var csrfToken = (csrfMeta && csrfMeta.content) ? csrfMeta.content : '';

    var isEdit = Boolean(editingAppointmentId);
    var targetUrl = baseUrl + '/appointments';
    var httpMethod = 'POST';

    if (isEdit) {
      var rawDbId = typeof editingAppointmentId === 'number' ? editingAppointmentId : parseInt(String(editingAppointmentId).replace('appt-', ''), 10);
      targetUrl = baseUrl + '/appointments/' + rawDbId;
      httpMethod = 'PUT';
    }

    var payload = {
      patient_name: formData.patientName.trim(),
      phone_number: formData.phoneNumber.trim(),
      dentist_id: dId,
      treatment_id: tId,
      appointment_date: formData.dateISO,
      start_time: rawTime,
      notes: formData.notes ? formData.notes.trim() : ''
    };

    fetch(targetUrl, {
      method: httpMethod,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': csrfToken
      },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        if (!res.ok) {
          return res.json().then(function (err) { throw err; });
        }
        return res.json();
      })
      .then(function (data) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origBtnHtml;
        }

        if (data && data.success && data.appointment) {
          var uiAppt = mapDbAppointmentToUi(data.appointment);
          if (!Clinic.APPOINTMENTS) Clinic.APPOINTMENTS = [];

          if (isEdit) {
            for (var i = 0; i < Clinic.APPOINTMENTS.length; i++) {
              if (Clinic.APPOINTMENTS[i].id === editingAppointmentId || Clinic.APPOINTMENTS[i].appointment_id === data.appointment.appointment_id) {
                Clinic.APPOINTMENTS[i] = uiAppt;
                break;
              }
            }
          } else {
            Clinic.APPOINTMENTS.push(uiAppt);
          }

          // Persist to local storage and sync across open tabs/windows
          if (app.persistAppointments) {
            app.persistAppointments();
          }
          try {
            if (typeof BroadcastChannel !== 'undefined') {
              const bc = new BroadcastChannel('kpst_clinic_sync');
              bc.postMessage({
                type: 'STATUS_CHANGED',
                apptId: uiAppt.id,
                patch: uiAppt,
                status: uiAppt.statusPill,
                source: 'front-desk'
              });
            }
          } catch (bcErr) { }

          hideModal();

          // If date changed to another day, navigate view to that day
          if (formData.dateISO !== utils.toDateISO(currentDate)) {
            var parts = formData.dateISO.split('-');
            currentDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
            renderDateLabel();
          }

          renderGrid();
          renderSummary();

          if (app.showToast) {
            var toastTitle = isEdit ? 'Appointment Rescheduled' : ('Appointment booked — ' + lastChangedSlot);
            app.showToast(toastTitle, 'Saved directly to MySQL (kpstt_db) via Laravel Controller.', 'success');
          }
        }
      })
      .catch(function (err) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origBtnHtml;
        }
        console.error('[KPSTT MVC Controller Error]:', err);
        var errorMsg = (err && err.message) ? err.message : 'Could not save appointment to database.';
        if (err && err.errors) {
          var firstKey = Object.keys(err.errors)[0];
          if (firstKey && err.errors[firstKey][0]) errorMsg = err.errors[firstKey][0];
        }
        showFormError(errorMsg);
        if (app.showToast) {
          app.showToast('Booking Rejected by Server', errorMsg, 'danger');
        }
      });
  }

  function bindEvents() {
    const prev = document.getElementById('prevDay');
    const next = document.getElementById('nextDay');
    const todayBtn = document.getElementById('todayBtn');
    if (prev) {
      prev.addEventListener('click', function () {
        const step = currentView === 'week' ? -7 : -1;
        currentDate = utils.addDays(currentDate, step);
        renderDateLabel();
        renderGrid();
      });
    }
    if (next) {
      next.addEventListener('click', function () {
        const step = currentView === 'week' ? 7 : 1;
        currentDate = utils.addDays(currentDate, step);
        renderDateLabel();
        renderGrid();
      });
    }
    if (todayBtn) {
      todayBtn.addEventListener('click', function () {
        currentDate = utils.todayDate ? new Date(utils.todayDate()) : new Date();
        renderDateLabel();
        renderGrid();
      });
    }

    // Date picker input
    const datePicker = document.getElementById('datePickerInput');
    if (datePicker) {
      datePicker.addEventListener('change', function () {
        if (this.value) {
          const parts = this.value.split('-');
          currentDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
          renderDateLabel();
          renderGrid();
        }
      });
    }

    // Day / Week View Switcher
    const dayBtn = document.getElementById('dayViewBtn');
    const weekBtn = document.getElementById('weekViewBtn');
    if (dayBtn && weekBtn) {
      dayBtn.addEventListener('click', function () {
        currentView = 'day';
        dayBtn.classList.add('active');
        weekBtn.classList.remove('active');
        renderDateLabel();
        renderGrid();
      });
      weekBtn.addEventListener('click', function () {
        currentView = 'week';
        weekBtn.classList.add('active');
        dayBtn.classList.remove('active');
        renderDateLabel();
        renderGrid();
      });
    }

    // Patient Autocomplete & Returning Patient Phone Auto-Fill (UC-03 A1)
    const patientInput = document.getElementById('patientName');
    const phoneInput = document.getElementById('phoneNumber');
    if (patientInput && Clinic.PATIENTS) {
      const datalist = document.getElementById('patientDatalist');
      if (datalist) {
        datalist.innerHTML = '';
        Clinic.PATIENTS.forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.name;
          datalist.appendChild(opt);
        });
      }
      patientInput.addEventListener('input', function () {
        const val = this.value.trim().toLowerCase();
        const matched = Clinic.PATIENTS.find(p => (p.name || '').toLowerCase() === val);
        if (matched && phoneInput) {
          phoneInput.value = matched.phone;
        }
      });
    }
    if (phoneInput && Clinic.PATIENTS) {
      const lookupPatientByPhone = function () {
        const typedNorm = normalizePhoneDigits(phoneInput.value);
        if (typedNorm.length < 9) return;
        const matched = Clinic.PATIENTS.find(function (p) {
          return normalizePhoneDigits(p.phone) === typedNorm;
        });
        if (matched && patientInput && matched.name) {
          patientInput.value = matched.name;
        }
      };
      phoneInput.addEventListener('input', lookupPatientByPhone);
      phoneInput.addEventListener('blur', lookupPatientByPhone);
    }

    const dentistFilterOpts = document.querySelectorAll('.dentist-filter-opt');
    dentistFilterOpts.forEach(opt => {
      opt.addEventListener('click', function (e) {
        e.preventDefault();
        currentDentistFilter = this.dataset.dentistId;
        dentistFilterOpts.forEach(o => o.classList.remove('active'));
        this.classList.add('active');
        const label = (currentDentistFilter === 'All')
          ? 'All Chairs'
          : (currentDentistFilter == '1' ? 'Dr. Zarul (Room 2)' : (currentDentistFilter == '2' ? 'Dr. Faizal (Room 1)' : this.textContent.trim()));
        const textEl = document.getElementById('currentDentistText');
        if (textEl) textEl.textContent = label;
        renderGrid();
        renderSummary();
      });
    });

    const filterOpts = document.querySelectorAll('.filter-opt');
    filterOpts.forEach(opt => {
      opt.addEventListener('click', function (e) {
        e.preventDefault();
        currentStatusFilter = this.dataset.status;
        document.getElementById('currentFilterText').textContent = this.textContent;
        renderGrid();
      });
    });

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        currentSearchQuery = e.target.value;
        renderGrid();
      });
    }

    const form = document.getElementById('appointmentForm');
    if (form) form.addEventListener('submit', handleFormSubmit);

    // Modal Date picker input min and change handling
    const modalDateInput = document.getElementById('modalDate');
    if (modalDateInput) {
      const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
      modalDateInput.min = todayISO;
      modalDateInput.addEventListener('change', function () {
        if (this.value && this.value < todayISO) {
          this.value = todayISO;
          if (app.showToast) {
            app.showToast('Cannot select a past date.', 'warning');
          }
        }
        populateTimeSlots('modalTimeSlot', this.value);
      });
    }

    // Make 'New Appointment' button open modal properly
    const mockNewBtn = document.getElementById('mockNewBtn');
    if (mockNewBtn) {
      mockNewBtn.onclick = function () {
        const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
        let targetDate = utils.toDateISO(currentDate);
        if (targetDate < todayISO) {
          targetDate = todayISO;
        }

        const slots = getSlotList();
        let firstFree = slots[0];
        for (let i = 0; i < slots.length; i++) {
          const s = slots[i];
          const bufferInfo = getBufferInfoForSlot(targetDate, s);
          if (!findAppointmentAt(targetDate, s) && !isSlotPast(s, targetDate) && !bufferInfo.active && s !== '13:00' && s !== '13:30') {
            firstFree = s;
            break;
          }
        }
        openBookingModal(firstFree, targetDate);
      };
    }
  }

  function showTodayStats() {
    const dateISO = utils.toDateISO(currentDate);
    const dayAppts = getAppointmentsForDate(dateISO);

    const total = dayAppts.filter(a => a.statusPill !== 'Canceled').length;
    const completed = dayAppts.filter(a => a.statusPill === 'Completed').length;
    const pending = dayAppts.filter(a => a.statusPill === 'Waiting' || a.statusPill === 'In Consultation' || a.statusPill === 'Scheduled').length;

    // Available clinic slots = 16 slots total (09:00 - 17:00), excluding 13:00-14:00 rest break = 14 working slots * 30 min = 420 min
    let bookedMinutes = 0;
    dayAppts.forEach(a => {
      if (a.statusPill !== 'Canceled') {
        const range = getApptRange(a);
        bookedMinutes += Math.max(30, range.end - range.start);
      }
    });
    const totalWorkingMinutes = 420;
    const utilPct = Math.min(100, Math.round((bookedMinutes / totalWorkingMinutes) * 100));

    const statTotalEl = document.getElementById('statTotalCount');
    const statCompEl = document.getElementById('statCompletedCount');
    const statPendEl = document.getElementById('statPendingCount');
    const progressEl = document.querySelector('#analyticsModal .progress-bar');
    const utilLabelEl = document.getElementById('utilizationRateLabel');

    if (statTotalEl) statTotalEl.textContent = total;
    if (statCompEl) statCompEl.textContent = completed;
    if (statPendEl) statPendEl.textContent = pending;
    if (progressEl) {
      progressEl.style.width = utilPct + '%';
      progressEl.textContent = utilPct + '%';
    }
    if (utilLabelEl) {
      utilLabelEl.textContent = `${utilPct}% (${bookedMinutes} / ${totalWorkingMinutes} mins)`;
    }

    if (window.bootstrap) {
      const modal = new bootstrap.Modal(document.getElementById('analyticsModal'));
      modal.show();
    }
  }

  window.showTodayStats = showTodayStats;

  // =========================================================================
  // Real-Time Patient Call Alert & Chime System (Front Desk)
  // =========================================================================
  function playClinicChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const now = ctx.currentTime;

      // Note 1 (High chime tone - E5 ~ 659.25Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.35, now + 0.04);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.6);

      // Note 2 (Warm resolve tone - C5 ~ 523.25Hz)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(523.25, now + 0.26);
      gain2.gain.setValueAtTime(0, now + 0.26);
      gain2.gain.linearRampToValueAtTime(0.4, now + 0.30);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.26);
      osc2.stop(now + 1.0);
    } catch (err) {
      console.warn('Audio chime notice:', err);
    }
  }

  function showCallBanner(callData) {
    if (!callData || !callData.patientName) return;

    let container = document.getElementById('patientCallBannerContainer');
    if (!container) {
      const topbar = document.querySelector('.topbar');
      if (topbar) {
        container = document.createElement('div');
        container.id = 'patientCallBannerContainer';
        container.className = 'mt-3';
        topbar.appendChild(container);
      } else {
        return;
      }
    }

    container.style.display = 'block';
    container.innerHTML = `
      <div class="patient-call-banner">
        <div class="d-flex align-items-center gap-3">
          <div class="call-bell-pulse">
            <i class="bi bi-bell-fill"></i>
          </div>
          <div>
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <span class="badge bg-white text-primary fw-bold" style="font-size: 0.72rem; letter-spacing: 0.5px;">CALL PATIENT TO ROOM</span>
              <span class="text-white-50 small">• ${app.escapeHtml(callData.room || 'Room 2')}</span>
              <span class="badge bg-black bg-opacity-25 text-white small" style="font-size: 0.7rem;">Called at ${app.escapeHtml(callData.time || 'Now')}</span>
            </div>
            <div class="call-patient-name mt-1" style="font-size: 1.05rem;">
              <strong>${app.escapeHtml(callData.dentistName || 'Dr. Zarul Ikhwan')} is ready to see ${app.escapeHtml(callData.patientName)}</strong>
              <span class="text-white-50" style="font-size: 0.9rem;">— ${app.escapeHtml(callData.treatment || 'Consultation')}</span>
            </div>
          </div>
        </div>
        <div class="d-flex align-items-center gap-2 flex-shrink-0">
          <button class="btn btn-sm fw-bold text-white shadow-xs px-3 py-2 d-flex align-items-center gap-1.5 btn-patient-sent" data-id="${app.escapeHtml(callData.apptId || '')}" style="color: #ffffff !important; background-color: rgba(255, 255, 255, 0.2) !important; border: 1.5px solid rgba(255, 255, 255, 0.5) !important;">
            <i class="bi bi-box-arrow-in-right text-white" style="color: #ffffff !important;"></i> Check In & Send In
          </button>
          <button class="btn btn-sm text-white border-0 opacity-75 hover-opacity-100 btn-call-dismiss" title="Dismiss alert" style="font-size: 1.1rem; line-height: 1; color: #ffffff !important;">
            <i class="bi bi-x-lg text-white" style="color: #ffffff !important;"></i>
          </button>
        </div>
      </div>
    `;

    const btnSent = container.querySelector('.btn-patient-sent');
    if (btnSent) {
      btnSent.onclick = function () {
        container.style.display = 'none';
        try {
          localStorage.removeItem('kpst.v1.patient_call_event');
          localStorage.removeItem('kpst.v1.calling_patient_id');
        } catch (e) { }

        if (callData.apptId || callData.patientName) {
          const now = new Date();
          const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          updateAppointmentById(callData.apptId, {
            statusPill: 'In Progress',
            status: 'In Progress',
            patientName: callData.patientName,
            consultationStartTime: nowHHMM
          });

          // Direct in-memory guarantee
          if (Clinic.APPOINTMENTS) {
            const match = Clinic.APPOINTMENTS.find(a => (callData.apptId && a.id === callData.apptId) || (callData.patientName && a.patientName === callData.patientName));
            if (match) {
              match.statusPill = 'In Progress';
              match.status = 'In Progress';
              match.consultationStartTime = nowHHMM;
              if (app.persistAppointments) app.persistAppointments();
            }
          }

          // Sync across tabs
          try {
            if (typeof BroadcastChannel !== 'undefined') {
              const bc = new BroadcastChannel('kpst_clinic_sync');
              bc.postMessage({ type: 'STATUS_CHANGED', apptId: callData.apptId, status: 'In Progress' });
              bc.postMessage({ type: 'PATIENT_SENT', payload: callData });
            }
          } catch (e) { }

          renderGrid();
          renderSummary();
        }

        if (app.showToast) {
          app.showToast('Patient Checked In', `${callData.patientName} is now In Progress in ${callData.room || 'Room 2'}.`, 'success');
        }
      };
    }

    const btnDismiss = container.querySelector('.btn-call-dismiss');
    if (btnDismiss) {
      btnDismiss.onclick = function () {
        container.style.display = 'none';
        try {
          localStorage.removeItem('kpst.v1.patient_call_event');
          localStorage.removeItem('kpst.v1.calling_patient_id');
          if (typeof BroadcastChannel !== 'undefined') {
            const bc = new BroadcastChannel('kpst_clinic_sync');
            bc.postMessage({ type: 'CALL_DISMISSED', payload: callData });
          }
        } catch (e) { }
      };
    }
  }

  function initPatientCallListener() {
    // 1. Check existing call from last 15 minutes
    try {
      const existing = localStorage.getItem('kpst.v1.patient_call_event');
      if (existing) {
        const parsed = JSON.parse(existing);
        const age = Date.now() - (parsed.timestamp || 0);
        if (age < 15 * 60 * 1000) {
          showCallBanner(parsed);
        } else {
          localStorage.removeItem('kpst.v1.patient_call_event');
        }
      }
    } catch (err) { }

    // 2. Cross-tab storage event listener
    window.addEventListener('storage', function (e) {
      if (e.key === 'kpst.v1.patient_call_event' && e.newValue) {
        try {
          const callData = JSON.parse(e.newValue);
          playClinicChime();
          showCallBanner(callData);
          refreshAppointmentsFromApi();
        } catch (err) { }
      } else if (e.key === 'kpst.v1.appointments' || e.key === 'kpst.v1.seedDate') {
        refreshAppointmentsFromApi();
      }
    });

    // 3. BroadcastChannel cross-tab instant messaging
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('kpst_clinic_sync');
        bc.onmessage = function (ev) {
          if (!ev.data) return;
          if (ev.data.type === 'PATIENT_CALLED') {
            playClinicChime();
            showCallBanner(ev.data.payload);
            refreshAppointmentsFromApi();
          } else if (ev.data.type === 'STATUS_CHANGED') {
            if (ev.data.source === 'front-desk') return;
            if (ev.data.apptId && Clinic.APPOINTMENTS) {
              var evId = String(ev.data.apptId).replace('appt-', '');
              const match = Clinic.APPOINTMENTS.find(a => String(a.id).replace('appt-', '') === evId);
              if (match) {
                if (ev.data.patch) Object.assign(match, ev.data.patch);
                if (ev.data.status) {
                  match.statusPill = ev.data.status;
                  match.status = ev.data.status;
                }
              }
            }
            renderGrid();
            renderSummary();
            refreshOpenDetailModal(ev.data.apptId);
            refreshAppointmentsFromApi();
          } else if (ev.data.type === 'CALL_CANCELED') {
            const container = document.getElementById('patientCallBannerContainer');
            if (container) container.style.display = 'none';
          }
        };
      }
    } catch (err) { }
  }

  function init() {
    const allowed = app.enforceRole ? app.enforceRole(['admin'], function () {
      const denied = document.getElementById('accessDenied');
      const dashboard = document.getElementById('dashboard');
      if (denied) denied.classList.remove('hidden');
      if (dashboard) dashboard.classList.add('hidden');
      if (app.initRoleBadge) app.initRoleBadge();
      if (app.initLogout) app.initLogout();
      if (app.initBackToIndex) app.initBackToIndex();
    }) : true;
    if (!allowed) return;
    const dashboard = document.getElementById('dashboard');
    if (dashboard) dashboard.classList.remove('hidden');
    if (app.initRoleBadge) app.initRoleBadge();
    if (app.initLogout) app.initLogout();
    if (app.initBackToIndex) app.initBackToIndex();
    renderDateLabel();
    renderTreatmentLegend();
    renderGrid();
    bindEvents();
    populateTreatmentSelect();
    updateTopLiveClock();
    initPatientCallListener();

    // Periodic refresh: every 10s for the top live clock & every 60s to advance the live timeline marker
    setInterval(updateTopLiveClock, 10000);
    setInterval(function () {
      const todayISO = utils.toDateISO ? utils.toDateISO(new Date()) : '';
      const currentISO = utils.toDateISO ? utils.toDateISO(currentDate) : '';
      if (todayISO === currentISO && currentView === 'day') {
        renderGrid();
      }
    }, 60000);
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
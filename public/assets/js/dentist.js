/**
 * Dentist Monthly Calendar Grid & Interactive Details Panel
 * Klinik Pergigian Sofea Taman Tas
 * 
 * Fetches data dynamically from mock-data.js (window.Clinic.APPOINTMENTS)
 * to simulate real frontend/backend data flow.
 */

// Color Styling Map matching the reference screenshot exactly
const COLOR_CLASSES = {
  teal: {
    bg: 'bg-[#f0fdfa]',
    bar: 'bg-[#0d9488]',
    text: 'text-[#0f766e]',
    time: 'text-[#0d9488]',
    hover: 'hover:bg-[#ccfbf1]'
  },
  red: {
    bg: 'bg-[#fef2f2]',
    bar: 'bg-[#ef4444]',
    text: 'text-[#b91c1c]',
    time: 'text-[#ef4444]',
    hover: 'hover:bg-[#fee2e2]'
  },
  blue: {
    bg: 'bg-[#eff6ff]',
    bar: 'bg-[#3b82f6]',
    text: 'text-[#1e40af]',
    time: 'text-[#2563eb]',
    hover: 'hover:bg-[#dbeafe]'
  },
  orange: {
    bg: 'bg-[#fffbeb]',
    bar: 'bg-[#f59e0b]',
    text: 'text-[#b45309]',
    time: 'text-[#d97706]',
    hover: 'hover:bg-[#fef3c7]'
  },
  green: {
    bg: 'bg-[#f0fdf4]',
    bar: 'bg-[#22c55e]',
    text: 'text-[#15803d]',
    time: 'text-[#16a34a]',
    hover: 'hover:bg-[#dcfce7]'
  },
  purple: {
    bg: 'bg-[#faf5ff]',
    bar: 'bg-[#a855f7]',
    text: 'text-[#6b21a8]',
    time: 'text-[#7c3aed]',
    hover: 'hover:bg-[#f3e8ff]'
  },
  yellow: {
    bg: 'bg-[#fffbeb]',
    bar: 'bg-[#eab308]',
    text: 'text-[#ca8a04]',
    time: 'text-[#d97706]',
    hover: 'hover:bg-[#fef3c7]'
  },
  slate: {
    bg: 'bg-[#f8fafc]',
    bar: 'bg-[#64748b]',
    text: 'text-[#334155]',
    time: 'text-[#64748b]',
    hover: 'hover:bg-[#e2e8f0]'
  }
};

function getDentistPortalInfo() {
  const doc = (window.SERVER_DATA && window.SERVER_DATA.dentist) ? window.SERVER_DATA.dentist : null;
  const id = doc && doc.dentist_id ? parseInt(doc.dentist_id, 10) : 1;
  const name = (doc && doc.full_name) ? doc.full_name : (id === 2 ? 'Dr. Faizal bin Azman' : 'Dr. Zarul Ikhwan');
  const room = (doc && doc.room) ? doc.room : (id === 2 ? 'Room 1' : (id === 1 ? 'Room 2' : 'Room ' + id));
  return { id, name, room };
}

function getDentistApiBaseUrl() {
  const origin = window.location.origin;
  const path = window.location.pathname;
  return origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function escapeHtml(str) {
  if (window.Clinic && window.Clinic.app && window.Clinic.app.escapeHtml) {
    return window.Clinic.app.escapeHtml(str);
  }
  return String(str || '').replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

// Application state for calendar and selection
let state = {
  year: new Date().getFullYear(),
  month: new Date().getMonth(),
  yearViewYear: new Date().getFullYear(),
  selectedAppointment: null,
  searchQuery: '',
  appointments: []
};

/**
 * Clinical Profile Helper to ensure data matches mock dataset & reference design
 */
function getPatientClinicalProfile(patientName, rawId, explicitPatientId, explicitApptId) {
  const name = (patientName || '').trim();
  const lower = name.toLowerCase();

  // Known patient profiles matching user reference screenshots exactly
  if (lower.includes('zahrah')) {
    return {
      patientId: explicitPatientId || 'BRIEF-414301',
      appointmentId: explicitApptId || 'APT-783421',
      dob: '18 MAY 1988 (36 Years)',
      gender: 'Female',
      email: 'hannah.salsabila@email.com',
      defaultNotes: 'Allergic to Penicillin. Monitor blood pressure closely. Previous check-up: 20 AUG 2024.',
      lastUpdated: 'Last updated: 23 Sep 2024, 11:45 AM'
    };
  }

  if (lower.includes('zulkarnain')) {
    return {
      patientId: explicitPatientId || 'BRIEF-000001',
      appointmentId: explicitApptId || 'APT-100234',
      dob: '05 MAR 1991 (33 Years)',
      gender: 'Male',
      email: 'ahmad.zulkarnain@email.com',
      defaultNotes: 'Scaling & Polishing procedure completed. Healthy gingiva. Advised on soft-bristle toothbrush.',
      lastUpdated: 'Last updated: 08 Sep 2024, 10:15 AM'
    };
  }

  if (lower.includes('hannah')) {
    return {
      patientId: explicitPatientId || 'BRIEF-414305',
      appointmentId: explicitApptId || 'APT-783425',
      dob: '18 MAY 1988 (36 Years)',
      gender: 'Female',
      email: 'hannah.salsabila@email.com',
      defaultNotes: 'Allergic to Penicillin. Routine dental scaling and consultation. Patient requested advice on teeth sensitivity and home care.',
      lastUpdated: 'Last updated: 23 Sep 2024, 11:45 AM'
    };
  }

  if (lower.includes('aina')) {
    return {
      patientId: explicitPatientId || 'BRIEF-000002',
      appointmentId: explicitApptId || 'APT-100235',
      dob: '14 NOV 1996 (28 Years)',
      gender: 'Female',
      email: 'aina.sofea@email.com',
      defaultNotes: 'Routine cleaning and scaling completed. Good oral hygiene maintenance.',
      lastUpdated: 'Last updated: 09 Sep 2024, 10:00 AM'
    };
  }

  // Deterministic calculation for any other patient in mock dataset
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff;
  }
  hash = Math.abs(hash);

  const isFemale = lower.includes('binti') || lower.includes('ms.') || lower.includes('mrs.') || lower.includes('puan') || lower.includes('nur') || lower.includes('siti') || lower.includes('farah') || lower.includes('amanda') || lower.includes('sophia') || lower.includes('lynda') || lower.includes('maria') || lower.includes('tory');
  const gender = isFemale ? 'Female' : 'Male';

  const birthYear = 1970 + (hash % 32);
  const currentYear = new Date().getFullYear();
  const age = currentYear - birthYear;
  const birthDay = 1 + (hash % 28);
  const birthMonths = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const birthMonth = birthMonths[(hash >> 3) % 12];
  const dob = `${String(birthDay).padStart(2, '0')} ${birthMonth} ${birthYear} (${age} Years)`;

  const numericId = String(hash % 900000 + 100000);
  const patientId = explicitPatientId || `BRIEF-${numericId}`;
  const appointmentId = explicitApptId || `APT-${String(hash % 800000 + 100000)}`;

  const cleanNameForEmail = lower.replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.').replace(/^\.|\.$/g, '');
  const email = `${cleanNameForEmail || 'patient'}@email.com`;

  return {
    patientId: patientId,
    appointmentId: appointmentId,
    dob: dob,
    gender: gender,
    email: email,
    defaultNotes: 'Routine consultation recorded. Oral tissues healthy, regular oral hygiene regimen advised.',
    lastUpdated: 'Last updated: Today, 11:45 AM'
  };
}

function deriveDoctor(initials, raw) {
  if (raw && raw.dentist && raw.dentist.full_name) {
    const r = raw.dentist.room || (raw.dentist.dentist_id == 2 ? 'Room 1' : 'Room 2');
    return `${raw.dentist.full_name.toUpperCase()} (${r})`;
  }
  const portalDoc = getDentistPortalInfo();
  if (initials === 'DF' || (raw && (raw.dentist_id == 2 || (raw.dentistName && raw.dentistName.indexOf('Faizal') !== -1)))) {
    return 'DR. FAIZAL BIN AZMAN (Room 1)';
  }
  return `${portalDoc.name.toUpperCase()} (${portalDoc.room})`;
}

/**
 * Maps raw backend appointment item to rich UI model
 */
function normalizeAppointment(raw) {
  // Support live MySQL Eloquent database model fields
  if (raw.appointment_id && !raw.id) {
    raw.id = 'appt-' + raw.appointment_id;
  }
  if (raw.appointment_date && !raw.dateISO) {
    raw.dateISO = String(raw.appointment_date).substring(0, 10);
  }
  if (raw.start_time && !raw.time) {
    raw.time = String(raw.start_time).substring(0, 5);
  }
  if (raw.end_time && !raw.endTime) {
    raw.endTime = String(raw.end_time).substring(0, 5);
  }
  if (raw.patient && !raw.patientName) {
    raw.patientName = raw.patient.full_name;
    raw.phone = raw.patient.phone_number;
    raw.email = raw.patient.email;
  }
  if (raw.treatment && !raw.treatmentName) {
    raw.treatmentName = raw.treatment.treatment_name;
    raw.details = raw.details || raw.treatment.treatment_name;
    raw.treatmentId = raw.treatmentId || raw.treatment_id;
  }
  if (raw.dentist && !raw.dentistName) {
    raw.dentistName = raw.dentist.full_name;
  }

  const dateParts = (raw.dateISO || '').split('-');
  const year = parseInt(dateParts[0], 10) || new Date().getFullYear();
  const month = (parseInt(dateParts[1], 10) || (new Date().getMonth() + 1)) - 1; // 0-indexed
  const day = parseInt(dateParts[2], 10) || 1;

  // Derive time range format (e.g. "09:00 AM - 09:30 AM")
  const startTime = raw.time || '10:00';
  const endTime = raw.endTime || calculateEndTime(startTime);
  const timeFormatted = `${formatTime12(startTime)} - ${formatTime12(endTime)}`;
  const timeSlot = formatTime12(startTime);

  // Month short name & full formatted DateTime matching screenshot
  const monthShort = MONTH_NAMES[month] ? MONTH_NAMES[month].substring(0, 3).toUpperCase() : 'SEP';
  const fullDateTime = `${String(day).padStart(2, '0')} ${monthShort} ${year}, ${timeFormatted}`;

  // Clinical notes store check (only used for client-only tasks; MySQL DB values take precedence for notes/phone/email)
  let savedNotes = null;
  let savedTasks = null;
  let savedPhone = null;
  let savedEmail = null;
  const isDbRecord = Boolean(raw.appointment_id);
  if (window.Clinic && window.Clinic.storage) {
    const notesKey = 'kpst.v1.clinical_notes';
    const notesStore = window.Clinic.storage.getJSON(notesKey) || {};
    if (notesStore[raw.id]) {
      savedTasks = notesStore[raw.id].tasks;
      if (!isDbRecord) {
        savedNotes = notesStore[raw.id].notes;
        savedPhone = notesStore[raw.id].phone;
        savedEmail = notesStore[raw.id].email;
      }
    }
  }

  // Status
  const status = raw.statusPill || raw.status || 'Scheduled';

  // Determine status-based calendar chip color (UC-09)
  const color = deriveColor(raw, status);

  // Generate procedure-specific clinical tasks
  const tasks = savedTasks || raw.tasks || generateTasksForTreatment(raw.treatmentId, raw.details);

  // Clinical profile
  const profile = getPatientClinicalProfile(raw.patientName, raw.id, raw.patientId, raw.appointmentId || (raw.appointment_id ? ('APT-' + String(raw.appointment_id).padStart(4, '0')) : null));

  // Doctor assignment
  const doctor = deriveDoctor(raw.dentistInitials || raw.dentist, raw);

  // Notes (prefer live MySQL value when DB record exists)
  const notes = isDbRecord
    ? (raw.notes !== null && raw.notes !== undefined ? raw.notes : '')
    : (savedNotes !== null ? savedNotes : ((raw.notes && raw.notes.trim()) ? raw.notes : profile.defaultNotes));

  let formattedLastUpdated = profile.lastUpdated;
  if (raw.updated_at) {
    const uDate = new Date(raw.updated_at);
    if (!isNaN(uDate.getTime())) {
      formattedLastUpdated = 'Last updated: ' + uDate.toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + uDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    }
  }

  // Treatment / Reason
  const reason = raw.details || raw.treatmentName || getTreatmentTitle(raw.treatmentId) || 'Follow-up Consultation & Vital Check';

  return {
    id: raw.id,
    appointment_id: raw.appointment_id || null,
    dateISO: raw.dateISO,
    rawTime: raw.time,
    endTime: raw.endTime,
    treatmentId: raw.treatmentId,
    dentistInitials: raw.dentistInitials || raw.dentist || 'DZ',
    appointmentId: profile.appointmentId,
    patientId: profile.patientId,
    patientName: raw.patientName,
    fullNameUpper: (raw.patientName || '').toUpperCase(),
    dob: profile.dob,
    gender: profile.gender,
    phone: (isDbRecord ? raw.phone : (savedPhone || raw.phone)) || '+60 12-345 6789',
    email: (isDbRecord ? raw.email : (savedEmail || raw.email)) || profile.email,
    date: raw.dateISO,
    year: year,
    month: month,
    day: day,
    time: timeFormatted,
    timeSlot: timeSlot,
    fullDateTime: fullDateTime,
    assignedTo: doctor,
    reason: reason,
    color: color,
    treatment: reason,
    status: status,
    notes: notes,
    lastUpdated: formattedLastUpdated,
    tasks: tasks
  };
}

/**
 * 12-hour time formatter helper (e.g. 10:00 -> 10:00 AM, 14:30 -> 02:30 PM)
 */
function formatTime12(hhmm) {
  if (!hhmm) return '';
  const [hStr, mStr] = hhmm.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  const period = h >= 12 ? 'PM' : 'AM';
  if (h > 12) h -= 12;
  if (h === 0) h = 12;
  return `${String(h).padStart(2, '0')}:${m} ${period}`;
}

function calculateEndTime(startHhmm) {
  const [hStr, mStr] = startHhmm.split(':');
  let h = parseInt(hStr, 10);
  let m = parseInt(mStr, 10) + 30;
  if (m >= 60) {
    h += 1;
    m -= 60;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Derives status-coded color palette for monthly calendar chips (UC-09)
 * Scheduled=Blue, Waiting=Amber/Orange, In Progress=Teal, Completed=Green, Canceled=Red, No-Show=Slate
 */
function deriveColor(raw, explicitStatus) {
  const st = String(explicitStatus || (raw && (raw.statusPill || raw.status)) || 'Scheduled').toLowerCase();
  if (st === 'in progress' || st === 'in consultation') return 'teal';
  if (st === 'waiting') return 'orange';
  if (st === 'completed') return 'green';
  if (st === 'canceled' || st === 'cancelled') return 'red';
  if (st === 'no-show') return 'slate';
  return 'blue';
}

function getTreatmentTitle(treatmentId) {
  if (window.Clinic && Array.isArray(window.Clinic.TREATMENTS)) {
    const found = window.Clinic.TREATMENTS.find(t => t.id === treatmentId);
    if (found) return found.name;
  }
  return 'Dental Consultation';
}

/**
 * Generates clinical procedure tasks for the aside checklist
 */
function generateTasksForTreatment(treatmentId, details) {
  const text = (details || treatmentId || '').toLowerCase();

  if (text.includes('whitening')) {
    return [
      { text: 'Pre-treatment shade matching & clinical photos', done: true },
      { text: 'Lip retractor & gingival barrier light-cured', done: true },
      { text: 'Hydrogen peroxide bleaching gel cycle (20 min)', done: true },
      { text: 'Gel aspiration & fresh cycle application', done: false },
      { text: 'Post-treatment shade guide comparison', done: false },
      { text: 'Post-whitening white diet & sensitivity guidelines', done: false }
    ];
  }
  if (text.includes('crown') || text.includes('bridge')) {
    return [
      { text: 'Pre-operative occlusion & shade assessment', done: true },
      { text: 'Tooth preparation & gingival retraction', done: true },
      { text: 'Digital scan / precision elastomer impression', done: false },
      { text: 'Crown try-in, marginal fit & contact check', done: false },
      { text: 'Resin-modified glass ionomer cementation', done: false }
    ];
  }
  if (text.includes('veneer')) {
    return [
      { text: 'Smile design & facial aesthetic assessment', done: true },
      { text: 'Enamel shade selection & minimal prep', done: true },
      { text: 'Phosphoric acid etching & silane primer', done: false },
      { text: 'Composite / porcelain placement & light cure', done: false },
      { text: 'Fine diamond bur finishing & occlusal check', done: false }
    ];
  }
  if (text.includes('brace') || text.includes('ortho') || text.includes('aligner')) {
    return [
      { text: 'Orthodontic assessment (Metal/Ceramic/Self-Ligating/Aligners)', done: true },
      { text: 'Enamel conditioning & bonding adhesive application', done: true },
      { text: 'Archwire engagement / aligner seating check', done: false },
      { text: 'Ligature placement & interproximal reduction (IPR)', done: false },
      { text: 'Oral hygiene instructions with interdental brush', done: false }
    ];
  }
  if (text.includes('extract') || text.includes('cabut')) {
    return [
      { text: 'Pre-extraction radiograph evaluation', done: true },
      { text: 'Local anesthesia (Lignospan/Articaine) administered', done: true },
      { text: 'Periotome luxation & atraumatic delivery', done: true },
      { text: 'Socket curettage & sterile gauze pressure pack', done: false },
      { text: 'Post-extraction wound care & analgesics advised', done: false }
    ];
  }
  if (text.includes('mos') || text.includes('surg') || text.includes('implant') || text.includes('root') || text.includes('excision')) {
    return [
      { text: 'Informed surgical consent & medical clearance', done: true },
      { text: 'Inferior alveolar nerve block / local infiltration', done: true },
      { text: 'Full-thickness mucoperiosteal flap elevation', done: true },
      { text: 'Odontotomy & atraumatic root delivery', done: false },
      { text: 'Saline debridement & resorbable sutures placed', done: false },
      { text: 'Surgical recovery instructions & antibiotic regimen', done: false }
    ];
  }
  if (text.includes('scaling')) {
    return [
      { text: 'Vital signs & BP check', done: true },
      { text: 'Dental scaling & calculus removal', done: true },
      { text: 'Chlorhexidine 0.12% oral rinse administered', done: true },
      { text: 'Fluoride varnish application', done: true },
      { text: 'Oral hygiene & sensitivity instructions', done: false },
      { text: 'Schedule 6-month recall visit', done: false }
    ];
  }
  if (text.includes('filling') || text.includes('composite') || text.includes('tampal')) {
    return [
      { text: 'Caries excavation done', done: true },
      { text: 'Matrix band & wedge positioned', done: true },
      { text: 'Composite filling cured', done: false },
      { text: 'Bite articulation checked', done: false }
    ];
  }
  if (text.includes('checkup') || text.includes('consultation')) {
    return [
      { text: 'Intraoral clinical examination', done: true },
      { text: 'Bitewing radiograph check', done: true },
      { text: 'Periodontal probing depth recorded', done: false },
      { text: 'Oral hygiene instructions', done: false }
    ];
  }
  if (text.includes('meeting') || text.includes('review')) {
    return [
      { text: 'Clinical case discussion', done: true },
      { text: 'Sterilization protocol audit', done: true },
      { text: 'Action plan logged', done: false }
    ];
  }
  if (text.includes('call') || text.includes('follow-up')) {
    return [
      { text: 'Verify post-op recovery', done: true },
      { text: 'Check medication compliance', done: true },
      { text: 'Schedule follow-up review', done: false }
    ];
  }

  return [
    { text: 'Clinical assessment complete', done: true },
    { text: 'Procedure documentation updated', done: true },
    { text: 'Next visit scheduled', done: false }
  ];
}

/**
 * Fetches appointments dynamically from mock-data.js (via window.Clinic.APPOINTMENTS or Clinic.storage)
 */
function fetchAppointmentsFromBackend() {
  let rawList = [];

  // True MVC: Prioritize live MySQL data passed from DentistPortalController (even when empty)
  if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.appointments)) {
    rawList = window.SERVER_DATA.appointments;
  } else {
    // Fallback only when SERVER_DATA is absent (standalone static preview)
    if (window.Clinic && window.Clinic.storage && window.Clinic.storage.KEYS) {
      const stored = window.Clinic.storage.getJSON(window.Clinic.storage.KEYS.appointments);
      if (Array.isArray(stored) && stored.length > 0) {
        rawList = stored;
      }
    }
    if ((!rawList || rawList.length === 0) && window.Clinic && Array.isArray(window.Clinic.APPOINTMENTS)) {
      rawList = window.Clinic.APPOINTMENTS;
    }
  }

  // Filter out any appointments falling on Sundays (Clinic Closed on Sundays)
  rawList = rawList.filter(item => {
    if (!item.dateISO && !item.date) return true;
    const dateStr = item.dateISO || item.date;
    const d = new Date(dateStr + 'T00:00:00');
    return d.getDay() !== 0;
  });

  // Automatically transition past unattended appointments to No-Show
  const todayISO = (window.Clinic && window.Clinic.utils) ? window.Clinic.utils.toDateISO(new Date()) : new Date().toISOString().split('T')[0];
  rawList.forEach(item => {
    const dStr = item.dateISO || (item.appointment_date ? String(item.appointment_date).substring(0, 10) : '');
    if (dStr && dStr < todayISO && (item.status === 'Scheduled' || item.status === 'Waiting' || item.statusPill === 'Waiting' || item.statusPill === 'Scheduled')) {
      item.status = 'No-Show';
      item.statusPill = 'No-Show';
    }
  });

  return rawList.map(item => normalizeAppointment(item));
}

/**
 * Finds today's active or in-consultation appointment for default selection
 */
function findTodayAppointment() {
  if (!state.appointments || state.appointments.length === 0) return null;
  const now = new Date();
  const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const todayAppts = state.appointments.filter(a =>
    a.date === todayISO || a.dateISO === todayISO || (a.year === now.getFullYear() && a.month === now.getMonth() && a.day === now.getDate())
  );

  if (todayAppts.length === 0) return null;

  // 1. Current in consultation
  const inConsult = todayAppts.find(a => getEffectiveApptStatus(a) === 'In Consultation');
  if (inConsult) return inConsult;

  // 2. Active or waiting patient (not Completed/Canceled/No-Show)
  const active = todayAppts.find(a => {
    const st = getEffectiveApptStatus(a);
    return st !== 'Completed' && st !== 'Canceled' && st !== 'Cancelled' && st !== 'No-Show';
  });
  if (active) return active;

  // 3. Fallback: first appointment today
  return todayAppts[0];
}

/**
 * Selects initial appointment on page load
 */
function findDefaultAppointment() {
  if (!state.appointments || state.appointments.length === 0) return null;

  // 1. Check if an appointment was preselected from Home dashboard
  let preselectedId = null;
  try {
    preselectedId = sessionStorage.getItem('selectedApptId');
    if (preselectedId) sessionStorage.removeItem('selectedApptId');
  } catch (e) { }

  if (preselectedId) {
    const found = state.appointments.find(a => a.id === preselectedId);
    if (found) return found;
  }

  // 2. Priority: pick today's active appointment following real-time status
  const todayAppt = findTodayAppointment();
  if (todayAppt) return todayAppt;

  // 3. Fallback to first available appointment
  return state.appointments[0];
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  // Hydrate persistent state from localStorage so Clinic.APPOINTMENTS is up-to-date
  if (window.Clinic && window.Clinic.app && window.Clinic.app.hydrate) {
    window.Clinic.app.hydrate();
  }

  // Enforce dentist role
  if (window.Clinic && window.Clinic.app) {
    if (window.Clinic.app.initRoleBadge) window.Clinic.app.initRoleBadge();
    if (window.Clinic.app.initLogout) window.Clinic.app.initLogout();
    if (window.Clinic.app.enforceRole && !window.Clinic.app.enforceRole(['dentist'])) return;
  }

  // Load dynamic data from mock backend
  state.appointments = fetchAppointmentsFromBackend();

  // Align selection: prioritize preselected appointment or today's active schedule
  if (state.appointments.length > 0) {
    state.selectedAppointment = findDefaultAppointment();

    if (state.selectedAppointment) {
      state.year = state.selectedAppointment.year;
      state.month = state.selectedAppointment.month;
    }
  } else {
    const now = new Date();
    state.year = now.getFullYear();
    state.month = now.getMonth();
  }

  renderCalendar();
  bindCalendarControls();
  renderSideDetails(state.selectedAppointment);

  // Real-time synchronization across browser tabs (e.g. Front Desk or Home updates)
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key.startsWith('kpst.v1.')) {
      if (window.Clinic && window.Clinic.app && window.Clinic.app.hydrate) {
        window.Clinic.app.hydrate();
      }
      state.appointments = fetchAppointmentsFromBackend();
      if (state.selectedAppointment) {
        const updated = state.appointments.find(a => a.id === state.selectedAppointment.id);
        if (updated) {
          state.selectedAppointment = updated;
          renderSideDetails(updated);
        }
      }
      renderCalendar();
    }
  });

  // Cross-tab BroadcastChannel listener for instant real-time sync with Front Desk & Home
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('kpst_clinic_sync');
      bc.onmessage = (event) => {
        if (!event || !event.data) return;
        if (window.Clinic && window.Clinic.app && window.Clinic.app.hydrate) {
          window.Clinic.app.hydrate();
        }
        state.appointments = fetchAppointmentsFromBackend();
        if (state.selectedAppointment) {
          const updated = state.appointments.find(a => a.id === state.selectedAppointment.id);
          if (updated) {
            state.selectedAppointment = updated;
            renderSideDetails(updated);
            const modal = document.getElementById('patient-modal');
            if (modal && !modal.classList.contains('hidden')) {
              openPatientModal(updated);
            }
          }
        }
        renderCalendar();
      };
    }
  } catch (err) { }
});

/**
 * Renders the Monthly Grid (Sunday - Saturday)
 */
function renderCalendar() {
  const gridContainer = document.getElementById('calendar-grid');
  const titleEl = document.getElementById('monthYearTitle');
  if (!gridContainer) return;

  if (titleEl) {
    titleEl.textContent = `${MONTH_NAMES[state.month]} ${state.year}`;
  }

  gridContainer.innerHTML = '';

  const firstDayIndex = new Date(state.year, state.month, 1).getDay(); // 0 is Sunday
  const daysInCurrentMonth = new Date(state.year, state.month + 1, 0).getDate();
  const daysInPrevMonth = new Date(state.year, state.month, 0).getDate();

  // Total grid cells: 5 rows (35) or 6 rows (42)
  const totalCells = (firstDayIndex + daysInCurrentMonth > 35) ? 42 : 35;

  let currentDay = 1;
  let nextMonthDay = 1;

  for (let i = 0; i < totalCells; i++) {
    const cell = document.createElement('div');
    // Compact min-height (112px) to prevent vertical over-stretching while giving large horizontal room
    cell.className = 'bg-white border border-slate-200/80 rounded-xl min-h-[112px] flex flex-col justify-start transition hover:border-slate-300 hover:shadow-xs group relative overflow-hidden pt-1.5 pb-1';

    // Day from Previous Month
    if (i < firstDayIndex) {
      const prevDate = daysInPrevMonth - (firstDayIndex - i - 1);
      cell.classList.add('bg-slate-50/50', 'opacity-50');
      cell.innerHTML = `
        <div class="flex justify-end text-[11px] font-semibold text-slate-300 px-2 mb-1">
          ${prevDate}
        </div>
      `;
    }
    // Day in Current Month
    else if (currentDay <= daysInCurrentMonth) {
      const thisDayNum = currentDay;
      const today = new Date();
      const isToday = (state.year === today.getFullYear() && state.month === today.getMonth() && thisDayNum === today.getDate());
      const isSunday = (i % 7 === 0);
      if (isSunday) {
        cell.classList.add('bg-slate-50/50');
      }

      const dayHeader = `
        <div class="flex justify-between items-center px-2 mb-1 shrink-0">
          ${isSunday ? '<span class="text-[9px] font-semibold text-slate-400 bg-slate-100/90 border border-slate-200/70 px-1 py-0.2 rounded leading-tight">Closed</span>' : '<span></span>'}
          <span class="text-xs font-bold ${isToday ? 'w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs' : 'text-slate-700'}">
            ${thisDayNum}
          </span>
        </div>
      `;

      // Filter appointments for this date from the fetched mock dataset (Sundays are strictly empty)
      const dateString = `${state.year}-${String(state.month + 1).padStart(2, '0')}-${String(thisDayNum).padStart(2, '0')}`;
      let dayAppts = isSunday ? [] : state.appointments.filter(a => a.date === dateString || (a.year === state.year && a.month === state.month && a.day === thisDayNum));

      if (state.searchQuery) {
        dayAppts = dayAppts.filter(a =>
          a.patientName.toLowerCase().includes(state.searchQuery) ||
          a.patientId.toLowerCase().includes(state.searchQuery) ||
          a.treatment.toLowerCase().includes(state.searchQuery)
        );
      }

      let apptsHtml = '<div class="flex flex-col gap-1 w-full px-1">';
      const maxVisible = 2;
      const visibleAppts = dayAppts.slice(0, maxVisible);
      const excessCount = dayAppts.length - maxVisible;

      visibleAppts.forEach(appt => {
        const style = COLOR_CLASSES[appt.color] || COLOR_CLASSES.orange;
        const isSelected = state.selectedAppointment && state.selectedAppointment.id === appt.id;

        apptsHtml += `
          <div
            tabindex="0"
            role="button"
            aria-label="Appointment for ${escapeHtml(appt.patientName)} at ${escapeHtml(appt.timeSlot)}"
            class="appointment-chip w-full px-2 py-1 rounded-md ${style.bg} ${style.hover} cursor-pointer transition select-none flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 ${isSelected ? 'ring-1.5 ring-blue-500 font-bold' : ''}"
            data-id="${appt.id}"
          >
            <span class="w-1.5 h-5 rounded-full ${style.bar} shrink-0"></span>
            <div class="flex-1 min-w-0">
              <div class="text-[10px] font-bold ${style.time} leading-tight truncate">${escapeHtml(appt.timeSlot)}</div>
              <div class="text-[11px] font-bold ${style.text} leading-tight truncate mt-0.5">${escapeHtml(appt.patientName)}</div>
            </div>
          </div>
        `;
      });

      if (excessCount > 0) {
        apptsHtml += `
          <button type="button" class="w-full text-left text-[10px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50/80 hover:bg-blue-100/90 px-1.5 py-0.5 rounded border border-blue-200/60 transition day-overflow-btn" data-date="${dateString}">
            +${excessCount} more
          </button>
        `;
      }

      apptsHtml += '</div>';

      cell.innerHTML = dayHeader + apptsHtml;
      cell.dataset.date = dateString;
      cell.classList.add('cursor-pointer');
      cell.addEventListener('click', (e) => {
        if (e.target.closest('.appointment-chip') || e.target.closest('.day-overflow-btn')) return;
        if (dayAppts.length === 0) {
          state.selectedAppointment = null;
          renderEmptySideDate(dateString);
        } else {
          state.selectedAppointment = dayAppts[0];
          renderSideDetails(dayAppts[0]);
        }
      });
      currentDay++;
    }
    // Day in Next Month
    else {
      cell.classList.add('bg-slate-50/50', 'opacity-50');
      cell.innerHTML = `
        <div class="flex justify-end text-[11px] font-semibold text-slate-300 px-2 mb-1">
          ${nextMonthDay}
        </div>
      `;
      nextMonthDay++;
    }

    gridContainer.appendChild(cell);
  }

  attachAppointmentChipEvents();
  attachDayOverflowEvents();
}

/**
 * Attach Hover, Click, Touch, and Keyboard listeners to all appointment chips
 */
function attachAppointmentChipEvents() {
  const popover = document.getElementById('calendar-hover-popover');
  const chips = document.querySelectorAll('.appointment-chip');

  chips.forEach(chip => {
    const apptId = chip.getAttribute('data-id');
    const appt = state.appointments.find(a => a.id === apptId);
    if (!appt) return;

    const selectAndOpen = (e) => {
      if (e) e.stopPropagation();
      state.selectedAppointment = appt;
      renderSideDetails(appt);

      document.querySelectorAll('.appointment-chip').forEach(c => c.classList.remove('ring-1.5', 'ring-blue-500'));
      chip.classList.add('ring-1.5', 'ring-blue-500');

      openPatientModal(appt);
    };

    // Click event -> Updates details panel AND displays the details modal
    chip.addEventListener('click', selectAndOpen);

    // Keyboard Accessibility (Enter or Space)
    chip.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectAndOpen(e);
      }
    });

    // Touch support
    chip.addEventListener('touchstart', (e) => {
      state.hoveredAppointment = appt;
      populatePopover(appt);
      if (popover) {
        popover.classList.remove('hidden', 'opacity-0');
        positionPopover(chip, popover);
      }
    }, { passive: true });

    // Double click -> Opens full details modal as well
    chip.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      openPatientModal(appt);
    });

    // Mouse Enter -> Show Hover Popover
    chip.addEventListener('mouseenter', () => {
      if (!popover) return;
      state.hoveredAppointment = appt;
      populatePopover(appt);

      popover.classList.remove('hidden');
      requestAnimationFrame(() => {
        positionPopover(chip, popover);
        popover.classList.remove('opacity-0');
      });
    });

    // Mouse Leave -> Hide Hover Popover
    chip.addEventListener('mouseleave', () => {
      if (!popover) return;
      popover.classList.add('opacity-0');
      setTimeout(() => {
        if (popover.classList.contains('opacity-0')) {
          popover.classList.add('hidden');
        }
      }, 150);
    });
  });

  // Clicking directly on floating popover card also opens the details modal
  if (popover && !popover.dataset.hasClickListener) {
    popover.dataset.hasClickListener = 'true';
    popover.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetAppt = state.hoveredAppointment || state.selectedAppointment;
      if (targetAppt) {
        state.selectedAppointment = targetAppt;
        renderSideDetails(targetAppt);
        openPatientModal(targetAppt);
      }
    });
  }
}

/**
 * Calculates position for floating popover directly above the hovered chip
 */
function positionPopover(chipEl, popoverEl) {
  const rect = chipEl.getBoundingClientRect();
  const popoverRect = popoverEl.getBoundingClientRect();

  // Position above the chip, horizontally centered
  let top = rect.top - 12;
  let left = rect.left + (rect.width / 2);

  // Screen overflow adjustments
  if (top - popoverRect.height < 10) {
    top = rect.bottom + popoverRect.height + 12;
    popoverEl.classList.add('translate-y-0');
    popoverEl.classList.remove('-translate-y-full');
  } else {
    popoverEl.classList.add('-translate-y-full');
    popoverEl.classList.remove('translate-y-0');
  }

  // Prevent horizontal overflow
  if (left - (popoverRect.width / 2) < 10) {
    left = (popoverRect.width / 2) + 10;
  } else if (left + (popoverRect.width / 2) > window.innerWidth - 10) {
    left = window.innerWidth - (popoverRect.width / 2) - 10;
  }

  popoverEl.style.top = `${top}px`;
  popoverEl.style.left = `${left}px`;
}

/**
 * Populates data into Hover Popover
 */
function populatePopover(appt) {
  const popover = document.getElementById('calendar-hover-popover');
  if (!popover) return;

  const nameEl = document.getElementById('popover-name');
  const treatEl = document.getElementById('popover-treatment');
  const timeEl = document.getElementById('popover-time');
  const phoneEl = document.getElementById('popover-phone');
  const idEl = document.getElementById('popover-id');
  const statusBadge = document.getElementById('popover-status');

  if (nameEl) nameEl.textContent = appt.patientName;
  if (treatEl) treatEl.textContent = appt.treatment || appt.reason;
  if (timeEl) timeEl.textContent = appt.time;
  if (phoneEl) phoneEl.textContent = appt.phone;
  if (idEl) idEl.textContent = appt.patientId;

  if (statusBadge) {
    statusBadge.textContent = appt.status;
    if (appt.status === 'In Consultation') {
      statusBadge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200';
    } else if (appt.status === 'Completed') {
      statusBadge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200';
    } else if (appt.status === 'Waiting') {
      statusBadge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200';
    } else {
      statusBadge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200';
    }
  }
}

/**
 * Helper to detect documented medication allergies from appointment notes and patient history
 */
function getPatientAllergy(appt) {
  if (!appt) return null;
  const notes = (appt.notes || '').toLowerCase();
  const reason = (appt.reason || appt.treatment || '').toLowerCase();
  const name = (appt.patientName || '').toLowerCase();
  if (notes.includes('penicillin') || reason.includes('penicillin') || name.includes('zahrah') || name.includes('hannah')) {
    return 'Penicillin (Severe Risk / Contraindicated: Beta-lactams & Amoxicillin)';
  }
  if (notes.includes('allergy') || notes.includes('allergic')) {
    const match = appt.notes.match(/allergic to [^.]+/i) || appt.notes.match(/allergy:? [^.]+/i);
    return match ? match[0] : 'Documented Medication Allergy';
  }
  return null;
}

/**
 * Real-time date & time preview formatter for aside panel and modals
 * Converts "YYYY-MM-DD" into human-friendly real-time format:
 * e.g. "Today (Mon, 26 Oct 2026) • 12:00 PM - 01:00 PM" or "Fri, 23 Oct 2026 • 11:00 AM - 11:30 AM"
 */
function formatApptDatePreview(dateStr, timeStr) {
  if (!dateStr && !timeStr) return 'Active Session';
  const now = new Date();
  const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const tomorrowISO = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayISO = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  let d;
  if (!dateStr) {
    d = now;
  } else if (dateStr.includes('T')) {
    d = new Date(dateStr);
  } else {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    } else {
      d = new Date(dateStr);
    }
  }

  const daysShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const dayName = daysShort[d.getDay()] || '';
  const dayNum = d.getDate();
  const monName = monthsShort[d.getMonth()] || '';
  const yr = d.getFullYear();

  let datePrefix = `${dayName}, ${dayNum} ${monName} ${yr}`;
  if (dateStr === todayISO) {
    datePrefix = `Today (${dayName}, ${dayNum} ${monName} ${yr})`;
  } else if (dateStr === tomorrowISO) {
    datePrefix = `Tomorrow (${dayName}, ${dayNum} ${monName} ${yr})`;
  } else if (dateStr === yesterdayISO) {
    datePrefix = `Yesterday (${dayName}, ${dayNum} ${monName} ${yr})`;
  }

  return timeStr ? `${datePrefix} • ${timeStr}` : datePrefix;
}

/**
 * Returns effective up-to-date status for appointment (reacting to live storage/Clinic changes)
 */
function getEffectiveApptStatus(appt) {
  if (!appt) return 'Scheduled';
  if (window.Clinic && Array.isArray(window.Clinic.APPOINTMENTS)) {
    const live = window.Clinic.APPOINTMENTS.find(a => a.id === appt.id);
    if (live && (live.statusPill || live.status)) {
      return live.statusPill || live.status;
    }
  }
  return appt.statusPill || appt.status || 'Scheduled';
}

function renderEmptySideDate(dateStr) {
  const nameEl = document.getElementById('side-patient-name');
  const timeEl = document.getElementById('side-appt-time');
  const treatEl = document.getElementById('side-treatment-name');
  const notesEl = document.getElementById('side-edit-notes');
  const badgeEl = document.getElementById('side-status-badge');
  const lastUpdEl = document.getElementById('side-last-updated');
  const sideAllergyAlert = document.getElementById('side-allergy-alert');
  const btnSideCheckIn = document.getElementById('btnSideCheckIn');
  const btnSideComplete = document.getElementById('btnSideComplete');

  if (nameEl) nameEl.textContent = 'No appointments scheduled for this date.';
  if (timeEl) timeEl.textContent = dateStr ? formatApptDatePreview(dateStr, '') : 'Select a date with appointments';
  if (treatEl) treatEl.textContent = '';
  if (notesEl) {
    notesEl.value = '';
    notesEl.disabled = true;
  }
  if (badgeEl) {
    badgeEl.textContent = 'Empty';
    badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200';
  }
  if (lastUpdEl) lastUpdEl.textContent = '';
  if (sideAllergyAlert) sideAllergyAlert.classList.add('hidden');
  if (btnSideCheckIn) btnSideCheckIn.disabled = true;
  if (btnSideComplete) btnSideComplete.disabled = true;
}

/**
 * Updates the Right Aside Details Information (Box style matching reference)
 */
function renderSideDetails(appt) {
  if (!appt) {
    const now = new Date();
    const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    renderEmptySideDate(todayISO);
    return;
  }

  const nameEl = document.getElementById('side-patient-name');
  const timeEl = document.getElementById('side-appt-time');
  const treatEl = document.getElementById('side-treatment-name');
  const notesEl = document.getElementById('side-edit-notes');
  const badgeEl = document.getElementById('side-status-badge');
  const lastUpdEl = document.getElementById('side-last-updated');
  const tasksContainer = document.getElementById('sideTasksList');
  const tasksCountEl = document.getElementById('tasksCount');

  if (nameEl) nameEl.textContent = appt.patientName;
  if (timeEl) timeEl.textContent = formatApptDatePreview(appt.date || appt.dateISO, appt.time);
  if (treatEl) treatEl.textContent = appt.treatment || appt.reason || '';
  if (notesEl) {
    notesEl.disabled = false;
    notesEl.value = appt.notes || '';
  }
  if (lastUpdEl) lastUpdEl.textContent = appt.lastUpdated || '';

  // Update allergy alert in sidebar
  const allergy = getPatientAllergy(appt);
  const sideAllergyAlert = document.getElementById('side-allergy-alert');
  const sideAllergyText = document.getElementById('side-allergy-text');
  if (sideAllergyAlert && sideAllergyText) {
    if (allergy) {
      sideAllergyText.textContent = `Allergic to ${allergy}`;
      sideAllergyAlert.classList.remove('hidden');
    } else {
      sideAllergyAlert.classList.add('hidden');
    }
  }

  const effectiveStatus = getEffectiveApptStatus(appt);
  appt.status = effectiveStatus; // keep state in sync
  if (badgeEl) {
    badgeEl.textContent = effectiveStatus;
    if (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation') {
      badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-xs inline-flex items-center gap-1';
      badgeEl.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span> In Progress';
    } else if (effectiveStatus === 'Completed') {
      badgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200';
    } else if (effectiveStatus === 'Waiting') {
      badgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200';
    } else if (effectiveStatus === 'No-Show') {
      badgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700 border border-slate-300';
    } else if (effectiveStatus === 'Canceled' || effectiveStatus === 'Cancelled') {
      badgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200';
    } else {
      badgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200';
    }
  }

  // Update Side Action Buttons (Check In & Complete)
  const btnSideCheckIn = document.getElementById('btnSideCheckIn');
  const btnSideComplete = document.getElementById('btnSideComplete');
  if (btnSideCheckIn) {
    if (effectiveStatus === 'In Progress' || effectiveStatus === 'In Consultation') {
      btnSideCheckIn.disabled = true;
      btnSideCheckIn.className = 'flex-1 h-10 px-3 text-xs font-bold text-white bg-blue-700 border border-blue-800 rounded-xl transition flex items-center justify-center gap-1.5 cursor-default opacity-100 shadow-xs whitespace-nowrap';
      btnSideCheckIn.style.cssText = 'background-color: #1d4ed8 !important; color: #ffffff !important; opacity: 1 !important; font-weight: 700 !important;';
      btnSideCheckIn.innerHTML = '<i class="fa-solid fa-play text-white"></i> In Progress';
    } else if (effectiveStatus === 'Completed') {
      btnSideCheckIn.disabled = true;
      btnSideCheckIn.className = 'flex-1 h-10 px-3 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded-xl transition flex items-center justify-center gap-1.5 cursor-not-allowed whitespace-nowrap';
      btnSideCheckIn.style.cssText = 'background-color: #f1f5f9 !important; color: #64748b !important; opacity: 1 !important; font-weight: 600 !important;';
      btnSideCheckIn.innerHTML = '<i class="fa-solid fa-check"></i> Attended';
    } else {
      btnSideCheckIn.disabled = false;
      btnSideCheckIn.className = 'flex-1 h-10 px-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap';
      btnSideCheckIn.style.cssText = 'background-color: #2563eb !important; color: #ffffff !important; opacity: 1 !important; font-weight: 700 !important;';
      btnSideCheckIn.innerHTML = '<i class="fa-solid fa-box-arrow-in-right"></i> Check In';
    }
  }
  if (btnSideComplete) {
    if (effectiveStatus === 'Completed') {
      btnSideComplete.disabled = true;
      btnSideComplete.className = 'flex-1 h-10 px-3 text-xs font-bold text-white bg-emerald-700 border border-emerald-800 rounded-xl transition flex items-center justify-center gap-1.5 cursor-default opacity-100 shadow-xs whitespace-nowrap';
      btnSideComplete.style.cssText = 'background-color: #15803d !important; color: #ffffff !important; opacity: 1 !important; font-weight: 700 !important;';
      btnSideComplete.innerHTML = '<i class="fa-solid fa-circle-check text-white"></i> Completed';
    } else {
      btnSideComplete.disabled = false;
      btnSideComplete.className = 'flex-1 h-10 px-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap';
      btnSideComplete.style.cssText = 'background-color: #16a34a !important; color: #ffffff !important; opacity: 1 !important; font-weight: 700 !important;';
      btnSideComplete.innerHTML = '<i class="fa-solid fa-check"></i> Complete';
    }
  }

  // Render Tasks Checklist
  if (tasksContainer && appt.tasks) {
    tasksContainer.innerHTML = '';
    let doneCount = 0;

    appt.tasks.forEach((task, idx) => {
      if (task.done) doneCount++;
      const label = document.createElement('label');
      label.className = 'flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none';
      label.innerHTML = `
        <input type="checkbox" ${task.done ? 'checked' : ''} class="hidden peer" onchange="toggleTaskDone('${appt.id}', ${idx}, this.checked)">
        <span class="w-4 h-4 rounded bg-slate-300 peer-checked:bg-blue-600 text-transparent peer-checked:text-white flex items-center justify-center text-[10px] transition-colors shrink-0">
          <i class="fa-solid fa-check"></i>
        </span>
        <span class="peer-checked:line-through peer-checked:text-slate-400">${task.text}</span>
      `;
      tasksContainer.appendChild(label);
    });

    if (tasksCountEl) {
      tasksCountEl.textContent = `${doneCount}/${appt.tasks.length} done`;
    }
    const progressBar = document.getElementById('sideTasksProgressBar');
    if (progressBar) {
      const pct = appt.tasks.length > 0 ? Math.round((doneCount / appt.tasks.length) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }
  }
}

/**
 * Buffers side panel notes changes locally without issuing an HTTP request on every keystroke
 */
function syncSideNotesToState(val) {
  if (state.selectedAppointment) {
    state.selectedAppointment.notes = val;
    state.selectedAppointment.lastUpdated = `Last updated: Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    if (window.Clinic && window.Clinic.storage) {
      const notesKey = 'kpst.v1.clinical_notes';
      const notesStore = window.Clinic.storage.getJSON(notesKey) || {};
      notesStore[state.selectedAppointment.id] = {
        ...(notesStore[state.selectedAppointment.id] || {}),
        notes: state.selectedAppointment.notes,
        tasks: state.selectedAppointment.tasks,
        phone: state.selectedAppointment.phone,
        email: state.selectedAppointment.email,
        lastUpdated: state.selectedAppointment.lastUpdated
      };
      window.Clinic.storage.setJSON(notesKey, notesStore);
    }
  }
}

/**
 * Persists current appointments to isolated clinical notes and patches canonical appointments via PUT /appointments/{id}/notes
 */
function persistAppointmentsToStorage() {
  if (!state.selectedAppointment) return;
  const appt = state.selectedAppointment;

  // 1. Persist isolated clinical notes & task states
  if (window.Clinic && window.Clinic.storage) {
    const notesKey = 'kpst.v1.clinical_notes';
    const notesStore = window.Clinic.storage.getJSON(notesKey) || {};
    notesStore[appt.id] = {
      notes: appt.notes,
      tasks: appt.tasks,
      phone: appt.phone,
      email: appt.email,
      lastUpdated: appt.lastUpdated
    };
    window.Clinic.storage.setJSON(notesKey, notesStore);
  }

  // 2. Patch notes without status/statusPill so app.js calls PUT /appointments/{id}/notes
  if (window.Clinic && window.Clinic.app && window.Clinic.app.updateAppointment) {
    window.Clinic.app.updateAppointment(appt.id, {
      notes: appt.notes || '',
      phone: appt.phone,
      email: appt.email,
      tasks: appt.tasks
    });
  }
}

/**
 * Toggles a task in the active appointment
 */
function toggleTaskDone(apptId, taskIndex, isChecked) {
  const appt = state.appointments.find(a => a.id === apptId);
  if (appt && appt.tasks && appt.tasks[taskIndex]) {
    appt.tasks[taskIndex].done = isChecked;
    updateTaskProgress();
    persistAppointmentsToStorage();
  }
}

function updateTaskProgress() {
  const appt = state.selectedAppointment;
  if (!appt || !appt.tasks) return;

  const checkboxes = document.querySelectorAll('#sideTasksList input[type="checkbox"]');
  let doneCount = 0;
  checkboxes.forEach(cb => {
    if (cb.checked) doneCount++;
  });

  const total = checkboxes.length || (appt.tasks ? appt.tasks.length : 1);
  const tasksCountEl = document.getElementById('tasksCount');
  if (tasksCountEl) {
    tasksCountEl.textContent = `${doneCount}/${total} done`;
  }

  const progressBar = document.getElementById('sideTasksProgressBar');
  if (progressBar) {
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  }
}

/**
 * Month Navigation Controls
 */
function bindCalendarControls() {
  const prevBtn = document.getElementById('prevMonthBtn');
  const nextBtn = document.getElementById('nextMonthBtn');
  const todayBtn = document.getElementById('todayBtn');
  const searchInput = document.querySelector('input[placeholder="Search patient or ID..."]');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      state.month--;
      if (state.month < 0) {
        state.month = 11;
        state.year--;
      }
      renderCalendar();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      state.month++;
      if (state.month > 11) {
        state.month = 0;
        state.year++;
      }
      renderCalendar();
    });
  }

  if (todayBtn) {
    todayBtn.addEventListener('click', () => {
      const now = new Date();
      state.year = now.getFullYear();
      state.month = now.getMonth();
      const todayAppt = findTodayAppointment();
      if (todayAppt) {
        state.selectedAppointment = todayAppt;
        renderSideDetails(todayAppt);
      }
      renderCalendar();
      showAlertAction(`Returned to ${MONTH_NAMES[state.month]} ${state.year} schedule`);
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim().toLowerCase();
      renderCalendar();
    });
  }

  const calendarViewBtn = document.getElementById('calendarViewBtn');
  const monthYearBtn = document.getElementById('monthYearBtn');
  const yearModalPrevBtn = document.getElementById('yearModalPrevBtn');
  const yearModalNextBtn = document.getElementById('yearModalNextBtn');
  const yearModalCurrentMonthBtn = document.getElementById('yearModalCurrentMonthBtn');

  if (calendarViewBtn) {
    calendarViewBtn.addEventListener('click', () => {
      openYearOverviewModal();
    });
  }

  if (monthYearBtn) {
    monthYearBtn.addEventListener('click', () => {
      openYearOverviewModal();
    });
  }

  if (yearModalPrevBtn) {
    yearModalPrevBtn.addEventListener('click', () => {
      changeYearModalYear(-1);
    });
  }

  if (yearModalNextBtn) {
    yearModalNextBtn.addEventListener('click', () => {
      changeYearModalYear(1);
    });
  }

  if (yearModalCurrentMonthBtn) {
    yearModalCurrentMonthBtn.addEventListener('click', () => {
      const now = new Date();
      selectMonthAndNavigate(now.getFullYear(), now.getMonth());
    });
  }
}

/**
 * Full Year Calendar & Month Picker Logic
 */
function openYearOverviewModal() {
  const modal = document.getElementById('yearOverviewModal');
  if (!modal) return;

  state.yearViewYear = state.year;
  const displayEl = document.getElementById('yearModalDisplay');
  if (displayEl) displayEl.textContent = state.yearViewYear;

  renderYearMonthsGrid(state.yearViewYear);

  modal.classList.remove('hidden');
  requestAnimationFrame(() => {
    modal.classList.remove('opacity-0');
  });
}

function closeYearOverviewModal() {
  const modal = document.getElementById('yearOverviewModal');
  if (!modal) return;

  modal.classList.add('opacity-0');
  setTimeout(() => {
    modal.classList.add('hidden');
  }, 150);
}

function changeYearModalYear(delta) {
  state.yearViewYear += delta;
  const displayEl = document.getElementById('yearModalDisplay');
  if (displayEl) displayEl.textContent = state.yearViewYear;
  renderYearMonthsGrid(state.yearViewYear);
}

function renderYearMonthsGrid(targetYear) {
  const container = document.getElementById('yearMonthsGrid');
  if (!container) return;

  const now = new Date();
  const currentRealYear = now.getFullYear();
  const currentRealMonth = now.getMonth();

  container.innerHTML = MONTH_NAMES.map((monthName, monthIndex) => {
    const isSelected = (state.year === targetYear && state.month === monthIndex);
    const isCurrentRealMonth = (targetYear === currentRealYear && monthIndex === currentRealMonth);

    // Count scheduled appointments for this specific month
    const apptsInMonth = state.appointments.filter(a => {
      if (a.year === targetYear && a.month === monthIndex) return true;
      if (a.date) {
        const d = new Date(a.date);
        return d.getFullYear() === targetYear && d.getMonth() === monthIndex;
      }
      return false;
    });

    const apptCount = apptsInMonth.length;
    const daysInMonth = new Date(targetYear, monthIndex + 1, 0).getDate();

    const countBadge = apptCount > 0
      ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">${apptCount} appointment${apptCount > 1 ? 's' : ''}</span>`
      : `<span class="px-2 py-0.5 rounded-full text-[10px] font-medium text-slate-400 bg-slate-100">0 events</span>`;

    return `
      <div
        class="year-month-card group relative p-4 rounded-xl border transition-all cursor-pointer select-none bg-white hover:shadow-md hover:-translate-y-0.5 ${isSelected
        ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/25'
        : isCurrentRealMonth
          ? 'border-emerald-400 bg-emerald-50/15 hover:border-blue-400'
          : 'border-slate-200 hover:border-blue-300'
      }"
        data-month="${monthIndex}"
        data-year="${targetYear}"
      >
        <div class="flex justify-between items-start mb-1.5">
          <div>
            <div class="text-[10px] font-bold tracking-wider uppercase text-slate-400">
              Month ${String(monthIndex + 1).padStart(2, '0')} • ${daysInMonth} Days
            </div>
            <h4 class="font-bold text-slate-900 text-base leading-tight group-hover:text-blue-600 transition mt-0.5">
              ${monthName}
            </h4>
          </div>
          ${isSelected
        ? '<span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-600 text-white shadow-xs">Viewing</span>'
        : isCurrentRealMonth
          ? '<span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">This Month</span>'
          : ''
      }
        </div>

        <div class="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100">
          ${countBadge}
          <span class="text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition flex items-center gap-1">
            Jump to Month <i class="fa-solid fa-arrow-right text-[10px]"></i>
          </span>
        </div>
      </div>
    `;
  }).join('');

  // Attach click listener to each card
  container.querySelectorAll('.year-month-card').forEach(card => {
    card.addEventListener('click', () => {
      const targetMonth = parseInt(card.getAttribute('data-month'), 10);
      const targetYear = parseInt(card.getAttribute('data-year'), 10);
      selectMonthAndNavigate(targetYear, targetMonth);
    });
  });
}

function selectMonthAndNavigate(targetYear, targetMonth) {
  state.year = targetYear;
  state.month = targetMonth;
  renderCalendar();
  closeYearOverviewModal();
  showAlertAction(`Navigated to ${MONTH_NAMES[state.month]} ${state.year} schedule`);
}

// Expose globally for inline onclick handlers
window.openYearOverviewModal = openYearOverviewModal;
window.closeYearOverviewModal = closeYearOverviewModal;


/**
 * Open Modal from Aside "View Full" button or Selected Event card
 */
function openDetailedModalFromSide() {
  const appt = state.selectedAppointment || (state.appointments && state.appointments[0]);
  if (appt) {
    openPatientModal(appt);
  }
}

/**
 * Patient Modal Logic - Dynamically populates and displays patient appointment details
 */
function openPatientModal(apptInput) {
  let appt = apptInput;
  if (!appt && state.selectedAppointment) {
    appt = state.selectedAppointment;
  }

  if (!appt) return;

  // 1. Patient Information
  const nameEl = document.getElementById('modal-patient-name');
  const dobEl = document.getElementById('modal-patient-dob');
  const genderEl = document.getElementById('modal-patient-gender');
  const idEl = document.getElementById('modal-patient-id');

  if (nameEl) nameEl.textContent = (appt.fullNameUpper || appt.patientName || '').toUpperCase();
  if (dobEl) dobEl.textContent = appt.dob || '18 MAY 1988 (36 Years)';
  if (genderEl) genderEl.textContent = appt.gender || 'Female';
  if (idEl) idEl.textContent = appt.patientId || 'BRIEF-414301';

  // 2. Appointment Specs
  const apptIdEl = document.getElementById('modal-appt-id');
  const statusBadge = document.getElementById('modal-status-badge');
  const timeEl = document.getElementById('modal-time');
  const assignedEl = document.getElementById('modal-assigned-to');
  const reasonEl = document.getElementById('modal-reason');

  if (apptIdEl) apptIdEl.textContent = appt.appointmentId || 'APT-783421';
  if (timeEl) timeEl.textContent = formatApptDatePreview(appt.date || appt.dateISO, appt.time) || appt.fullDateTime;
  if (assignedEl) assignedEl.textContent = appt.assignedTo || 'DR. ZARUL (Room 2)';
  if (reasonEl) reasonEl.textContent = appt.reason || appt.treatment || 'Follow-up Consultation & Vital Check';

  const currentSt = getEffectiveApptStatus(appt) || appt.status || 'Scheduled';

  if (statusBadge) {
    statusBadge.textContent = currentSt;
    if (currentSt === 'In Progress' || currentSt === 'In Consultation') {
      statusBadge.className = 'bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-block';
    } else if (currentSt === 'Completed') {
      statusBadge.className = 'bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-block';
    } else if (currentSt === 'Waiting') {
      statusBadge.className = 'bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-block';
    } else if (currentSt === 'No-Show') {
      statusBadge.className = 'bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-block';
    } else if (currentSt === 'Canceled' || currentSt === 'Cancelled') {
      statusBadge.className = 'bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-block';
    } else {
      statusBadge.className = 'bg-sky-100 text-sky-800 px-2.5 py-0.5 rounded-full font-bold text-[10px] inline-block';
    }
  }

  // 3. Contact & Editable Clinical Notes Inputs
  const phoneInput = document.getElementById('modal-edit-phone');
  const emailInput = document.getElementById('modal-edit-email');
  const notesInput = document.getElementById('modal-edit-notes');
  const updatedEl = document.getElementById('modal-last-updated');

  if (phoneInput) phoneInput.value = appt.phone || '';
  if (emailInput) emailInput.value = appt.email || '';
  if (notesInput) notesInput.value = appt.notes || '';
  if (updatedEl) updatedEl.textContent = appt.lastUpdated || `Last updated: Today, 11:45 AM`;

  // Update modal allergy alert banner
  const allergy = getPatientAllergy(appt);
  const modalAllergyAlert = document.getElementById('modal-allergy-alert');
  const modalAllergyText = document.getElementById('modal-allergy-text');
  if (modalAllergyAlert && modalAllergyText) {
    if (allergy) {
      modalAllergyText.textContent = `Patient has documented allergy: ${allergy}`;
      modalAllergyAlert.classList.remove('hidden');
    } else {
      modalAllergyAlert.classList.add('hidden');
    }
  }

  // Configure Modal Action Buttons (Check In & Complete)
  const btnModalCheckIn = document.getElementById('btnModalCheckIn');
  const btnModalComplete = document.getElementById('btnModalComplete');
  if (btnModalCheckIn) {
    if (currentSt === 'In Progress' || currentSt === 'In Consultation') {
      btnModalCheckIn.disabled = true;
      btnModalCheckIn.className = 'px-3.5 py-2 bg-blue-700 text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5 cursor-default opacity-100';
      btnModalCheckIn.style.cssText = 'background-color: #1d4ed8 !important; color: #ffffff !important; opacity: 1 !important; font-weight: 700 !important;';
      btnModalCheckIn.innerHTML = '<i class="fa-solid fa-play text-white"></i> In Progress';
    } else if (currentSt === 'Completed') {
      btnModalCheckIn.disabled = true;
      btnModalCheckIn.className = 'px-3.5 py-2 bg-slate-100 text-slate-500 font-semibold text-xs rounded-lg transition flex items-center gap-1.5 cursor-not-allowed';
      btnModalCheckIn.style.cssText = 'background-color: #f1f5f9 !important; color: #64748b !important; opacity: 1 !important; font-weight: 600 !important;';
      btnModalCheckIn.innerHTML = '<i class="fa-solid fa-check"></i> Attended';
    } else {
      btnModalCheckIn.disabled = false;
      btnModalCheckIn.className = 'px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-xs transition flex items-center gap-1.5';
      btnModalCheckIn.style.cssText = 'background-color: #2563eb !important; color: #ffffff !important; opacity: 1 !important; font-weight: 700 !important;';
      btnModalCheckIn.innerHTML = '<i class="fa-solid fa-box-arrow-in-right"></i> Check In';
    }
  }
  if (btnModalComplete) {
    if (currentSt === 'Completed') {
      btnModalComplete.disabled = true;
      btnModalComplete.className = 'px-3.5 py-2 bg-emerald-700 text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5 cursor-default opacity-100';
      btnModalComplete.style.cssText = 'background-color: #15803d !important; color: #ffffff !important; opacity: 1 !important; font-weight: 700 !important;';
      btnModalComplete.innerHTML = '<i class="fa-solid fa-circle-check text-white"></i> Completed';
    } else {
      btnModalComplete.disabled = false;
      btnModalComplete.className = 'px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition flex items-center gap-1.5';
      btnModalComplete.style.cssText = 'background-color: #16a34a !important; color: #ffffff !important; opacity: 1 !important; font-weight: 700 !important;';
      btnModalComplete.innerHTML = '<i class="fa-solid fa-check"></i> Complete';
    }
  }

  // Display modal
  const modal = document.getElementById('patient-modal');
  if (modal) {
    modal.classList.remove('hidden');
    // Hide popover if open
    const popover = document.getElementById('calendar-hover-popover');
    if (popover) {
      popover.classList.add('opacity-0', 'hidden');
    }
  }
}

function closePatientModal() {
  const modal = document.getElementById('patient-modal');
  if (modal) modal.classList.add('hidden');
}

/**
 * Overflow Day Modal for cells with >2 appointments
 */
function attachDayOverflowEvents() {
  document.querySelectorAll('.day-overflow-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const dateStr = btn.getAttribute('data-date');
      openDayOverflowModal(dateStr);
    });
  });
}

function openDayOverflowModal(dateStr) {
  const modal = document.getElementById('day-overflow-modal');
  const title = document.getElementById('day-overflow-title');
  const list = document.getElementById('day-overflow-list');
  if (!modal || !list) return;

  const appts = state.appointments.filter(a => a.date === dateStr);
  if (title) {
    title.textContent = `Appointments on ${dateStr} (${appts.length} patients)`;
  }

  list.innerHTML = '';
  if (appts.length === 0) {
    list.innerHTML = '<div class="text-xs text-slate-400 text-center py-4">No appointments scheduled</div>';
  } else {
    appts.forEach(appt => {
      const item = document.createElement('div');
      item.className = 'p-3 bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-xs transition cursor-pointer flex items-center justify-between';
      item.innerHTML = `
        <div>
          <div class="font-bold text-xs text-slate-900">${escapeHtml(appt.patientName)}</div>
          <div class="text-[11px] text-slate-500">${escapeHtml(appt.treatment || appt.reason)} • <span class="font-semibold text-slate-700">${escapeHtml(appt.timeSlot || appt.time)}</span></div>
        </div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">${escapeHtml(appt.status)}</span>
      `;
      item.addEventListener('click', () => {
        closeDayOverflowModal();
        state.selectedAppointment = appt;
        renderSideDetails(appt);
        openPatientModal(appt);
      });
      list.appendChild(item);
    });
  }

  modal.classList.remove('hidden');
}

function closeDayOverflowModal() {
  const modal = document.getElementById('day-overflow-modal');
  if (modal) modal.classList.add('hidden');
}

/**
 * Dedicated Prescription Pad Modal Logic
 */
function printPrescription() {
  const appt = state.selectedAppointment || (state.appointments && state.appointments[0]);
  if (!appt) return;

  const rxModal = document.getElementById('prescriptionModal');
  if (!rxModal) {
    showAlertAction('Preparing prescription document...');
    setTimeout(() => window.print(), 600);
    return;
  }

  const rxNum = document.getElementById('rx-number');
  const rxDate = document.getElementById('rx-date');
  const rxPatient = document.getElementById('rx-patient-name');
  const rxInfo = document.getElementById('rx-patient-info');
  const rxPhone = document.getElementById('rx-patient-phone');
  const rxAllergyBox = document.getElementById('rx-allergy-box');
  const rxAllergyName = document.getElementById('rx-allergy-name');

  const now = new Date();
  if (rxNum) rxNum.textContent = `RX-${appt.year || now.getFullYear()}-${String(appt.id).replace(/\D/g, '').padStart(4, '0') || '0923'}`;
  if (rxDate) rxDate.textContent = `Date: ${appt.date || now.toLocaleDateString('en-GB')}`;
  if (rxPatient) rxPatient.textContent = appt.patientName;
  if (rxInfo) rxInfo.textContent = `DOB: ${appt.dob || '18 MAY 1988 (36y)'} • ${appt.gender || 'Female'}`;
  if (rxPhone) rxPhone.textContent = `Tel: ${appt.phone || '+60 14-264 8460'}`;

  const allergy = getPatientAllergy(appt);
  if (rxAllergyBox && rxAllergyName) {
    if (allergy) {
      rxAllergyName.textContent = allergy;
      rxAllergyBox.classList.remove('hidden');
    } else {
      rxAllergyBox.classList.add('hidden');
    }
  }

  rxModal.classList.remove('hidden');
}

function closePrescriptionModal() {
  const modal = document.getElementById('prescriptionModal');
  if (modal) modal.classList.add('hidden');
}

async function persistClinicalNotesToServer(appt, includeContact) {
  const rawDbId = appt.appointment_id || parseInt(String(appt.id).replace('appt-', ''), 10);
  if (isNaN(rawDbId) || rawDbId <= 0) {
    persistAppointmentsToStorage();
    return { success: true };
  }
  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const csrfToken = csrfMeta ? csrfMeta.content : '';
  const payload = { notes: appt.notes || '' };
  if (includeContact) {
    if (appt.phone !== undefined) payload.patient_phone = appt.phone;
    if (appt.email !== undefined) payload.patient_email = appt.email;
  }

  const res = await fetch(getDentistApiBaseUrl() + '/appointments/' + rawDbId + '/notes', {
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
    throw new Error(data.message || 'Failed to save clinical notes. Please try again.');
  }

  // Sync SERVER_DATA & Clinic.APPOINTMENTS in-memory
  if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.appointments)) {
    const srv = window.SERVER_DATA.appointments.find(a => String(a.appointment_id || a.id).replace('appt-', '') === String(rawDbId));
    if (srv) {
      srv.notes = appt.notes;
      if (data.appointment && data.appointment.updated_at) srv.updated_at = data.appointment.updated_at;
      if (includeContact && srv.patient) {
        if (appt.phone !== undefined) srv.patient.phone_number = appt.phone;
        if (appt.email !== undefined) srv.patient.email = appt.email;
      }
    }
  }
  if (window.Clinic && Array.isArray(window.Clinic.APPOINTMENTS)) {
    const mem = window.Clinic.APPOINTMENTS.find(a => String(a.appointment_id || a.id).replace('appt-', '') === String(rawDbId));
    if (mem) {
      mem.notes = appt.notes;
      if (includeContact) {
        mem.phone = appt.phone;
        mem.email = appt.email;
      }
    }
  }
  return data;
}

async function savePatientModalChanges() {
  if (!state.selectedAppointment) return;
  const phoneInput = document.getElementById('modal-edit-phone');
  const emailInput = document.getElementById('modal-edit-email');
  const notesInput = document.getElementById('modal-edit-notes');

  if (phoneInput) state.selectedAppointment.phone = phoneInput.value.trim();
  if (emailInput) state.selectedAppointment.email = emailInput.value.trim();
  if (notesInput) state.selectedAppointment.notes = notesInput.value;

  try {
    const data = await persistClinicalNotesToServer(state.selectedAppointment, true);
    state.selectedAppointment.lastUpdated = data.updated_at_formatted
      ? ('Last updated: ' + data.updated_at_formatted)
      : `Last updated: Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    renderSideDetails(state.selectedAppointment);
    showAlertAction('Patient record & post-treatment notes updated successfully!');
    closePatientModal();
  } catch (err) {
    showAlertAction(err.message || 'Failed to save clinical notes. Please try again.', true);
  }
}

async function saveSideChanges() {
  if (!state.selectedAppointment) return;
  const notesEl = document.getElementById('side-edit-notes');
  if (notesEl) state.selectedAppointment.notes = notesEl.value;

  try {
    const data = await persistClinicalNotesToServer(state.selectedAppointment, false);
    state.selectedAppointment.lastUpdated = data.updated_at_formatted
      ? ('Last updated: ' + data.updated_at_formatted)
      : `Last updated: Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    renderSideDetails(state.selectedAppointment);
    showAlertAction('Clinical record & post-treatment notes saved successfully!');
  } catch (err) {
    showAlertAction(err.message || 'Failed to save clinical notes. Please try again.', true);
  }
}

function showAlertAction(msg, isError) {
  const notification = document.createElement('div');
  notification.className = isError
    ? 'fixed bottom-5 right-5 bg-rose-700 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs z-50 transition-all duration-300 border border-rose-500 flex items-center gap-2'
    : 'fixed bottom-5 right-5 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs z-50 transition-all duration-300 border border-slate-700 flex items-center gap-2';
  notification.innerHTML = (isError
    ? '<i class="fa-solid fa-circle-exclamation text-rose-200"></i>'
    : '<i class="fa-solid fa-circle-check text-emerald-400"></i>') + '<span>' + escapeHtml(msg) + '</span>';
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

/**
 * Updates patient appointment status with cross-tab persistence and real-time broadcasting
 */
function updateDentistApptStatus(apptId, newStatus) {
  if (!apptId) return;
  const now = new Date();
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const patch = { statusPill: newStatus, status: newStatus };

  if (newStatus === 'In Progress' || newStatus === 'In Consultation') {
    if (window.Clinic && window.Clinic.APPOINTMENTS) {
      window.Clinic.APPOINTMENTS.forEach(a => {
        if ((a.statusPill === 'In Consultation' || a.statusPill === 'In Progress' || a.status === 'In Consultation' || a.status === 'In Progress') && a.id !== apptId) {
          a.statusPill = 'Completed';
          a.status = 'Completed';
          a.actualEndTime = nowHHMM;
          if (window.Clinic.app && window.Clinic.app.updateAppointment) {
            window.Clinic.app.updateAppointment(a.id, { statusPill: 'Completed', status: 'Completed', actualEndTime: nowHHMM });
          }
        }
      });
    }
    patch.consultationStartTime = nowHHMM;
  } else if (newStatus === 'Completed') {
    patch.actualEndTime = nowHHMM;
    const target = window.Clinic && window.Clinic.APPOINTMENTS && window.Clinic.APPOINTMENTS.find(a => a.id === apptId);
    if (target) {
      const endMins = now.getHours() * 60 + now.getMinutes();
      const schedEnd = (target.endTime || target.time || '10:00').split(':');
      const diff = endMins - (parseInt(schedEnd[0], 10) * 60 + parseInt(schedEnd[1], 10));
      patch.timingDiffMinutes = diff;
      patch.timingStatus = diff > 5 ? 'overrun' : (diff < -5 ? 'earlier' : 'on-time');
    }
  }

  // 1. Update in Clinic.app
  if (window.Clinic && window.Clinic.app && window.Clinic.app.updateAppointment) {
    window.Clinic.app.updateAppointment(apptId, patch);
  } else if (window.Clinic && window.Clinic.APPOINTMENTS) {
    const a = window.Clinic.APPOINTMENTS.find(item => item.id === apptId);
    if (a) Object.assign(a, patch);
    if (window.Clinic.app && window.Clinic.app.persistAppointments) {
      window.Clinic.app.persistAppointments();
    }
  }

  // 2. Update isolated clinical notes
  if (window.Clinic && window.Clinic.storage) {
    const notesKey = 'kpst.v1.clinical_notes';
    const notesStore = window.Clinic.storage.getJSON(notesKey) || {};
    if (!notesStore[apptId]) notesStore[apptId] = {};
    notesStore[apptId].status = newStatus;
    notesStore[apptId].statusPill = newStatus;
    notesStore[apptId].lastUpdated = `Last updated: Today, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    window.Clinic.storage.setJSON(notesKey, notesStore);
  }

  // 2b. Patch live SERVER_DATA so fetchAppointmentsFromBackend() immediately reflects updated status
  const normId = String(apptId).replace('appt-', '');
  if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.appointments)) {
    const srv = window.SERVER_DATA.appointments.find(a => String(a.appointment_id || a.id).replace('appt-', '') === normId);
    if (srv) {
      srv.status = newStatus;
      srv.statusPill = newStatus;
    }
  }

  // 3. Update local state appointments
  state.appointments = fetchAppointmentsFromBackend();
  const updated = state.appointments.find(a => a.id === apptId);
  if (updated) {
    state.selectedAppointment = updated;
  }

  // 4. Real-time broadcasting via BroadcastChannel and localStorage
  const portalDoc = getDentistPortalInfo();
  const targetAppt = window.Clinic && window.Clinic.APPOINTMENTS && window.Clinic.APPOINTMENTS.find(a => a.id === apptId);
  if (newStatus === 'In Progress' || newStatus === 'In Consultation') {
    const callPayload = {
      apptId: apptId,
      patientName: targetAppt ? targetAppt.patientName : (updated ? updated.patientName : 'Patient'),
      treatment: targetAppt ? (targetAppt.details || (window.Clinic.TREATMENTS && window.Clinic.TREATMENTS[targetAppt.treatmentId]?.name) || 'Consultation') : 'Consultation',
      room: portalDoc.room,
      dentistName: portalDoc.name,
      time: nowHHMM,
      timestamp: Date.now()
    };
    try {
      localStorage.setItem('kpst.v1.patient_call_event', JSON.stringify(callPayload));
    } catch (err) { }
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('kpst_clinic_sync');
        bc.postMessage({ type: 'STATUS_CHANGED', apptId: apptId, status: newStatus, patch: patch });
        bc.postMessage({ type: 'PATIENT_CALLED', payload: callPayload });
      }
    } catch (err) { }
  } else {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('kpst_clinic_sync');
        bc.postMessage({ type: 'STATUS_CHANGED', apptId: apptId, status: newStatus, patch: patch });
      }
    } catch (err) { }
  }

  // 5. Re-render calendar & panel
  if (state.selectedAppointment) {
    renderSideDetails(state.selectedAppointment);
    const modal = document.getElementById('patient-modal');
    if (modal && !modal.classList.contains('hidden')) {
      openPatientModal(state.selectedAppointment);
    }
  }
  renderCalendar();

  showAlertAction(`Patient status updated: ${newStatus}`);

  if (window.Clinic && window.Clinic.app) {
    if (window.Clinic.app.playChime) window.Clinic.app.playChime();
    if (window.Clinic.app.showToast) {
      if (newStatus === 'In Progress' || newStatus === 'In Consultation') {
        window.Clinic.app.showToast('Consultation Started', `${updated ? updated.patientName : 'Patient'} is now In Progress in ${portalDoc.room}.`, 'success');
      } else if (newStatus === 'Completed') {
        window.Clinic.app.showToast('Consultation Completed', `${updated ? updated.patientName : 'Patient'} marked as Completed.`, 'success');
      }
    }
  }
}

function handleSideCheckIn() {
  const appt = state.selectedAppointment;
  if (!appt) return;
  updateDentistApptStatus(appt.id, 'In Progress');
}

function handleSideComplete() {
  const appt = state.selectedAppointment;
  if (!appt) return;
  updateDentistApptStatus(appt.id, 'Completed');
}

function handleModalCheckIn() {
  const appt = state.selectedAppointment;
  if (!appt) return;
  updateDentistApptStatus(appt.id, 'In Progress');
}

function handleModalComplete() {
  const appt = state.selectedAppointment;
  if (!appt) return;
  updateDentistApptStatus(appt.id, 'Completed');
}

// Expose handlers globally on window for inline onclick handlers
window.handleSideCheckIn = handleSideCheckIn;
window.handleSideComplete = handleSideComplete;
window.handleModalCheckIn = handleModalCheckIn;
window.handleModalComplete = handleModalComplete;
window.updateDentistApptStatus = updateDentistApptStatus;

// Close modal when clicking backdrop or pressing Escape
window.onclick = function (event) {
  const pModal = document.getElementById('patient-modal');
  const dModal = document.getElementById('day-overflow-modal');
  const rxModal = document.getElementById('prescriptionModal');
  const yModal = document.getElementById('yearOverviewModal');

  if (event.target === pModal) closePatientModal();
  if (event.target === dModal) closeDayOverflowModal();
  if (event.target === rxModal) closePrescriptionModal();
  if (event.target === yModal) closeYearOverviewModal();
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closePatientModal();
    closeDayOverflowModal();
    closePrescriptionModal();
    closeYearOverviewModal();
  }
});
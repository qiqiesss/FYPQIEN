(function (window) {
  'use strict';

  const TREATMENTS = [
    { id: 'checkup', name: 'Check-up & Consultation', color: '#22bd69', duration: 30, description: 'Routine Check-up & Consultation (~30 min)' },
    { id: 'scaling', name: 'Scaling & Polishing', color: '#4285f4', duration: 30, description: 'Teeth Scaling & Polishing (~30 min)' },
    { id: 'filling', name: 'Dental Fillings', color: '#f59e0b', duration: 30, description: 'Dental Fillings (~30 min per tooth)' },
    { id: 'extraction', name: 'Tooth Extraction', color: '#ef4444', duration: 30, description: 'Tooth Extraction (~30 min)' },
    { id: 'whitening', name: 'Teeth Whitening', color: '#06b6d4', duration: 60, description: 'Teeth Whitening (60 min per session)' },
    { id: 'mos', name: 'Minor Oral Surgery (MOS)', color: '#a855f7', duration: 60, description: 'Minor Oral Surgery (~60 min)' },
    { id: 'crowns_bridges', name: 'Crowns & Dental Bridges', color: '#ec4899', duration: 60, description: 'Crowns & Dental Bridges (~60 min per appointment)' },
    { id: 'veneers', name: 'Veneers', color: '#8b5cf6', duration: 60, description: 'Veneers (Esthetic treatments, ~60 min per visit)' },
    { id: 'braces', name: 'Braces Consultation & Treatment', color: '#0d9488', duration: 45, description: 'Braces Consultation & Treatment (~45 min)' }
  ];

  const DENTISTS = [
    { id: 'DZ', name: 'Dr. Zarul Ikhwan', shortName: 'Dr. Zarul', room: 'Room 2', color: '#0d9488' }
  ];

  const PATIENTS = [
    { name: 'Aina Sofea Abdullah', phone: '+60 12-345 6789' },
    { name: 'Tan Wei Ming', phone: '+60 16-789 0123' },
    { name: 'Priya a/p Mohan', phone: '+60 17-345 6789' },
    { name: 'Muhammad Faiz bin Harun', phone: '+60 13-456 7890' },
    { name: 'Lee Siew Lan', phone: '+60 19-331 4482' },
    { name: 'Suresh a/l Krishnan', phone: '+60 14-567 8901' },
    { name: 'Siti Khadijah binti Rahman', phone: '+60 18-901 2345' },
    { name: 'Chong Wei Lun', phone: '+60 12-881 2938' },
    { name: 'Kavitha a/p Subramaniam', phone: '+60 11-234 5678' },
    { name: 'Nurul Hidayah binti Ahmad', phone: '+60 19-012 3456' }
  ];

  function toDateISO(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function addDays(d, n) {
    const copy = new Date(d);
    copy.setDate(copy.getDate() + n);
    return copy;
  }

  function todayDate() {
    return new Date();
  }

  function tomorrowDate() {
    return addDays(todayDate(), 1);
  }

  function formatTime12h(hhmm) {
    if (!hhmm) return hhmm;
    const parts = hhmm.split(':');
    const h = parseInt(parts[0], 10) || 0;
    const m = parseInt(parts[1], 10) || 0;
    const period = h >= 12 ? 'PM' : 'AM';
    let hour12 = h % 12;
    if (hour12 === 0) hour12 = 12;
    return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
  }

  function formatReadableDate(d) {
    const opts = { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' };
    return d.toLocaleDateString('en-MY', opts);
  }

  function buildSeedAppointments() {
    const today = todayDate();
    const todayISO = toDateISO(today);
    const isTodaySunday = today.getDay() === 0;

    // Tomorrow for reminders queue: if tomorrow is Sunday, shift to Monday (next operating day)
    let tomorrow = tomorrowDate();
    if (tomorrow.getDay() === 0) {
      tomorrow = addDays(tomorrow, 1);
    }
    const tomorrowISO = toDateISO(tomorrow);

    let dayAfterTomorrow = addDays(today, 2);
    if (dayAfterTomorrow.getDay() === 0) {
      dayAfterTomorrow = addDays(dayAfterTomorrow, 1);
    }
    const dayAfterISO = toDateISO(dayAfterTomorrow);

    const appointments = [];

    // Only populate today's queue if today is NOT Sunday (Clinic is closed on Sundays)
    if (!isTodaySunday) {
      appointments.push({
        id: 'appt-today-1',
        dateISO: todayISO,
        time: '09:00',
        endTime: '09:30',
        patientName: 'Ahmad Zulkarnain',
        phone: '+60 12-345 6789',
        treatmentId: 'scaling',
        details: 'Scaling & Polishing',
        statusPill: 'Completed',
        actualEndTime: '09:42',
        timingStatus: 'overrun',
        timingDiffMinutes: 12,
        dentistInitials: 'DZ',
        notes: 'Procedure took longer due to calculus removal.'
      });
      appointments.push({
        id: 'appt-today-2',
        dateISO: todayISO,
        time: '10:00',
        endTime: '10:30',
        patientName: 'Siti Nurhaliza',
        phone: '+60 13-456 7890',
        treatmentId: 'checkup',
        details: 'Initial Checkup',
        statusPill: 'Canceled',
        dentistInitials: 'DZ',
        notes: 'Patient no-show'
      });
      appointments.push({
        id: 'appt-today-3',
        dateISO: todayISO,
        time: '11:00',
        endTime: '11:30',
        patientName: 'Mohd Faizal',
        phone: '+60 14-567 8901',
        treatmentId: 'filling',
        details: 'Dental Fillings',
        statusPill: 'Completed',
        actualEndTime: '11:20',
        timingStatus: 'earlier',
        timingDiffMinutes: -10,
        dentistInitials: 'DZ',
        notes: 'Quick restoration.'
      });
      appointments.push({
        id: 'appt-today-4',
        dateISO: todayISO,
        time: '12:00',
        endTime: '13:00',
        patientName: 'Tan Mei Ling',
        phone: '+60 16-789 0123',
        treatmentId: 'whitening',
        details: 'Teeth Whitening',
        statusPill: 'Waiting',
        dentistInitials: 'DZ',
        notes: ''
      });
      appointments.push({
        id: 'appt-today-5',
        dateISO: todayISO,
        time: '14:30',
        endTime: '15:00',
        patientName: 'Nurul Huda',
        phone: '+60 19-333 4444',
        treatmentId: 'extraction',
        details: 'Tooth Extraction (Cabutan Gigi)',
        statusPill: 'Canceled',
        dentistInitials: 'DZ',
        notes: 'Patient called to cancel'
      });
      appointments.push({
        id: 'appt-today-6',
        dateISO: todayISO,
        time: '15:30',
        endTime: '16:15',
        patientName: 'Ramesh a/l Ravindran',
        phone: '+60 12-555 6666',
        treatmentId: 'braces',
        details: 'Braces Adjustment',
        statusPill: 'Waiting',
        dentistInitials: 'DZ',
        notes: ''
      });
    }

    // Dummy data for Tomorrow (used by Reminders view)
    appointments.push({
      id: 'appt-tom-1',
      dateISO: tomorrowISO,
      time: '09:00',
      endTime: '09:30',
      patientName: 'Aina Sofea Abdullah',
      phone: '+60 12-345 6789',
      treatmentId: 'scaling',
      details: 'Scaling & Polishing',
      statusPill: 'Scheduled',
      dentistInitials: 'DZ',
      notes: ''
    });
    appointments.push({
      id: 'appt-tom-2',
      dateISO: tomorrowISO,
      time: '11:00',
      endTime: '11:30',
      patientName: 'Muhammad Faiz bin Harun',
      phone: '+60 13-456 7890',
      treatmentId: 'checkup',
      details: 'Routine Checkup',
      statusPill: 'Scheduled',
      dentistInitials: 'DZ',
      notes: ''
    });
    appointments.push({
      id: 'appt-tom-3',
      dateISO: tomorrowISO,
      time: '14:30',
      endTime: '15:00',
      patientName: 'Siti Khadijah binti Rahman',
      phone: '+60 16-789 0123',
      treatmentId: 'filling',
      details: 'Tooth Filling',
      statusPill: 'Scheduled',
      dentistInitials: 'DZ',
      notes: ''
    });

    appointments.push({
      id: 'appt-tom-4',
      dateISO: tomorrowISO,
      time: '16:00',
      endTime: '16:30',
      patientName: 'Ibrahim bin Mahmud',
      phone: '+60 12-345 6789',
      treatmentId: 'scaling',
      details: 'Scaling & Polishing',
      statusPill: 'Scheduled',
      dentistInitials: 'DZ',
      notes: 'Routine scaling session.'
    });

    // Day after tomorrow appointment
    appointments.push({
      id: 'appt-day-after-1',
      dateISO: dayAfterISO,
      time: '09:00',
      endTime: '09:30',
      patientName: 'Ali bin Abu',
      phone: '+60 12-999 8888',
      treatmentId: 'checkup',
      details: 'Routine Checkup',
      statusPill: 'Scheduled',
      dentistInitials: 'DZ',
      notes: 'New patient'
    });

    // Month-wide appointments so calendar displays full active month
    const curYear = today.getFullYear();
    const curMonth = today.getMonth();

    const monthSamples = [
      { day: 1, time: '10:00', endTime: '10:30', name: 'Farah Nadia binti Rosli', phone: '+60 12-881 2938', treatmentId: 'scaling', details: 'Scaling & Polishing', status: 'Completed', actualEndTime: '10:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Routine maintenance. Light calculus on lower anteriors.' },
      { day: 1, time: '14:00', endTime: '14:30', name: 'Chong Wei Lun', phone: '+60 16-789 0123', treatmentId: 'filling', details: 'Composite Resin Filling', status: 'Completed', actualEndTime: '14:25', timingStatus: 'earlier', timingDiffMinutes: -5, dentist: 'DZ', notes: 'Restoration on tooth #25 disto-occlusal caries.' },

      { day: 2, time: '10:30', endTime: '11:00', name: 'Tan Wei Ming', phone: '+60 19-331 4482', treatmentId: 'filling', details: 'Dental Fillings', status: 'Completed', actualEndTime: '11:00', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Restoration on tooth #14 mesial.' },
      { day: 2, time: '14:00', endTime: '14:30', name: 'Kavitha a/p Subramaniam', phone: '+60 13-992 0019', treatmentId: 'checkup', details: 'Post-op Sensitivity Check', status: 'Canceled', dentist: 'DZ', notes: 'Patient called to cancel due to transport emergency.' },

      { day: 3, time: '10:30', endTime: '11:00', name: 'Logeswaran a/l Maniam', phone: '+60 17-345 6789', treatmentId: 'checkup', details: 'Consultation & X-Ray', status: 'Completed', actualEndTime: '10:55', timingStatus: 'earlier', timingDiffMinutes: -5, dentist: 'DZ', notes: 'Bite refinement on #25. Marginal seal intact.' },
      { day: 3, time: '14:30', endTime: '15:30', name: 'Ahmad Faiz bin Zulkifli', phone: '+60 18-901 2345', treatmentId: 'mos', details: 'Surgical Root Excision', status: 'Completed', actualEndTime: '15:45', timingStatus: 'overrun', timingDiffMinutes: 15, dentist: 'DZ', notes: 'Surgical root removal under local anesthesia.' },

      { day: 4, time: '11:00', endTime: '11:45', name: 'Goh Seng Huat', phone: '+60 14-772 1049', treatmentId: 'braces', details: 'Orthodontic Assessment', status: 'Scheduled', dentist: 'DZ', notes: 'Initial braces study models and OPG analysis.' },
      { day: 4, time: '14:00', endTime: '14:30', name: 'Nurul Hidayah binti Ahmad', phone: '+60 19-012 3456', treatmentId: 'extraction', details: 'Tooth Extraction', status: 'Scheduled', dentist: 'DZ', notes: 'Suture removal post tooth extraction.' },

      { day: 7, time: '10:30', endTime: '11:00', name: 'Anand a/l Murugan', phone: '+60 14-772 1049', treatmentId: 'scaling', details: 'Pre-ortho Deep Scaling', status: 'Completed', actualEndTime: '11:00', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Scaling prior to bracket bonding.' },
      { day: 7, time: '14:30', endTime: '15:00', name: 'Siti Sarah binti Idris', phone: '+60 18-990 1234', treatmentId: 'filling', details: 'Dental Fillings', status: 'Completed', actualEndTime: '15:20', timingStatus: 'overrun', timingDiffMinutes: 20, dentist: 'DZ', notes: 'Direct composite filling on #11 and #21. Deep caries required extra care.' },

      { day: 8, time: '09:00', endTime: '09:30', name: 'Ahmad Zulkarnain', phone: '+60 12-345 6789', treatmentId: 'scaling', details: 'Scaling & Polishing', status: 'Completed', actualEndTime: '09:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Scaling & Polishing procedure completed. Healthy gingiva.' },
      { day: 8, time: '11:00', endTime: '11:30', name: 'Lim Yee Chen', phone: '+60 12-881 2938', treatmentId: 'filling', details: 'Dental Fillings', status: 'Completed', actualEndTime: '11:45', timingStatus: 'overrun', timingDiffMinutes: 15, dentist: 'DZ', notes: 'Tooth #16 filling try-in took extra adjustment time.' },
      { day: 8, time: '14:30', endTime: '15:00', name: 'Priya a/p Mohan', phone: '+60 11-234 5678', treatmentId: 'checkup', details: 'Consultation & X-Ray', status: 'Completed', actualEndTime: '15:00', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Bitewings taken. Incipient caries on tooth #46.' },

      { day: 9, time: '09:00', endTime: '09:30', name: 'Aina Sofea Abdullah', phone: '+60 12-345 6789', treatmentId: 'scaling', details: 'Scaling & Polishing', status: 'Completed', actualEndTime: '09:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Routine scaling & polishing performed. Gums healthy.' },
      { day: 9, time: '11:00', endTime: '11:30', name: 'Muhammad Harith bin Roslan', phone: '+60 19-331 4482', treatmentId: 'scaling', details: 'Teeth Whitening Assessment', status: 'Completed', actualEndTime: '11:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Custom bleaching tray impressions taken.' },
      { day: 9, time: '14:30', endTime: '15:30', name: 'Ravi a/l Chandran', phone: '+60 16-778 9901', treatmentId: 'mos', details: 'Implant Stage 1 Placement', status: 'Completed', actualEndTime: '15:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Implant fixture placed on #36.' },

      { day: 10, time: '10:00', endTime: '11:00', name: 'Chin Mei Wah', phone: '+60 17-665 4433', treatmentId: 'mos', details: 'Crown Lengthening', status: 'Completed', actualEndTime: '11:10', timingStatus: 'overrun', timingDiffMinutes: 10, dentist: 'DZ', notes: 'Surgical crown lengthening on #24.' },

      { day: 11, time: '10:30', endTime: '11:00', name: 'Devi a/p Rajan', phone: '+60 11-234 5678', treatmentId: 'filling', details: 'Dental Fillings', status: 'Completed', actualEndTime: '11:00', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Pit and fissure sealant applied on #46.' },
      { day: 11, time: '14:00', endTime: '14:30', name: 'Mohd Shahril bin Yusof', phone: '+60 12-445 6677', treatmentId: 'checkup', details: 'Full Mouth Periodontal Assessment', status: 'Completed', actualEndTime: '14:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Probing depths recorded. Plaque score 18%.' },

      { day: 14, time: '10:00', endTime: '10:45', name: 'Zulhilmi bin Osman', phone: '+60 13-221 4455', treatmentId: 'braces', details: 'Braces Wire Replacement', status: 'Completed', actualEndTime: '10:45', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'NiTi wire progression.' },

      { day: 15, time: '10:30', endTime: '11:00', name: 'Amanda Lee Mei Xin', phone: '+60 17-889 2210', treatmentId: 'scaling', details: 'Scaling & Polishing', status: 'Completed', actualEndTime: '10:50', timingStatus: 'earlier', timingDiffMinutes: -10, dentist: 'DZ', notes: 'Quick scaling completed ahead of schedule.' },
      { day: 15, time: '14:30', endTime: '15:00', name: 'Fatin Nadiah binti Zulkifli', phone: '+60 11-234 5678', treatmentId: 'filling', details: 'Dental Fillings', status: 'Completed', actualEndTime: '15:00', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Composite restoration on #35.' },

      { day: 16, time: '10:30', endTime: '11:00', name: 'Lee Siew Lan', phone: '+60 19-331 4482', treatmentId: 'checkup', details: 'Gingival Review', status: 'Completed', actualEndTime: '11:00', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Tissue healing around margins confirmed.' },
      { day: 16, time: '14:00', endTime: '14:30', name: 'Karthik a/l Gunasegaran', phone: '+60 14-555 7788', treatmentId: 'extraction', details: 'Tooth Extraction', status: 'Completed', actualEndTime: '14:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Simple extraction under local anesthesia.' },

      { day: 17, time: '10:30', endTime: '11:00', name: 'Nur Farzana binti Halim', phone: '+60 17-889 2210', treatmentId: 'checkup', details: 'Post-Whitening Review', status: 'Completed', actualEndTime: '11:00', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Shade stable at A1. Patient very pleased.' },
      { day: 17, time: '14:00', endTime: '14:45', name: 'Wong Kah Seng', phone: '+60 13-900 1122', treatmentId: 'braces', details: 'Bracket Rebonding', status: 'Completed', actualEndTime: '14:45', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Upper central incisor bracket rebonded.' },

      { day: 18, time: '10:00', endTime: '10:30', name: 'Thanaletchumy a/p Ramasamy', phone: '+60 16-887 2233', treatmentId: 'extraction', details: 'Tooth Extraction', status: 'Completed', actualEndTime: '10:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Tooth #38 simple extraction under LA.' },
      { day: 18, time: '14:30', endTime: '15:00', name: 'Noraini binti Kassim', phone: '+60 19-332 9900', treatmentId: 'checkup', details: 'Bite Analysis & Consultation', status: 'Completed', actualEndTime: '15:00', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Occlusal analysis completed.' },

      { day: 22, time: '10:00', endTime: '10:30', name: 'Iskandar bin Dzulkifli', phone: '+60 18-334 1928', treatmentId: 'extraction', details: 'Tooth Extraction', status: 'Completed', actualEndTime: '10:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Impacted tooth #48 consultation.' },
      { day: 22, time: '14:00', endTime: '14:30', name: 'Kok Wai Leong', phone: '+60 14-889 0011', treatmentId: 'filling', details: 'Dental Fillings', status: 'Completed', actualEndTime: '14:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Emergency pulpitis #11 pulpectomy.' },

      { day: 23, time: '09:00', endTime: '09:30', name: 'Ms. Zahrah binti Abdullah', phone: '+60 12-345 6781', treatmentId: 'checkup', details: 'Follow-up Consultation & Vital Check', status: 'Completed', actualEndTime: '09:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Allergic to Penicillin. Monitor blood pressure closely.' },
      { day: 23, time: '10:00', endTime: '10:30', name: 'Mr. Li Wei Tan', phone: '+60 16-789 1234', treatmentId: 'checkup', details: 'Routine Checkup & X-Ray', status: 'Completed', actualEndTime: '10:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'No active caries detected. Plaque index recorded.' },
      { day: 23, time: '11:00', endTime: '11:30', name: 'Ms. Hannah Fatheehah', phone: '+60 14-264 8460', treatmentId: 'scaling', details: 'Scaling & Consultation', status: 'Completed', actualEndTime: '11:30', timingStatus: 'on-time', timingDiffMinutes: 0, dentist: 'DZ', notes: 'Allergic to Penicillin. Routine scaling.' },
      { day: 23, time: '14:00', endTime: '14:30', name: 'Mr. Abdul Rahman', phone: '+60 17-746 8024', treatmentId: 'filling', details: 'Dental Fillings', status: 'Waiting', dentist: 'DZ', notes: 'Complains of food trap at upper right premolar #14.' },
      { day: 23, time: '15:00', endTime: '15:30', name: 'Ms. Maria Chua', phone: '+60 15-135 7908', treatmentId: 'scaling', details: 'Scaling & Polishing', status: 'Scheduled', dentist: 'DZ', notes: 'Afternoon scaling session.' },

      { day: 24, time: '11:00', endTime: '11:30', name: 'Nurul Ashikin binti Razali', phone: '+60 18-334 1928', treatmentId: 'checkup', details: 'Pre-surgery Blood Pressure Check', status: 'Scheduled', dentist: 'DZ', notes: 'Pre-op medical history review.' },
      { day: 24, time: '14:00', endTime: '14:30', name: 'Siti Aminah binti Wahid', phone: '+60 19-331 4482', treatmentId: 'scaling', details: 'Teeth Whitening Delivery', status: 'Scheduled', dentist: 'DZ', notes: 'Deliver bleaching trays and Carbamide Peroxide.' },

      { day: 25, time: '14:00', endTime: '15:00', name: 'Farhan bin Ridzuan', phone: '+60 17-223 3445', treatmentId: 'mos', details: 'Minor Oral Surgery (MOS)', status: 'Scheduled', dentist: 'DZ', notes: 'Planned excision of retained root tip #47.' },

      { day: 28, time: '11:00', endTime: '11:30', name: 'Suresh a/l Krishnan', phone: '+60 14-567 8901', treatmentId: 'filling', details: 'Dental Fillings', status: 'Scheduled', dentist: 'DZ', notes: 'Lab composite inlay check and try-in.' },
      { day: 28, time: '14:30', endTime: '15:00', name: 'Ramesh a/l Ravindran', phone: '+60 12-555 6666', treatmentId: 'checkup', details: 'Routine 6-Month Check', status: 'Scheduled', dentist: 'DZ', notes: 'Semi-annual routine dental inspection.' },

      { day: 29, time: '11:30', endTime: '12:00', name: 'Aina Sofea Abdullah', phone: '+60 12-345 6789', treatmentId: 'checkup', details: 'Periodontal Splinting Check', status: 'Scheduled', dentist: 'DZ', notes: 'Evaluation of mandibular anterior splint.' },

      { day: 30, time: '10:00', endTime: '10:45', name: 'Tan Wei Ming', phone: '+60 16-789 0123', treatmentId: 'braces', details: 'Braces Consultation & Treatment', status: 'Scheduled', dentist: 'DZ', notes: 'Lower arch wire adjustment.' }
    ];

    monthSamples.forEach((item, index) => {
      const d = new Date(curYear, curMonth, item.day);
      const iso = toDateISO(d);
      // Skip if this date matches today or tomorrow to avoid overlapping with appt-today-* and appt-tom-*!
      if (iso === todayISO || iso === tomorrowISO) return;
      // Skip if this date is Sunday (Clinic Closed)
      if (d.getDay() === 0) return;

      // Ensure upcoming/future dates are Scheduled, not pre-completed
      let itemStatus = item.status || 'Scheduled';
      if (iso >= todayISO && itemStatus === 'Completed') {
        itemStatus = 'Scheduled';
      }
      const isCompleted = itemStatus === 'Completed';

      appointments.push({
        id: 'seed-month-' + (index + 1),
        dateISO: iso,
        time: item.time,
        endTime: item.endTime,
        patientName: item.name,
        phone: item.phone,
        treatmentId: item.treatmentId,
        details: item.details,
        statusPill: itemStatus,
        status: itemStatus,
        actualEndTime: isCompleted ? (item.actualEndTime || item.endTime) : null,
        timingStatus: isCompleted ? (item.timingStatus || 'on-time') : null,
        timingDiffMinutes: isCompleted ? (item.timingDiffMinutes !== undefined ? item.timingDiffMinutes : 0) : null,
        dentistInitials: item.dentist,
        notes: item.notes
      });
    });

    // Safety guarantee: Filter out any appointments falling on Sundays (Clinic Closed)
    return appointments.filter(a => {
      if (!a.dateISO) return true;
      const d = new Date(a.dateISO + 'T00:00:00');
      return d.getDay() !== 0;
    });
  }

  /**
   * Builds a reminder object for a single appointment (BM or EN WhatsApp template).
   * Kept here so the reminder queue derives from live appointments.
   */
  function buildReminderForAppt(appt, dateObj, status, lang) {
    const first = String(appt.patientName || '').split(' ')[0] || 'Patient';
    const dateLabel = formatReadableDate(dateObj);
    const timeFormatted = formatTime12h(appt.time);
    let message = '';
    if (lang === 'en') {
      message =
        'Hello ' + first +
        ', this is a reminder for your dental appointment at Klinik Pergigian Sofea Taman Tas on ' +
        dateLabel + ' at ' + timeFormatted +
        '. Please arrive 10 minutes early. Thank you.';
    } else {
      message =
        'Assalamualaikum ' + first +
        ', ini peringatan temujanji anda di Klinik Pergigian Sofea Taman Tas pada ' +
        dateLabel + ', jam ' + timeFormatted +
        '. Sila hadir 10 minit awal. Terima kasih.';
    }
    return {
      id: 'rem-' + appt.id,
      appointmentId: appt.id,
      patientName: appt.patientName,
      phone: appt.phone,
      appointmentTime: appt.time,
      dateISO: appt.dateISO,
      message: message,
      status: status || 'Queued',
      lang: lang || 'bm'
    };
  }

  const SEED_APPOINTMENTS = buildSeedAppointments();

  window.Clinic = window.Clinic || {};
  window.Clinic.TREATMENTS = TREATMENTS;
  window.Clinic.PATIENTS = PATIENTS;
  window.Clinic.DENTISTS = DENTISTS;
  window.Clinic.APPOINTMENTS = SEED_APPOINTMENTS;
  window.Clinic.mockData = {
    buildSeedAppointments: buildSeedAppointments
  };
  window.Clinic.reminders = {
    buildReminderForAppt: buildReminderForAppt
  };
  window.Clinic.utils = {
    toDateISO: toDateISO,
    addDays: addDays,
    formatReadableDate: formatReadableDate,
    formatTime12h: formatTime12h,
    todayDate: todayDate,
    tomorrowDate: tomorrowDate
  };
})(window);
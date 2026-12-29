/**
 * Dentist Management Controller - Klinik Pergigian Sofea
 * Enables admin staff to view, manage, edit, and add doctor profiles in the clinic roster.
 * Features: Multi-dentist management, Photo upload, MDC/APC license validity tracking,
 * One-Click APC License Renewal Enhancement, and real-time roster search & filtering.
 */

document.addEventListener('DOMContentLoaded', function () {
  // Role verification & system hooks
  if (window.Clinic && window.Clinic.app) {
    if (window.Clinic.app.enforceRole && !window.Clinic.app.enforceRole(['admin'])) return;
    if (window.Clinic.app.initRoleBadge) window.Clinic.app.initRoleBadge();
    if (window.Clinic.app.initLogout) window.Clinic.app.initLogout();
  }

  const STORAGE_KEY = 'kpst.v1.dentist_directory';
  const PROFILE_STORAGE_KEY = 'kpst.v1.dentist_profile';
  const AVATAR_STORAGE_KEY = 'dentist_avatar';
  const DEFAULT_AVATAR = 'assets/images/default-profile.jpg';

  // Seed default dentists if directory doesn't exist
  const DEFAULT_DENTISTS = [
    {
      id: 'DZ',
      fullName: 'Dr. Zarul Ikhwan',
      displayName: 'Dr. Zarul',
      role: 'Orthodontics & General Specialist',
      specialtyCategory: 'Orthodontics',
      room: 'Room 2',
      email: 'dr.zarul@kliniksofea.com',
      phone: '+60 12-345 6789',
      license: 'MDC-2018-4921',
      licenseStart: '2026-01-01',
      licenseExpiry: '2026-12-31',
      joinDate: '2019-10-15',
      experience: '10 Years',
      description: 'Lead dental specialist with over 10 years of experience in orthodontics and general dentistry.',
      status: 'active',
      avatar: 'assets/images/default-profile.jpg',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      isPrimary: true
    },
    {
      id: 'DF',
      fullName: 'Dr. Farhana binti Rahman',
      displayName: 'Dr. Farhana',
      role: 'Pediatric Dentistry Specialist',
      specialtyCategory: 'Pediatric',
      room: 'Room 1',
      email: 'dr.farhana@kliniksofea.com',
      phone: '+60 17-882 3411',
      license: 'MDC-2020-6184',
      licenseStart: '2026-01-01',
      licenseExpiry: '2026-11-15',
      joinDate: '2021-03-01',
      experience: '6 Years',
      description: "Specializes in gentle pediatric dental care, early orthodontic interventions, and children's cavity prevention.",
      status: 'active',
      avatar: 'assets/images/default-profile.jpg',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      isPrimary: false
    },
    {
      id: 'DK',
      fullName: 'Dr. Kevin Tan Siew Meng',
      displayName: 'Dr. Kevin',
      role: 'Endodontist & Oral Surgeon',
      specialtyCategory: 'Endodontics',
      room: 'Room 3',
      email: 'dr.kevin@kliniksofea.com',
      phone: '+60 13-921 5567',
      license: 'MDC-2016-3392',
      licenseStart: '2026-03-01',
      licenseExpiry: '2027-02-28',
      joinDate: '2018-07-10',
      experience: '12 Years',
      description: 'Expert in complex root canal therapy, surgical extractions, dental implants, and trauma management.',
      status: 'active',
      avatar: 'assets/images/default-profile.jpg',
      days: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      isPrimary: false
    },
    {
      id: 'DA',
      fullName: 'Dr. Nurul Aina binti Zulkifli',
      displayName: 'Dr. Aina',
      role: 'Aesthetic & Restorative Dentist',
      specialtyCategory: 'Aesthetic',
      room: 'Room 4',
      email: 'dr.aina@kliniksofea.com',
      phone: '+60 19-450 1289',
      license: 'MDC-2022-8710',
      licenseStart: '2025-10-01',
      licenseExpiry: '2026-09-30',
      joinDate: '2023-01-15',
      experience: '4 Years',
      description: 'Focuses on cosmetic smile makeovers, porcelain veneers, composite bonding, and teeth whitening.',
      status: 'on_leave',
      avatar: 'assets/images/default-profile.jpg',
      days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
      isPrimary: false
    }
  ];

  // Global State
  let dentists = [];
  let editingDentistId = null;
  let renewingDentistId = null;
  let modalPendingAvatar = null;
  let addPendingAvatar = null;

  // DOM Elements
  const gridEl = document.getElementById('dentistsGrid');
  const emptyStateEl = document.getElementById('emptyState');
  const searchInput = document.getElementById('dentistSearchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const specialtyFilter = document.getElementById('specialtyFilter');
  const statusFilter = document.getElementById('statusFilter');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const addNewDentistBtn = document.getElementById('addNewDentistBtn');

  // KPI elements
  const kpiTotalEl = document.getElementById('kpiTotalDentists');
  const kpiActiveEl = document.getElementById('kpiActiveDentists');
  const kpiOnLeaveEl = document.getElementById('kpiOnLeaveDentists');
  const kpiLicenseEl = document.getElementById('kpiLicenseStatus');

  // Edit Modal Elements
  const editModalEl = document.getElementById('manageDentistModal');
  const editModal = editModalEl ? new bootstrap.Modal(editModalEl) : null;
  const editForm = document.getElementById('manageDentistForm');
  const editAvatarImg = document.getElementById('editModalAvatar');
  const editAvatarUpload = document.getElementById('editModalAvatarUpload');
  const editRemoveAvatarBtn = document.getElementById('editModalRemoveAvatarBtn');
  const editPhoneCodeSelect = document.getElementById('editPhoneCode');
  const editPhoneInput = document.getElementById('editPhone');
  const editApcStartInput = document.getElementById('editApcStart');
  const editApcExpiryInput = document.getElementById('editApcExpiry');
  const editApcCountdown = document.getElementById('editApcCountdown');
  const editDeleteBtn = document.getElementById('editModalDeleteBtn');
  const editModalRenewBtn = document.getElementById('editModalRenewBtn');
  const editExperienceSelect = document.getElementById('editExperience');
  const editJoinDateInput = document.getElementById('editJoinDate');

  // Add Modal Elements
  const addModalEl = document.getElementById('addDentistModal');
  const addModal = addModalEl ? new bootstrap.Modal(addModalEl) : null;
  const addForm = document.getElementById('addDentistForm');
  const addAvatarImg = document.getElementById('addModalAvatar');
  const addAvatarUpload = document.getElementById('addModalAvatarUpload');
  const addRemoveAvatarBtn = document.getElementById('addModalRemoveAvatarBtn');
  const addPhoneCodeSelect = document.getElementById('addPhoneCode');
  const addPhoneInput = document.getElementById('addPhone');
  const addApcStartInput = document.getElementById('addApcStart');
  const addApcExpiryInput = document.getElementById('addApcExpiry');
  const addApcCountdown = document.getElementById('addApcCountdown');
  const addExperienceSelect = document.getElementById('addExperience');
  const addJoinDateInput = document.getElementById('addJoinDate');

  // Remind Dentist Modal Elements
  const remindModalEl = document.getElementById('remindDentistModal');
  const remindModal = remindModalEl ? new bootstrap.Modal(remindModalEl) : null;
  const remindDocAvatar = document.getElementById('remindDocAvatar');
  const remindDocName = document.getElementById('remindDocName');
  const remindDocRole = document.getElementById('remindDocRole');
  const remindDocMdc = document.getElementById('remindDocMdc');
  const remindCurrentExpiry = document.getElementById('remindCurrentExpiry');
  const remindCurrentCountdown = document.getElementById('remindCurrentCountdown');
  const remindMessagePreview = document.getElementById('remindMessagePreview');
  const btnSendWaReminder = document.getElementById('btnSendWaReminder');
  const btnSendInAppReminder = document.getElementById('btnSendInAppReminder');
  const editModalRemindBtn = document.getElementById('editModalRemindBtn');

  // Helper: Toast notification
  function notify(title, message, type) {
    if (window.Clinic && window.Clinic.app && window.Clinic.app.showToast) {
      window.Clinic.app.showToast(title, message, type);
    }
  }

  // Helper: Malaysian Phone Number Formatter (auto-spaces as user types: e.g. 12-345 6789 or 11-1234 5678)
  function formatMalaysianPhone(val) {
    if (!val) return '';
    let digits = String(val).replace(/\D/g, '');

    // Strip leading 60 if user typed or pasted country code
    if (digits.startsWith('60')) {
      digits = digits.slice(2);
    }
    // Strip leading 0 if user typed trunk prefix 012...
    if (digits.startsWith('0')) {
      digits = digits.slice(1);
    }

    // Cap at 10 digits
    digits = digits.slice(0, 10);
    if (!digits) return '';

    // 011 prefix (8 digits after 11) -> 11-XXXX XXXX
    if (digits.startsWith('11')) {
      if (digits.length <= 2) return digits;
      if (digits.length <= 6) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)} ${digits.slice(6)}`;
    }

    // Standard 2-digit prefix (10, 12, 13, 14, 15, 16, 17, 18, 19, etc.)
    if (digits.length <= 2) return digits;
    if (digits.length <= 5) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
    if (digits.length > 9) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)} ${digits.slice(6)}`;
    }
    // Standard 7-digit subscriber -> 12-345 6789
    return `${digits.slice(0, 2)}-${digits.slice(2, 5)} ${digits.slice(5)}`;
  }

  // Helper: Phone number parser (standardized to Malaysia +60)
  function parsePhoneNumber(phoneStr) {
    if (!phoneStr) return { code: '+60', number: '' };
    const str = String(phoneStr).trim();
    let num = str;
    if (num.startsWith('+60')) {
      num = num.slice(3).trim();
    } else if (num.startsWith('60')) {
      num = num.slice(2).trim();
    } else if (num.startsWith('0')) {
      num = num.replace(/^0+/, '').trim();
    }
    return { code: '+60', number: formatMalaysianPhone(num) };
  }

  // Helper: Attach live auto-formatting listener to phone inputs
  function attachPhoneAutoFormat(inputEl) {
    if (!inputEl) return;
    inputEl.addEventListener('input', function () {
      this.value = formatMalaysianPhone(this.value);
    });
  }

  // Helper: Format date to short readable string (e.g. 31 Dec 2026)
  function formatDateShort(dateStr) {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  // Helper: Convert any date representation to YYYY-MM-DD
  function toISODate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // Helper: Downsample image using HTML5 Canvas to max 300x300 JPEG
  function downsampleImage(file, maxSize = 300, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxSize) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function getApiBaseUrl() {
    const origin = window.location.origin;
    const path = window.location.pathname;
    return origin + (path.match(/^.*?\/public(?=\/|$)/) || [''])[0];
  }

  function getCsrfToken() {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute('content') || '' : '';
  }

  function mapServerDentist(d) {
    const id = d.dentist_id || d.id;
    const expiry = d.apc_expiry_date ? String(d.apc_expiry_date).substring(0, 10) : '2026-12-31';
    const start = d.apc_start_date ? String(d.apc_start_date).substring(0, 10) : `${expiry.substring(0, 4)}-01-01`;
    const spec = d.specialisation || 'General Dentistry';
    let cat = 'General';
    const specLower = spec.toLowerCase();
    if (specLower.includes('ortho')) cat = 'Orthodontics';
    else if (specLower.includes('surg') || specLower.includes('implant')) cat = 'Oral Surgery';
    else if (specLower.includes('endo') || specLower.includes('cosmetic')) cat = 'Endodontics';
    const room = d.room || (Number(id) === 2 ? 'Room 1' : (Number(id) === 1 ? 'Room 2' : `Room ${id}`));
    const rawPhoto = d.photo_path || '';
    const avatar = (!rawPhoto || rawPhoto.includes('assets/img/')) ? DEFAULT_AVATAR : rawPhoto;
    const todayISO = toISODate(new Date());
    const leaves = Array.isArray(d.leaves) ? d.leaves : [];
    const onLeaveToday = leaves.some(l => String(l.leave_date || '').substring(0, 10) === todayISO);

    return {
      id: Number(id),
      dentist_id: Number(id),
      fullName: d.full_name || 'Dentist',
      displayName: (d.full_name || 'Dentist').split(' ').slice(0, 2).join(' '),
      role: spec,
      specialtyCategory: cat,
      room: room,
      status: onLeaveToday ? 'on_leave' : 'active',
      email: d.email || '',
      phone: d.phone || '',
      license: d.license_number || `MDC-2024-${1000 + Number(id)}`,
      licenseStart: start,
      licenseExpiry: expiry,
      joinDate: d.join_date ? String(d.join_date).substring(0, 10) : '2024-01-01',
      experience: d.experience || '5+ Years',
      avatar: avatar,
      leaves: leaves,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      isPrimary: Number(id) === 1
    };
  }

  // 1. Data Persistence: Load directly from MySQL SERVER_DATA
  function loadDentists() {
    try {
      if (window.SERVER_DATA && Array.isArray(window.SERVER_DATA.dentists)) {
        dentists = window.SERVER_DATA.dentists.map(mapServerDentist);
        return;
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        dentists = JSON.parse(raw);
      } else {
        dentists = JSON.parse(JSON.stringify(DEFAULT_DENTISTS));
      }
    } catch (e) {
      console.error('Error loading dentists:', e);
      dentists = [];
    }
  }

  function saveDentistsToStorage(syncDrZar = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dentists));

      // Synchronize Dr. Zarul's profile if requested
      if (syncDrZar) {
        const zar = dentists.find(d => d.id === 'DZ');
        if (zar) {
          const profileData = {
            fullName: zar.fullName,
            displayName: zar.displayName || zar.fullName,
            role: zar.role,
            description: zar.description || '',
            age: '34 Years',
            email: zar.email,
            phone: zar.phone,
            license: zar.license,
            licenseStart: zar.licenseStart || '2026-01-01',
            licenseExpiry: zar.licenseExpiry,
            joinDate: zar.joinDate,
            experience: zar.experience
          };
          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileData));

          if (zar.avatar && zar.avatar.startsWith('data:')) {
            localStorage.setItem(AVATAR_STORAGE_KEY, zar.avatar);
          } else if (zar.avatar === DEFAULT_AVATAR) {
            localStorage.removeItem(AVATAR_STORAGE_KEY);
          }
        }
      }
    } catch (e) {
      console.error('Error saving dentists to storage:', e);
    }
  }

  // 2. License Expiry Calculation
  function calculateLicenseStatus(dateStr) {
    if (!dateStr) {
      return {
        status: 'valid',
        cssClass: 'valid',
        badgeText: 'Active',
        countdownText: 'No expiry set',
        dateFormatted: 'N/A'
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(dateStr);
    expiry.setHours(0, 0, 0, 0);

    const diffMs = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    const formattedDate = expiry.toLocaleDateString('en-MY', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    if (diffDays < 0) {
      return {
        status: 'expired',
        cssClass: 'expired',
        badgeText: 'Expired',
        countdownText: `Expired ${Math.abs(diffDays)}d ago`,
        dateFormatted: formattedDate
      };
    } else if (diffDays <= 30) {
      return {
        status: 'warning',
        cssClass: 'warning',
        badgeText: 'Expiring Soon',
        countdownText: `${diffDays} days remaining`,
        dateFormatted: formattedDate
      };
    } else {
      let durationDesc = `${diffDays} days left`;
      if (diffDays > 60) {
        const months = Math.floor(diffDays / 30.4);
        durationDesc = `${diffDays}d (${months}m) left`;
      }
      return {
        status: 'valid',
        cssClass: 'valid',
        badgeText: 'Active',
        countdownText: durationDesc,
        dateFormatted: formattedDate
      };
    }
  }

  function updateLicenseCountdownPreview(el, dateStr) {
    if (!el) return;
    const info = calculateLicenseStatus(dateStr);
    el.className = `license-countdown-preview ${info.cssClass}`;
    el.innerHTML = `<i class="fa-regular fa-clock"></i> <strong>${info.countdownText}</strong> • Valid until ${info.dateFormatted}`;
  }

  // 3. Render KPIs
  function renderKPIs() {
    if (!kpiTotalEl) return;
    const total = dentists.length;
    const active = dentists.filter(d => d.status === 'active').length;
    const onLeave = dentists.filter(d => d.status === 'on_leave').length;

    let hasExpired = false;
    let hasWarning = false;

    dentists.forEach(d => {
      const calc = calculateLicenseStatus(d.licenseExpiry);
      if (calc.status === 'expired') hasExpired = true;
      if (calc.status === 'warning') hasWarning = true;
    });

    kpiTotalEl.textContent = total;
    kpiActiveEl.textContent = active;
    kpiOnLeaveEl.textContent = onLeave;

    if (hasExpired) {
      kpiLicenseEl.textContent = 'Action Required';
      kpiLicenseEl.style.color = '#dc2626';
    } else if (hasWarning) {
      kpiLicenseEl.textContent = 'Renewal Due Soon';
      kpiLicenseEl.style.color = '#d97706';
    } else {
      kpiLicenseEl.textContent = '100% Up to Date';
      kpiLicenseEl.style.color = '#059669';
    }
  }

  // 4. Render Dentist Cards Roster
  function renderRoster() {
    if (!gridEl) return;

    const searchTerm = (searchInput ? searchInput.value.trim().toLowerCase() : '');
    const selectedSpecialty = (specialtyFilter ? specialtyFilter.value : '');
    const selectedStatus = (statusFilter ? statusFilter.value : '');

    if (clearSearchBtn) {
      if (searchTerm.length > 0) {
        clearSearchBtn.classList.remove('d-none');
      } else {
        clearSearchBtn.classList.add('d-none');
      }
    }

    const filtered = dentists.filter(doc => {
      const matchSearch =
        !searchTerm ||
        doc.fullName.toLowerCase().includes(searchTerm) ||
        (doc.displayName && doc.displayName.toLowerCase().includes(searchTerm)) ||
        doc.role.toLowerCase().includes(searchTerm) ||
        doc.email.toLowerCase().includes(searchTerm) ||
        doc.license.toLowerCase().includes(searchTerm) ||
        doc.room.toLowerCase().includes(searchTerm);

      const matchSpecialty =
        !selectedSpecialty ||
        (doc.specialtyCategory && doc.specialtyCategory.toLowerCase() === selectedSpecialty.toLowerCase()) ||
        doc.role.toLowerCase().includes(selectedSpecialty.toLowerCase());

      const matchStatus = !selectedStatus || doc.status === selectedStatus;

      return matchSearch && matchSpecialty && matchStatus;
    });

    if (filtered.length === 0) {
      gridEl.innerHTML = '';
      if (emptyStateEl) emptyStateEl.classList.remove('d-none');
      return;
    }

    if (emptyStateEl) emptyStateEl.classList.add('d-none');

    const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    gridEl.innerHTML = filtered.map(doc => {
      const licenseInfo = calculateLicenseStatus(doc.licenseExpiry);
      const statusLabel = doc.status === 'active' ? 'Active' : doc.status === 'on_leave' ? 'On Leave' : 'Inactive';
      const statusIcon = doc.status === 'active' ? 'bi-check-circle-fill' : doc.status === 'on_leave' ? 'bi-clock-fill' : 'bi-dash-circle-fill';

      const daysMarkup = WEEKDAYS.map(day => {
        const isActiveDay = doc.days && doc.days.includes(day);
        return `<span class="day-chip ${isActiveDay ? 'active' : ''}">${day}</span>`;
      }).join('');

      const licenseStartFormatted = formatDateShort(doc.licenseStart || '2026-01-01');
      const licenseExpiryFormatted = formatDateShort(doc.licenseExpiry);

      return `
        <div class="col-12 col-md-6 col-xxl-3">
          <div class="doctor-card" data-doctor-id="${doc.id}">
            <!-- Header -->
            <div class="doctor-card-header">
              <div class="doctor-avatar-container">
                <img src="${doc.avatar || DEFAULT_AVATAR}" alt="${doc.fullName}" class="doctor-avatar-img" onerror="this.src='${DEFAULT_AVATAR}'">
                <span class="doctor-status-dot ${doc.status}" title="Status: ${statusLabel}"></span>
              </div>
              <div class="doctor-primary-info">
                <div class="doctor-name-row">
                  <h3 class="doctor-full-name" title="${doc.fullName}">${doc.fullName}</h3>
                </div>
                <div class="d-flex align-items-center mb-1">
                  <span class="doctor-status-pill ${doc.status}">
                    <i class="bi ${statusIcon}"></i> ${statusLabel}
                  </span>
                </div>
                <span class="doctor-role-badge" title="${doc.role}">${doc.role}</span>
              </div>
            </div>

            <!-- Body Details -->
            <div class="doctor-card-body">
              <div class="d-flex justify-content-between align-items-center gap-2">
                <span class="doctor-room-badge">
                  <i class="bi bi-door-closed text-slate-400"></i> ${doc.room || 'General Room'}
                </span>
                <span class="doctor-experience-tag" title="Clinical Experience: ${doc.experience || 'Specialist'}">
                  <i class="bi bi-award text-slate-400 me-1"></i> ${doc.experience || 'Specialist'}
                </span>
              </div>

              <div class="doctor-meta-row">
                <i class="bi bi-envelope"></i>
                <a href="mailto:${doc.email}" class="meta-value text-decoration-none text-slate-700 hover:text-teal">${doc.email}</a>
              </div>

              <div class="doctor-meta-row">
                <i class="bi bi-telephone"></i>
                <span class="meta-value text-slate-700">${doc.phone}</span>
              </div>

              <!-- MDC & APC License Container with Start & Expiry Dates and One-Click Renew -->
              <div class="doctor-license-box">
                <div class="license-row-header">
                  <span>MDC License</span>
                  <span>APC Validity Range</span>
                </div>
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="license-mdc-code">${doc.license}</span>
                  <span class="license-date-range">
                    ${licenseStartFormatted} &mdash; ${licenseExpiryFormatted}
                  </span>
                </div>
                <div class="d-flex justify-content-between align-items-center pt-2 border-top mt-1 gap-1 flex-wrap">
                  <span class="license-expiry-pill ${licenseInfo.cssClass}" title="APC valid until ${licenseInfo.dateFormatted}">
                    <i class="fa-regular fa-clock"></i> ${licenseInfo.countdownText}
                  </span>
                  <div class="d-flex gap-1">
                    <button type="button" class="btn-remind-apc" data-action="renew-apc" data-id="${doc.id}" title="Renew APC License in MySQL" style="background:#ccfbf1;color:#0f766e;border-color:#99f6e4;">
                      <i class="bi bi-patch-check-fill"></i> Renew APC
                    </button>
                    <button type="button" class="btn-remind-apc" data-action="remind-license" data-id="${doc.id}" title="Send APC License Renewal Reminder to Dentist">
                      <i class="bi bi-bell-fill"></i> Remind
                    </button>
                  </div>
                </div>
              </div>

              <!-- Working Days Schedule -->
              <div>
                <div style="font-size: 0.72rem; color: #64748b; font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem;">
                  Duty Schedule
                </div>
                <div class="working-days-list">
                  ${daysMarkup}
                </div>
              </div>
            </div>

            <!-- Footer Actions -->
            <div class="doctor-card-footer">
              <button type="button" class="btn-manage-doctor" data-action="manage" data-id="${doc.id}">
                <i class="bi bi-sliders"></i> Manage Profile
              </button>

              <button type="button" class="btn-doctor-quick-action" data-action="manage-leave" data-id="${doc.id}" title="Manage Approved Leaves (${(doc.leaves || []).length})">
                <i class="bi bi-calendar-x"></i>
              </button>

              <button type="button" class="btn-doctor-quick-action btn-doctor-delete" data-action="delete" data-id="${doc.id}" title="Remove Doctor">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    attachCardActionListeners();
  }

  // 5. Card Action Handlers
  function attachCardActionListeners() {
    document.querySelectorAll('[data-action="manage"]').forEach(btn => {
      btn.addEventListener('click', function () {
        const docId = this.getAttribute('data-id');
        openManageModal(docId);
      });
    });

    document.querySelectorAll('[data-action="renew-apc"]').forEach(btn => {
      btn.addEventListener('click', function () {
        const docId = this.getAttribute('data-id');
        openAdminRenewModal(docId);
      });
    });

    document.querySelectorAll('[data-action="remind-license"]').forEach(btn => {
      btn.addEventListener('click', function () {
        const docId = this.getAttribute('data-id');
        openRemindModal(docId);
      });
    });

    document.querySelectorAll('[data-action="manage-leave"]').forEach(btn => {
      btn.addEventListener('click', function () {
        const docId = this.getAttribute('data-id');
        openLeaveModal(docId);
      });
    });

    document.querySelectorAll('[data-action="delete"]').forEach(btn => {
      btn.addEventListener('click', function () {
        const docId = this.getAttribute('data-id');
        deleteDoctor(docId);
      });
    });
  }

  async function deleteDoctor(docId) {
    const doc = dentists.find(d => String(d.id) === String(docId));
    if (!doc) return;

    if (!confirm(`Are you sure you want to remove ${doc.fullName} from the clinic dentist registry?`)) {
      return;
    }

    try {
      const res = await fetch(`${getApiBaseUrl()}/dentists/${encodeURIComponent(doc.id)}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'X-CSRF-TOKEN': getCsrfToken()
        }
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify('Cannot Delete Dentist', resData.message || 'Unable to remove dentist.', 'error');
        return;
      }
      dentists = dentists.filter(d => String(d.id) !== String(doc.id));
      renderKPIs();
      renderRoster();
      notify('Dentist Removed', resData.message || `${doc.fullName} has been removed from MySQL.`, 'success');
    } catch (err) {
      notify('Network Error', 'Failed to delete dentist from server.', 'error');
    }
  }

  // 6. Manage Doctor Profile Modal
  function openManageModal(docId) {
    const doc = dentists.find(d => String(d.id) === String(docId));
    if (!doc || !editModal) return;

    editingDentistId = docId;
    modalPendingAvatar = null;

    // Set Avatar
    if (editAvatarImg) {
      editAvatarImg.src = doc.avatar || DEFAULT_AVATAR;
      editAvatarImg.onerror = () => { editAvatarImg.src = DEFAULT_AVATAR; };
    }

    // Set text inputs
    document.getElementById('editModalDoctorNameTitle').textContent = doc.fullName;
    document.getElementById('editFullName').value = doc.fullName || '';
    document.getElementById('editDisplayName').value = doc.displayName || '';
    document.getElementById('editRole').value = doc.role || '';
    document.getElementById('editSpecialtyCategory').value = doc.specialtyCategory || 'General';
    document.getElementById('editRoom').value = doc.room || 'Room 1';
    document.getElementById('editStatus').value = doc.status || 'active';
    document.getElementById('editEmail').value = doc.email || '';

    // Phone Country Code + Number
    const phoneParsed = parsePhoneNumber(doc.phone);
    if (editPhoneCodeSelect) editPhoneCodeSelect.value = phoneParsed.code;
    if (editPhoneInput) editPhoneInput.value = phoneParsed.number;

    // Regulatory & APC Dates
    document.getElementById('editLicense').value = doc.license || '';
    const viewEditLicense = document.getElementById('viewEditLicense');
    const viewEditApcRange = document.getElementById('viewEditApcRange');
    if (viewEditLicense) viewEditLicense.textContent = doc.license || 'MDC-REGISTERED';
    if (viewEditApcRange) {
      const startFormatted = doc.licenseStart ? formatDateShort(doc.licenseStart) : '01 Jan 2026';
      const expFormatted = doc.licenseExpiry ? formatDateShort(doc.licenseExpiry) : '31 Dec 2026';
      viewEditApcRange.textContent = `${startFormatted} — ${expFormatted}`;
    }
    if (editApcStartInput) editApcStartInput.value = toISODate(doc.licenseStart) || `${new Date().getFullYear()}-01-01`;
    if (editApcExpiryInput) editApcExpiryInput.value = toISODate(doc.licenseExpiry) || `${new Date().getFullYear()}-12-31`;

    // Clinical Experience via Select
    if (editExperienceSelect) {
      const expVal = (doc.experience || '').trim();
      let matched = false;
      for (const opt of editExperienceSelect.options) {
        if (opt.value === expVal || expVal.startsWith(opt.value)) {
          editExperienceSelect.value = opt.value;
          matched = true;
          break;
        }
      }
      if (!matched) {
        const match = expVal.match(/\d+/);
        if (match) {
          const num = parseInt(match[0], 10);
          if (num >= 20) editExperienceSelect.value = '20+ Years';
          else if (num >= 15) editExperienceSelect.value = '15 Years';
          else if (num >= 12) editExperienceSelect.value = '12 Years';
          else if (num >= 10) editExperienceSelect.value = '10 Years';
          else editExperienceSelect.value = `${num} Year${num > 1 ? 's' : ''}`;
        } else {
          editExperienceSelect.value = '5 Years';
        }
      }
    }

    // Join Date via calendar date picker
    if (editJoinDateInput) {
      editJoinDateInput.value = toISODate(doc.joinDate);
    }

    // Set weekday checkboxes
    const dayCheckboxes = document.querySelectorAll('#editModalWeekdayGroup input[type="checkbox"]');
    dayCheckboxes.forEach(cb => {
      cb.checked = doc.days ? doc.days.includes(cb.value) : false;
    });

    // Update countdown preview
    updateLicenseCountdownPreview(editApcCountdown, doc.licenseExpiry || '2026-12-31');

    // Show delete button inside modal for all doctors
    if (editDeleteBtn) {
      editDeleteBtn.classList.remove('d-none');
    }

    editModal.show();
  }

  // Live auto-format for Malaysian phone numbers
  if (editPhoneInput) attachPhoneAutoFormat(editPhoneInput);
  if (addPhoneInput) attachPhoneAutoFormat(addPhoneInput);

  // Live input listener for edit modal license expiry
  if (editApcExpiryInput) {
    editApcExpiryInput.addEventListener('input', function () {
      updateLicenseCountdownPreview(editApcCountdown, this.value);
    });
  }

  // Quick Renew button inside edit modal opens the One-Click Renewal confirmation
  if (editModalRemindBtn) {
    editModalRemindBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (!editingDentistId) return;
      const targetId = editingDentistId;
      const editModalEl = document.getElementById('editDentistModal');
      const editModalInstance = (window.bootstrap && bootstrap.Modal) ? bootstrap.Modal.getInstance(editModalEl) : editModal;
      if (editModalInstance) {
        editModalInstance.hide();
        setTimeout(function () {
          openRemindModal(targetId);
        }, 350);
      } else {
        openRemindModal(targetId);
      }
    });
  }

  // Edit Avatar file upload preview (A1: JPG/PNG <= 2MB)
  if (editAvatarUpload && editAvatarImg) {
    editAvatarUpload.addEventListener('change', async function (e) {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type) || file.size > 2 * 1024 * 1024) {
          notify('Invalid File', 'Please upload an image file (JPG, PNG) smaller than 2MB.', 'error');
          e.target.value = '';
          return;
        }
        try {
          const base64 = await downsampleImage(file, 300, 0.85);
          editAvatarImg.src = base64;
          modalPendingAvatar = base64;
          notify('Photo Selected', 'Preview updated. Click "Save Profile" to apply.', 'info');
        } catch (err) {
          notify('Upload Error', 'Could not process image.', 'error');
        }
      }
    });
  }

  // Edit Avatar remove button
  if (editRemoveAvatarBtn && editAvatarImg) {
    editRemoveAvatarBtn.addEventListener('click', function (e) {
      e.preventDefault();
      editAvatarImg.src = DEFAULT_AVATAR;
      modalPendingAvatar = 'default';
      if (editAvatarUpload) editAvatarUpload.value = '';
      notify('Photo Reset', 'Avatar preview reset to default.', 'info');
    });
  }

  // Edit Form Submit (MySQL Persistence via PUT /dentists/{id})
  if (editForm) {
    editForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!editingDentistId) return;

      const docIndex = dentists.findIndex(d => String(d.id) === String(editingDentistId));
      if (docIndex === -1) return;

      const fullNameVal = document.getElementById('editFullName').value.trim();
      const emailVal = document.getElementById('editEmail').value.trim();
      const phoneNumVal = editPhoneInput ? editPhoneInput.value.trim() : '';

      if (!fullNameVal) {
        notify('Missing Name', 'Please provide the doctor full name.', 'error');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailVal)) {
        notify('Invalid Email', 'Please provide a valid doctor email address.', 'error');
        return;
      }
      if (!phoneNumVal) {
        notify('Invalid Phone', 'Please provide a doctor phone number.', 'error');
        return;
      }

      const apcStartVal = editApcStartInput ? editApcStartInput.value : '';
      const apcExpiryVal = editApcExpiryInput ? editApcExpiryInput.value : '';

      const payload = {
        full_name: fullNameVal,
        specialisation: document.getElementById('editRole').value.trim() || 'General Dentistry',
        room: document.getElementById('editRoom').value,
        email: emailVal,
        phone: `+60 ${formatMalaysianPhone(phoneNumVal)}`,
        license_number: document.getElementById('editLicense').value.trim(),
        apc_start_date: apcStartVal || null,
        apc_expiry_date: apcExpiryVal || null,
        join_date: editJoinDateInput ? (editJoinDateInput.value || null) : null,
        experience: editExperienceSelect ? editExperienceSelect.value : '5 Years',
      };
      if (modalPendingAvatar === 'default') {
        payload.photo_path = DEFAULT_AVATAR;
      } else if (modalPendingAvatar && typeof modalPendingAvatar === 'string' && modalPendingAvatar.startsWith('data:image/')) {
        payload.photo_data = modalPendingAvatar;
      }

      try {
        const res = await fetch(`${getApiBaseUrl()}/dentists/${encodeURIComponent(editingDentistId)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': getCsrfToken()
          },
          body: JSON.stringify(payload)
        });
        const resData = await res.json().catch(() => ({}));
        if (!res.ok || !resData.success) {
          const errMsg = (resData.errors && Object.values(resData.errors).flat()[0]) || resData.message || 'Could not update dentist profile.';
          notify('Update Failed', errMsg, 'error');
          return;
        }
        dentists[docIndex] = mapServerDentist(resData.dentist);
        renderKPIs();
        renderRoster();
        if (editModal) editModal.hide();
        notify('Profile Updated', resData.message || `${dentists[docIndex].fullName}'s profile updated in MySQL.`, 'success');
      } catch (err) {
        notify('Network Error', 'Failed to update dentist profile in MySQL.', 'error');
      }
    });
  }

  // Delete from inside edit modal
  if (editDeleteBtn) {
    editDeleteBtn.addEventListener('click', function () {
      if (!editingDentistId) return;
      if (editModal) editModal.hide();
      deleteDoctor(editingDentistId);
    });
  }

  // 7. Add New Dentist Modal Handlers
  if (addNewDentistBtn && addModal) {
    addNewDentistBtn.addEventListener('click', function () {
      addPendingAvatar = null;
      if (addForm) addForm.reset();
      if (addAvatarImg) addAvatarImg.src = DEFAULT_AVATAR;

      const now = new Date();
      if (addPhoneCodeSelect) addPhoneCodeSelect.value = '+60';
      if (addApcStartInput) addApcStartInput.value = `${now.getFullYear()}-01-01`;
      if (addApcExpiryInput) {
        addApcExpiryInput.value = `${now.getFullYear()}-12-31`;
        updateLicenseCountdownPreview(addApcCountdown, addApcExpiryInput.value);
      }
      if (addJoinDateInput) {
        addJoinDateInput.value = toISODate(now);
      }
      if (addExperienceSelect) {
        addExperienceSelect.value = '5 Years';
      }

      // Check default working days Mon - Fri
      document.querySelectorAll('#addModalWeekdayGroup input[type="checkbox"]').forEach(cb => {
        cb.checked = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(cb.value);
      });

      addModal.show();
    });
  }

  if (addApcExpiryInput) {
    addApcExpiryInput.addEventListener('input', function () {
      updateLicenseCountdownPreview(addApcCountdown, this.value);
    });
  }

  // Add Avatar file upload preview (A1: JPG/PNG <= 2MB)
  if (addAvatarUpload && addAvatarImg) {
    addAvatarUpload.addEventListener('change', async function (e) {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type) || file.size > 2 * 1024 * 1024) {
          notify('Invalid File', 'Please upload an image file (JPG, PNG) smaller than 2MB.', 'error');
          e.target.value = '';
          return;
        }
        try {
          const base64 = await downsampleImage(file, 300, 0.85);
          addAvatarImg.src = base64;
          addPendingAvatar = base64;
        } catch (err) {
          notify('Upload Error', 'Could not process image.', 'error');
        }
      }
    });
  }

  if (addRemoveAvatarBtn && addAvatarImg) {
    addRemoveAvatarBtn.addEventListener('click', function (e) {
      e.preventDefault();
      addAvatarImg.src = DEFAULT_AVATAR;
      addPendingAvatar = 'default';
      if (addAvatarUpload) addAvatarUpload.value = '';
    });
  }

  // Add Form Submit (MySQL Persistence via POST /dentists)
  if (addForm) {
    addForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const fullNameVal = document.getElementById('addFullName').value.trim();
      const emailVal = document.getElementById('addEmail').value.trim();
      const phoneNumVal = addPhoneInput ? addPhoneInput.value.trim() : '';

      if (!fullNameVal) {
        notify('Missing Name', 'Please provide the doctor full name.', 'error');
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailVal)) {
        notify('Invalid Email', 'Please provide a valid doctor email address.', 'error');
        return;
      }
      if (!phoneNumVal) {
        notify('Missing Phone', 'Please provide a doctor phone number.', 'error');
        return;
      }

      const apcStartVal = addApcStartInput ? addApcStartInput.value : '';
      const apcExpiryVal = addApcExpiryInput ? addApcExpiryInput.value : '';

      if (apcStartVal && apcExpiryVal && new Date(apcStartVal) > new Date(apcExpiryVal)) {
        notify('Invalid Dates', 'APC Start Date cannot be after Expiry Date.', 'error');
        return;
      }

      const now = new Date();
      const payload = {
        full_name: fullNameVal,
        specialisation: document.getElementById('addRole').value.trim() || 'General Dentistry',
        room: document.getElementById('addRoom').value || 'Room 1',
        email: emailVal,
        phone: `+60 ${formatMalaysianPhone(phoneNumVal)}`,
        license_number: document.getElementById('addLicense').value.trim() || ('MDC-' + now.getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000)),
        apc_start_date: apcStartVal || `${now.getFullYear()}-01-01`,
        apc_expiry_date: apcExpiryVal || `${now.getFullYear()}-12-31`,
        join_date: addJoinDateInput && addJoinDateInput.value ? addJoinDateInput.value : toISODate(now),
        experience: addExperienceSelect ? addExperienceSelect.value : '5 Years',
      };
      if (addPendingAvatar && addPendingAvatar !== 'default' && addPendingAvatar.startsWith('data:image/')) {
        payload.photo_data = addPendingAvatar;
      }

      try {
        const res = await fetch(`${getApiBaseUrl()}/dentists`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': getCsrfToken()
          },
          body: JSON.stringify(payload)
        });
        const resData = await res.json().catch(() => ({}));
        if (!res.ok || !resData.success) {
          const errMsg = (resData.errors && Object.values(resData.errors).flat()[0]) || resData.message || 'Could not register dentist.';
          notify('Registration Failed', errMsg, 'error');
          return;
        }
        dentists.push(mapServerDentist(resData.dentist));
        renderKPIs();
        renderRoster();
        if (addModal) addModal.hide();
        notify('Dentist Registered', resData.message || `${fullNameVal} added to MySQL.`, 'success');
      } catch (err) {
        notify('Network Error', 'Failed to register dentist in MySQL.', 'error');
      }
    });
  }

  // 7B. Admin Renew APC Modal Logic (PUT /dentists/{id}/renew-license)
  let adminRenewDocId = null;
  const adminRenewModalEl = document.getElementById('adminRenewApcModal');
  const adminRenewModal = adminRenewModalEl && window.bootstrap ? new bootstrap.Modal(adminRenewModalEl) : null;
  const adminRenewTermSelect = document.getElementById('adminRenewTermSelect');
  const adminRenewCustomGroup = document.getElementById('adminRenewCustomGroup');
  const adminRenewCustomDate = document.getElementById('adminRenewCustomDate');
  const adminRenewPreviewDate = document.getElementById('adminRenewPreviewDate');
  const adminRenewForm = document.getElementById('adminRenewApcForm');

  function computeAdminRenewDate(currentExpiry) {
    const term = adminRenewTermSelect ? adminRenewTermSelect.value : 'annual_eoy';
    if (term === 'custom') return adminRenewCustomDate ? adminRenewCustomDate.value : '';
    const base = currentExpiry ? new Date(currentExpiry + 'T00:00:00') : new Date();
    const today = new Date();
    const ref = base > today ? base : today;
    if (term === 'annual_eoy') return `${ref.getFullYear() + 1}-12-31`;
    if (term === 'plus_1_year') {
      const d = new Date(ref);
      d.setFullYear(d.getFullYear() + 1);
      return toISODate(d);
    }
    if (term === 'plus_6_months') {
      const d = new Date(ref);
      d.setMonth(d.getMonth() + 6);
      return toISODate(d);
    }
    return `${ref.getFullYear() + 1}-12-31`;
  }

  function refreshAdminRenewPreview() {
    const doc = dentists.find(d => String(d.id) === String(adminRenewDocId));
    if (!doc) return;
    if (adminRenewCustomGroup) {
      adminRenewCustomGroup.classList.toggle('d-none', adminRenewTermSelect.value !== 'custom');
    }
    const target = computeAdminRenewDate(doc.licenseExpiry);
    if (adminRenewPreviewDate) adminRenewPreviewDate.textContent = target ? formatDateShort(target) : 'Select a date';
  }

  function openAdminRenewModal(docId) {
    const doc = dentists.find(d => String(d.id) === String(docId));
    if (!doc || !adminRenewModal) return;
    adminRenewDocId = doc.id;
    const nameEl = document.getElementById('adminRenewDocName');
    const curEl = document.getElementById('adminRenewCurrentExpiry');
    if (nameEl) nameEl.textContent = doc.fullName;
    if (curEl) curEl.textContent = formatDateShort(doc.licenseExpiry);
    if (adminRenewTermSelect) adminRenewTermSelect.value = 'annual_eoy';
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    if (adminRenewCustomDate) { adminRenewCustomDate.min = toISODate(tomorrow); adminRenewCustomDate.value = ''; }
    refreshAdminRenewPreview();
    adminRenewModal.show();
  }

  if (adminRenewTermSelect) adminRenewTermSelect.addEventListener('change', refreshAdminRenewPreview);
  if (adminRenewCustomDate) adminRenewCustomDate.addEventListener('input', refreshAdminRenewPreview);

  if (adminRenewForm) {
    adminRenewForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const docIdx = dentists.findIndex(d => String(d.id) === String(adminRenewDocId));
      if (docIdx === -1) return;
      const target = computeAdminRenewDate(dentists[docIdx].licenseExpiry);
      if (!target || target <= toISODate(new Date())) {
        notify('Invalid Date', 'APC renewal date must be a future date.', 'error');
        return;
      }
      try {
        const res = await fetch(`${getApiBaseUrl()}/dentists/${encodeURIComponent(adminRenewDocId)}/renew-license`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': getCsrfToken()
          },
          body: JSON.stringify({ apc_expiry_date: target })
        });
        const resData = await res.json().catch(() => ({}));
        if (!res.ok || !resData.success) {
          const errMsg = (resData.errors && Object.values(resData.errors).flat()[0]) || resData.message || 'Renewal failed.';
          notify('Renewal Failed', errMsg, 'error');
          return;
        }
        dentists[docIdx] = mapServerDentist(resData.dentist);
        renderKPIs();
        renderRoster();
        adminRenewModal.hide();
        notify('APC Renewed', resData.message || 'APC license renewed in MySQL.', 'success');
      } catch (err) {
        notify('Network Error', 'Failed to renew APC license.', 'error');
      }
    });
  }

  // 7C. Manage Dentist Leaves Modal Logic (POST/DELETE /dentists/{id}/leaves)
  let leaveDocId = null;
  const leaveModalEl = document.getElementById('manageLeaveModal');
  const leaveModal = leaveModalEl && window.bootstrap ? new bootstrap.Modal(leaveModalEl) : null;
  const addLeaveForm = document.getElementById('addLeaveForm');
  const leaveListContainer = document.getElementById('leaveListContainer');

  function renderLeaveList(doc) {
    if (!leaveListContainer) return;
    const leaves = doc.leaves || [];
    if (leaves.length === 0) {
      leaveListContainer.innerHTML = '<div class="text-muted small fst-italic p-2 text-center border rounded-3">No leave dates scheduled.</div>';
      return;
    }
    leaveListContainer.innerHTML = leaves.map(l => {
      const dateStr = String(l.leave_date || '').substring(0, 10);
      return `
        <div class="d-flex justify-content-between align-items-center p-2 px-3 bg-white border rounded-3">
          <div>
            <div class="fw-bold small text-dark">${formatDateShort(dateStr)}</div>
            <div class="text-muted" style="font-size:0.75rem;">${l.reason || 'Approved Leave'}</div>
          </div>
          <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 btn-del-leave" data-leave-id="${l.leave_id}">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      `;
    }).join('');
    leaveListContainer.querySelectorAll('.btn-del-leave').forEach(btn => {
      btn.addEventListener('click', async function () {
        const leaveId = this.getAttribute('data-leave-id');
        try {
          const res = await fetch(`${getApiBaseUrl()}/dentists/${encodeURIComponent(doc.id)}/leaves/${encodeURIComponent(leaveId)}`, {
            method: 'DELETE',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': getCsrfToken() }
          });
          if (!res.ok) {
            notify('Error', 'Could not remove leave record.', 'error');
            return;
          }
          doc.leaves = (doc.leaves || []).filter(l => String(l.leave_id) !== String(leaveId));
          renderLeaveList(doc);
          renderRoster();
          notify('Leave Removed', 'Leave date removed from MySQL.', 'info');
        } catch (err) {
          notify('Network Error', 'Failed to remove leave date.', 'error');
        }
      });
    });
  }

  function openLeaveModal(docId) {
    const doc = dentists.find(d => String(d.id) === String(docId));
    if (!doc || !leaveModal) return;
    leaveDocId = doc.id;
    const nameEl = document.getElementById('leaveModalDocName');
    if (nameEl) nameEl.textContent = doc.fullName;
    if (addLeaveForm) addLeaveForm.reset();
    renderLeaveList(doc);
    leaveModal.show();
  }

  if (addLeaveForm) {
    addLeaveForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const docIdx = dentists.findIndex(d => String(d.id) === String(leaveDocId));
      if (docIdx === -1) return;
      const leaveDate = document.getElementById('leaveDateInput').value;
      const reason = document.getElementById('leaveReasonInput').value.trim();
      if (!leaveDate) return;
      try {
        const res = await fetch(`${getApiBaseUrl()}/dentists/${encodeURIComponent(leaveDocId)}/leaves`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': getCsrfToken()
          },
          body: JSON.stringify({ leave_date: leaveDate, reason: reason || 'Approved Leave' })
        });
        const resData = await res.json().catch(() => ({}));
        if (!res.ok || !resData.success) {
          notify('Leave Error', resData.message || 'Could not add leave date.', 'error');
          return;
        }
        dentists[docIdx] = mapServerDentist(resData.dentist);
        addLeaveForm.reset();
        renderLeaveList(dentists[docIdx]);
        renderKPIs();
        renderRoster();
        notify('Leave Added', resData.message || 'Leave scheduled in MySQL.', 'success');
      } catch (err) {
        notify('Network Error', 'Failed to save leave date.', 'error');
      }
    });
  }
  // 8. Remind Dentist to Renew APC Modal Logic
  let remindingDentistId = null;

  function openRemindModal(docId) {
    const doc = dentists.find(d => String(d.id) === String(docId));
    if (!doc) return;

    remindingDentistId = docId;

    if (remindDocAvatar) {
      remindDocAvatar.src = doc.avatar || DEFAULT_AVATAR;
      remindDocAvatar.onerror = () => { remindDocAvatar.src = DEFAULT_AVATAR; };
    }
    if (remindDocName) remindDocName.textContent = doc.fullName;
    if (remindDocRole) remindDocRole.textContent = `${doc.role} • ${doc.room || 'General'}`;
    if (remindDocMdc) remindDocMdc.textContent = doc.license || 'MDC-REGISTERED';

    const currentInfo = calculateLicenseStatus(doc.licenseExpiry);
    if (remindCurrentExpiry) remindCurrentExpiry.textContent = formatDateShort(doc.licenseExpiry);
    if (remindCurrentCountdown) {
      remindCurrentCountdown.textContent = `${currentInfo.countdownText} (${currentInfo.badgeText})`;
      remindCurrentCountdown.className = `fw-bold mt-1 ${currentInfo.status === 'valid' ? 'text-success' : 'text-danger'}`;
    }

    const cleanPhone = (doc.phone || '').replace(/[^0-9]/g, '');
    const waPhone = cleanPhone.startsWith('60') ? cleanPhone : (cleanPhone.startsWith('0') ? '60' + cleanPhone.substring(1) : cleanPhone);
    const reminderMsg = `Assalam / Salam Sejahtera ${doc.fullName},

This is a reminder from Klinik Pergigian Sofea (KPSTT) administration regarding your Malaysian Dental Council (MDC) Annual Practising Certificate (APC).

Your current APC certificate is recorded as expiring on ${formatDateShort(doc.licenseExpiry)} (${currentInfo.countdownText}).

Please log in to your KPSTT Dentist Portal and renew your certificate records under your Profile once renewed by MDC.

Thank you.
KPSTT Admin Management`;

    if (remindMessagePreview) {
      remindMessagePreview.textContent = reminderMsg;
    }

    if (btnSendWaReminder) {
      if (waPhone) {
        btnSendWaReminder.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(reminderMsg)}`;
        btnSendWaReminder.classList.remove('disabled');
      } else {
        btnSendWaReminder.href = '#';
        btnSendWaReminder.classList.add('disabled');
      }
    }

    const modalEl = document.getElementById('remindDentistModal') || remindModalEl;
    if (modalEl && window.bootstrap && bootstrap.Modal) {
      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      modal.show();
    } else if (remindModal) {
      remindModal.show();
    }
  }

  window.openRemindModal = openRemindModal;

  if (btnSendInAppReminder) {
    btnSendInAppReminder.addEventListener('click', function () {
      if (!remindingDentistId) return;
      const doc = dentists.find(d => String(d.id) === String(remindingDentistId));
      const modalEl = document.getElementById('remindDentistModal') || remindModalEl;
      if (modalEl && window.bootstrap && bootstrap.Modal) {
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
      } else if (remindModal) {
        remindModal.hide();
      }
      notify('Reminder Logged', `Renewal reminder recorded for ${doc ? doc.fullName : 'dentist'}.`, 'success');
    });
  }

  // 9. Search & Filter Listeners
  if (searchInput) {
    searchInput.addEventListener('input', renderRoster);
  }

  if (clearSearchBtn && searchInput) {
    clearSearchBtn.addEventListener('click', function () {
      searchInput.value = '';
      renderRoster();
      searchInput.focus();
    });
  }

  if (specialtyFilter) {
    specialtyFilter.addEventListener('change', renderRoster);
  }

  if (statusFilter) {
    statusFilter.addEventListener('change', renderRoster);
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', function () {
      if (searchInput) searchInput.value = '';
      if (specialtyFilter) specialtyFilter.value = '';
      if (statusFilter) statusFilter.value = '';
      renderRoster();
    });
  }

  // Initial Load & Render
  loadDentists();
  renderKPIs();
  renderRoster();
});
